"""Experience serializers. The duration string is derived from the dates."""

from rest_framework import serializers

from apps.common.serialization import save_clean
from apps.experience.models import Experience
from apps.projects.services import replace_named_technologies


class TechnologyNameField(serializers.Field):
    def to_representation(self, manager):
        return [technology.name for technology in manager.all()]

    def to_internal_value(self, data):
        if not isinstance(data, list) or not all(isinstance(item, str) for item in data):
            raise serializers.ValidationError("Expected a list of technology names.")
        return data


def duration_label(experience) -> str:
    start = experience.start_date.strftime("%b %Y")
    if experience.is_current or experience.end_date is None:
        end = "Present"
    else:
        end = experience.end_date.strftime("%b %Y")
    return f"{start} — {end}"


class PublicExperienceSerializer(serializers.ModelSerializer):
    technologies = TechnologyNameField(read_only=True)
    duration = serializers.SerializerMethodField()

    class Meta:
        model = Experience
        fields = [
            "id",
            "role",
            "company",
            "employment_type",
            "start_date",
            "end_date",
            "is_current",
            "description",
            "responsibilities",
            "achievements",
            "technologies",
            "duration",
            "display_order",
            "updated_at",
        ]

    def get_duration(self, experience):
        return duration_label(experience)


class AdminExperienceSerializer(serializers.ModelSerializer):
    technologies = TechnologyNameField(required=False)
    duration = serializers.SerializerMethodField()

    class Meta:
        model = Experience
        fields = [
            "id",
            "role",
            "company",
            "employment_type",
            "start_date",
            "end_date",
            "is_current",
            "description",
            "responsibilities",
            "achievements",
            "technologies",
            "visibility",
            "publication_status",
            "display_order",
            "duration",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "duration"]

    def get_duration(self, experience):
        return duration_label(experience)

    def create(self, validated_data):
        names = validated_data.pop("technologies", [])
        experience = Experience(**validated_data)
        save_clean(experience)
        replace_named_technologies(experience, names)
        return experience

    def update(self, instance, validated_data):
        names = validated_data.pop("technologies", None)
        for key, value in validated_data.items():
            setattr(instance, key, value)
        save_clean(instance)
        if names is not None:
            replace_named_technologies(instance, names)
        return instance
