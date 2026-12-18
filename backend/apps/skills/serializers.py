"""Skill serializers. Public output lists active skills already filtered by the view."""

from django.db import IntegrityError
from rest_framework import serializers

from apps.skills.models import Skill, SkillGroup


class SkillWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = [
            "id",
            "name",
            "description",
            "proficiency",
            "display_order",
            "is_active",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "description": {"required": False, "allow_blank": True},
            "proficiency": {"required": False, "allow_null": True},
            "display_order": {"required": False},
            "is_active": {"required": False},
        }


class PublicSkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ["id", "name", "description", "proficiency", "display_order"]


class PublicSkillGroupSerializer(serializers.ModelSerializer):
    skills = PublicSkillSerializer(many=True, read_only=True)

    class Meta:
        model = SkillGroup
        fields = ["id", "name", "description", "display_order", "skills"]


class AdminSkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = [
            "id",
            "group",
            "name",
            "description",
            "proficiency",
            "display_order",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class AdminSkillGroupSerializer(serializers.ModelSerializer):
    skills = SkillWriteSerializer(many=True, required=False)

    class Meta:
        model = SkillGroup
        fields = [
            "id",
            "name",
            "description",
            "display_order",
            "is_active",
            "publication_status",
            "skills",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def create(self, validated_data):
        skills = validated_data.pop("skills", [])
        group = SkillGroup.objects.create(**validated_data)
        self._replace_skills(group, skills)
        return group

    def update(self, instance, validated_data):
        skills = validated_data.pop("skills", None)
        for key, value in validated_data.items():
            setattr(instance, key, value)
        instance.save()
        if skills is not None:
            instance.skills.all().delete()
            self._replace_skills(instance, skills)
        return instance

    def _replace_skills(self, group, skills):
        try:
            for index, item in enumerate(skills):
                payload = dict(item)
                payload.setdefault("display_order", index)
                Skill.objects.create(group=group, **payload)
        except IntegrityError as exc:
            raise serializers.ValidationError(
                {"skills": "Skill names must be unique inside the group."}
            ) from exc
