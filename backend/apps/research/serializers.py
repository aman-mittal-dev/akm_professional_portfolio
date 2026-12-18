"""Engineering note serializers. The public list leaves the body out."""

from rest_framework import serializers

from apps.common.serialization import save_clean
from apps.research.models import EngineeringNote


class PublicNoteListSerializer(serializers.ModelSerializer):
    class Meta:
        model = EngineeringNote
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "summary",
            "technologies",
            "published_at",
            "read_time",
            "display_order",
            "updated_at",
        ]


class PublicNoteDetailSerializer(PublicNoteListSerializer):
    class Meta(PublicNoteListSerializer.Meta):
        fields = [*PublicNoteListSerializer.Meta.fields, "body"]


class AdminNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = EngineeringNote
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "summary",
            "body",
            "technologies",
            "publication_status",
            "published_at",
            "read_time",
            "display_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {
            "slug": {"required": False, "allow_blank": True},
            "published_at": {"required": False, "allow_null": True},
            "summary": {"required": False, "allow_blank": True},
            "body": {"required": False, "allow_blank": True},
            "read_time": {"required": False, "allow_blank": True},
        }

    def create(self, validated_data):
        return save_clean(EngineeringNote(**validated_data))

    def update(self, instance, validated_data):
        for key, value in validated_data.items():
            setattr(instance, key, value)
        return save_clean(instance)
