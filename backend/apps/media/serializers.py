"""Upload metadata. The stored filename is generated; the original name is a field."""

from pathlib import Path

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.common.serialization import file_url
from apps.media.models import ALLOWED_EXTENSIONS, MediaAsset
from apps.media.validation import original_filename, validate_upload


class MediaAssetSerializer(serializers.ModelSerializer):
    file = serializers.FileField(write_only=True, required=False)
    url = serializers.SerializerMethodField()

    class Meta:
        model = MediaAsset
        fields = [
            "id",
            "file",
            "url",
            "original_filename",
            "file_type",
            "content_type",
            "file_size",
            "alt_text",
            "uploaded_at",
        ]
        read_only_fields = [
            "id",
            "url",
            "original_filename",
            "file_type",
            "content_type",
            "file_size",
            "uploaded_at",
        ]

    def get_url(self, asset):
        return file_url(self.context.get("request"), asset)

    def validate(self, attrs):
        upload = attrs.get("file")
        if self.instance is None and upload is None:
            raise serializers.ValidationError({"file": "Choose a file to upload."})
        if upload is not None:
            try:
                validate_upload(upload)
            except DjangoValidationError as exc:
                raise serializers.ValidationError({"file": exc.messages}) from exc
        return attrs

    def create(self, validated_data):
        upload = validated_data["file"]
        extension = Path(upload.name or "").suffix.lower()
        request = self.context.get("request")
        user = getattr(request, "user", None)
        asset = MediaAsset(
            file=upload,
            original_filename=original_filename(upload.name),
            file_type=ALLOWED_EXTENSIONS[extension],
            content_type=(getattr(upload, "content_type", "") or "")[:120],
            file_size=upload.size or 0,
            alt_text=validated_data.get("alt_text", ""),
            uploaded_by=user if user is not None and user.is_authenticated else None,
        )
        asset.save()
        return asset

    def update(self, instance, validated_data):
        upload = validated_data.get("file")
        if upload is not None:
            previous = instance.file
            extension = Path(upload.name or "").suffix.lower()
            instance.file = upload
            instance.original_filename = original_filename(upload.name)
            instance.file_type = ALLOWED_EXTENSIONS[extension]
            instance.content_type = (getattr(upload, "content_type", "") or "")[:120]
            instance.file_size = upload.size or 0
            instance.save()
            if previous and previous.name != instance.file.name:
                previous.delete(save=False)
        if "alt_text" in validated_data:
            instance.alt_text = validated_data["alt_text"]
            instance.save(update_fields=["alt_text"])
        return instance
