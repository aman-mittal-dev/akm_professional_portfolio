"""Project serializers.

The public serializer builds a dict from an allowlist. Fields that are not
copied there cannot leak if the model grows. Confidential and anonymous
projects keep the narrative, architecture, metrics, and links off that list.
"""

from rest_framework import serializers

from apps.common.serialization import file_url, save_clean
from apps.media.models import MediaAsset
from apps.projects.models import Project, Technology
from apps.projects.services import replace_project_technologies


class TechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = Technology
        fields = ["id", "name", "category", "display_order", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class TechnologyAssignmentSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=80)
    category = serializers.CharField(max_length=80, required=False, allow_blank=True)
    usage = serializers.CharField(max_length=255, required=False, allow_blank=True)


class TechnologyAssignmentField(serializers.Field):
    def to_representation(self, manager):
        project = manager.instance
        return [
            {
                "name": link.technology.name,
                "category": link.technology.category,
                "usage": link.usage,
            }
            for link in project.project_technologies.all()
        ]

    def to_internal_value(self, data):
        nested = TechnologyAssignmentSerializer(data=data, many=True)
        nested.is_valid(raise_exception=True)
        return nested.validated_data


class PublicProjectSerializer(serializers.Serializer):
    """Explicit public shape. Do not switch this to `fields = "__all__"`."""

    def to_representation(self, project):
        open_case = project.visibility == Project.Visibility.PUBLIC
        technologies = []
        for link in project.project_technologies.all():
            item = {
                "name": link.technology.name,
                "category": link.technology.category,
            }
            if open_case:
                item["usage"] = link.usage
            technologies.append(item)

        data = {
            "id": project.id,
            "slug": project.slug,
            "title": project.title,
            "project_type": project.project_type,
            "visibility": project.visibility,
            "lifecycle_status": project.lifecycle_status,
            "short_description": project.short_description,
            "role": project.role,
            "duration": project.duration,
            "categories": list(project.categories),
            "tags": list(project.tags),
            "technologies": technologies,
            "display_order": project.display_order,
            "updated_at": project.updated_at,
        }
        if not open_case:
            return data

        request = self.context.get("request")
        data.update(
            {
                "overview": project.overview,
                "problem_statement": project.problem_statement,
                "personal_contribution": project.personal_contribution,
                "contributions": project.contributions,
                "architecture_details": project.architecture_details,
                "architecture": project.architecture,
                "research_decisions": project.research_decisions,
                "metrics": project.metrics,
                "industry": project.industry,
                "github_url": project.github_url,
                "demo_url": project.demo_url,
                "documentation_url": project.documentation_url,
                "featured_image_url": file_url(request, project.featured_image),
            }
        )
        return data


class AdminProjectSerializer(serializers.ModelSerializer):
    technologies = TechnologyAssignmentField(required=False)
    featured_image = serializers.PrimaryKeyRelatedField(
        queryset=MediaAsset.objects.all(),
        allow_null=True,
        required=False,
    )
    featured_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id",
            "title",
            "slug",
            "short_description",
            "overview",
            "problem_statement",
            "personal_contribution",
            "contributions",
            "architecture_details",
            "architecture",
            "research_decisions",
            "metrics",
            "featured_image",
            "featured_image_url",
            "project_type",
            "visibility",
            "lifecycle_status",
            "publication_status",
            "duration",
            "role",
            "industry",
            "github_url",
            "demo_url",
            "documentation_url",
            "categories",
            "tags",
            "technologies",
            "display_order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "featured_image_url"]
        extra_kwargs = {"slug": {"required": False, "allow_blank": True}}

    def get_featured_image_url(self, project):
        return file_url(self.context.get("request"), project.featured_image)

    def create(self, validated_data):
        technologies = validated_data.pop("technologies", [])
        project = Project(**validated_data)
        save_clean(project)
        replace_project_technologies(project, technologies)
        return project

    def update(self, instance, validated_data):
        technologies = validated_data.pop("technologies", None)
        for key, value in validated_data.items():
            setattr(instance, key, value)
        save_clean(instance)
        if technologies is not None:
            replace_project_technologies(instance, technologies)
        return instance
