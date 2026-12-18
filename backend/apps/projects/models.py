"""Portfolio projects and the technologies they use."""

import re

from django.contrib.postgres.fields import ArrayField
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models.functions import Lower

from apps.common.choices import PublicationStatus
from apps.common.slugs import unique_slug


class Technology(models.Model):
    """A named tool or platform that can be attached to projects."""

    name = models.CharField(max_length=80)
    category = models.CharField(max_length=80, default="General")
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "name"]
        constraints = [
            models.UniqueConstraint(
                Lower("name"),
                name="technology_name_case_insensitive_unique",
            )
        ]

    def __str__(self) -> str:
        return self.name


class Project(models.Model):
    """One portfolio case study.

    `lifecycle_status` describes the engineering work. `publication_status`
    describes whether the public site may show the record. `visibility`
    describes how much of a published record the public serializer may
    return.
    """

    class ProjectType(models.TextChoices):
        PERSONAL = "personal", "Personal"
        PROFESSIONAL = "professional", "Professional"
        CLIENT = "client", "Client"

    class Visibility(models.TextChoices):
        PUBLIC = "public", "Public"
        PROFESSIONAL_CONFIDENTIAL = (
            "professional_confidential",
            "Professional confidential",
        )
        ANONYMOUS_CLIENT = "anonymous_client", "Anonymous client"

    class LifecycleStatus(models.TextChoices):
        COMPLETED = "completed", "Completed"
        IN_PROGRESS = "in_progress", "In progress"
        MAINTAINED = "maintained", "Maintained"

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    short_description = models.TextField(blank=True)
    overview = models.TextField(blank=True)
    problem_statement = models.TextField(blank=True)
    personal_contribution = models.TextField(blank=True)
    # Bullet list rendered by the existing case-study layout.
    contributions = models.JSONField(default=list, blank=True)
    architecture_details = models.TextField(blank=True)
    # Ordered layers rendered by the existing architecture diagram.
    architecture = models.JSONField(default=list, blank=True)
    research_decisions = models.JSONField(default=list, blank=True)
    metrics = models.JSONField(default=list, blank=True)
    featured_image = models.ForeignKey(
        "media.MediaAsset",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="featured_projects",
    )
    project_type = models.CharField(
        max_length=32,
        choices=ProjectType.choices,
        default=ProjectType.PERSONAL,
    )
    visibility = models.CharField(
        max_length=32,
        choices=Visibility.choices,
        default=Visibility.PUBLIC,
    )
    lifecycle_status = models.CharField(
        max_length=32,
        choices=LifecycleStatus.choices,
        default=LifecycleStatus.IN_PROGRESS,
    )
    publication_status = models.CharField(
        max_length=32,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    duration = models.CharField(max_length=120, blank=True)
    role = models.CharField(max_length=160, blank=True)
    industry = models.CharField(max_length=160, blank=True)
    github_url = models.URLField(max_length=500, blank=True)
    demo_url = models.URLField(max_length=500, blank=True)
    documentation_url = models.URLField(max_length=500, blank=True)
    categories = ArrayField(
        models.CharField(max_length=80),
        default=list,
        blank=True,
    )
    tags = ArrayField(models.CharField(max_length=50), default=list, blank=True)
    technologies = models.ManyToManyField(
        Technology,
        through="ProjectTechnology",
        related_name="projects",
        blank=True,
    )
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "title"]
        indexes = [
            models.Index(fields=["publication_status", "display_order"]),
            models.Index(fields=["visibility"]),
            models.Index(fields=["project_type"]),
        ]

    def __str__(self) -> str:
        return self.title

    def clean(self) -> None:
        if self.slug and not re.fullmatch(r"[-a-zA-Z0-9_]+", self.slug):
            raise ValidationError(
                {"slug": "Use letters, numbers, hyphens, or underscores."}
            )
        if (
            self.publication_status == PublicationStatus.PUBLISHED
            and not self.short_description.strip()
        ):
            raise ValidationError(
                {
                    "short_description": (
                        "Published projects need a short description."
                    )
                }
            )
        for field_name in ("contributions", "architecture", "categories", "tags"):
            value = getattr(self, field_name)
            if not isinstance(value, list) or not all(
                isinstance(item, str) for item in value
            ):
                raise ValidationError({field_name: "Expected a list of strings."})
        if not isinstance(self.research_decisions, list):
            raise ValidationError(
                {"research_decisions": "Expected a list of decision objects."}
            )
        for decision in self.research_decisions:
            if not isinstance(decision, dict):
                raise ValidationError(
                    {"research_decisions": "Each decision must be an object."}
                )
            missing = [
                key
                for key in ("problem", "research", "options", "tradeoffs", "decision")
                if key not in decision
            ]
            if missing or not isinstance(decision.get("options"), list):
                raise ValidationError(
                    {
                        "research_decisions": (
                            "Each decision needs problem, research, options, "
                            "tradeoffs, and decision."
                        )
                    }
                )
        if not isinstance(self.metrics, list):
            raise ValidationError({"metrics": "Expected a list of metric objects."})
        for metric in self.metrics:
            if not isinstance(metric, dict) or not all(
                isinstance(metric.get(key), str) for key in ("label", "before", "after")
            ):
                raise ValidationError(
                    {"metrics": "Each metric needs label, before, and after text."}
                )

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(Project, self.title, self.pk)
        self.full_clean()
        super().save(*args, **kwargs)


class ProjectTechnology(models.Model):
    """How a project uses one technology, including display order."""

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="project_technologies",
    )
    technology = models.ForeignKey(
        Technology,
        on_delete=models.PROTECT,
        related_name="project_links",
    )
    usage = models.CharField(max_length=255, blank=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["project", "technology"],
                name="project_technology_unique_pair",
            )
        ]

    def __str__(self) -> str:
        return f"{self.project} / {self.technology}"
