"""About, site settings, and social link serializers."""

from rest_framework import serializers

from apps.common.serialization import file_url, save_clean
from apps.content.models import About, SiteSettings, SocialLink
from apps.media.models import MediaAsset


class PublicAboutSerializer(serializers.ModelSerializer):
    class Meta:
        model = About
        fields = [
            "eyebrow",
            "heading",
            "who_i_am",
            "how_i_work",
            "interests",
            "profile_rows",
            "updated_at",
        ]


class AdminAboutSerializer(serializers.ModelSerializer):
    class Meta:
        model = About
        fields = [
            "eyebrow",
            "heading",
            "who_i_am",
            "how_i_work",
            "interests",
            "profile_rows",
            "publication_status",
            "updated_at",
        ]
        read_only_fields = ["updated_at"]

    def update(self, instance, validated_data):
        for key, value in validated_data.items():
            setattr(instance, key, value)
        return save_clean(instance)


class PublicSiteSettingsSerializer(serializers.ModelSerializer):
    profile_photo_url = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()
    resume_filename = serializers.SerializerMethodField()

    class Meta:
        model = SiteSettings
        fields = [
            "site_name",
            "role",
            "hero_eyebrow",
            "hero_heading",
            "hero_accent",
            "hero_summary",
            "hero_detail",
            "core_stack",
            "footer_blurb",
            "seo_title",
            "seo_description",
            "accent_color",
            "contact_heading",
            "contact_intro",
            "availability_label",
            "availability_text",
            "contact_email",
            "resume_title",
            "resume_summary",
            "profile_photo_url",
            "resume_url",
            "resume_filename",
            "updated_at",
        ]

    def get_profile_photo_url(self, settings):
        return file_url(self.context.get("request"), settings.profile_photo)

    def get_resume_url(self, settings):
        return file_url(self.context.get("request"), settings.resume)

    def get_resume_filename(self, settings):
        if settings.resume_id is None:
            return ""
        return settings.resume.original_filename


class AdminSiteSettingsSerializer(PublicSiteSettingsSerializer):
    profile_photo = serializers.PrimaryKeyRelatedField(
        queryset=MediaAsset.objects.all(),
        allow_null=True,
        required=False,
    )
    resume = serializers.PrimaryKeyRelatedField(
        queryset=MediaAsset.objects.all(),
        allow_null=True,
        required=False,
    )

    class Meta(PublicSiteSettingsSerializer.Meta):
        fields = [
            *PublicSiteSettingsSerializer.Meta.fields,
            "profile_photo",
            "resume",
            "publication_status",
        ]
        read_only_fields = [
            "profile_photo_url",
            "resume_url",
            "resume_filename",
            "updated_at",
        ]

    def update(self, instance, validated_data):
        for key, value in validated_data.items():
            setattr(instance, key, value)
        return save_clean(instance)


class PublicSocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = ["id", "label", "value", "url", "display_order"]


class AdminSocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = [
            "id",
            "label",
            "value",
            "url",
            "display_order",
            "publication_status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
