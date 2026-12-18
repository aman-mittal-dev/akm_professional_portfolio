"""Skill groups and the individual skills inside them."""

from django.db import models

from apps.common.choices import PublicationStatus


class SkillGroup(models.Model):
    """A labelled set of skills, matching one card on the public site."""

    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    publication_status = models.CharField(
        max_length=32,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "name"]
        indexes = [
            models.Index(fields=["publication_status", "display_order"]),
        ]

    def __str__(self) -> str:
        return self.name


class Skill(models.Model):
    """One skill inside a group. Proficiency is optional and unused by the UI."""

    group = models.ForeignKey(
        SkillGroup,
        on_delete=models.CASCADE,
        related_name="skills",
    )
    name = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    proficiency = models.PositiveSmallIntegerField(null=True, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "name"]
        constraints = [
            models.UniqueConstraint(
                fields=["group", "name"],
                name="skill_unique_name_per_group",
            ),
            models.CheckConstraint(
                condition=models.Q(proficiency__isnull=True)
                | models.Q(proficiency__gte=1, proficiency__lte=5),
                name="skill_proficiency_range",
            ),
        ]

    def __str__(self) -> str:
        return self.name
