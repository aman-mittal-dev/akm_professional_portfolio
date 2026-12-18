"""Engineering notes published on the portfolio."""

import re

from django.contrib.postgres.fields import ArrayField
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from apps.common.choices import PublicationStatus
from apps.common.slugs import unique_slug


class EngineeringNote(models.Model):
    """A technical note. The public list shows the summary; detail includes the body."""

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    category = models.CharField(max_length=80)
    summary = models.TextField(blank=True)
    body = models.TextField(blank=True)
    technologies = ArrayField(
        models.CharField(max_length=80),
        default=list,
        blank=True,
    )
    publication_status = models.CharField(
        max_length=32,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    published_at = models.DateField(null=True, blank=True)
    read_time = models.CharField(max_length=40, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-published_at", "title"]
        indexes = [
            models.Index(fields=["publication_status", "display_order"]),
        ]

    def __str__(self) -> str:
        return self.title

    def clean(self) -> None:
        if self.slug and not re.fullmatch(r"[-a-zA-Z0-9_]+", self.slug):
            raise ValidationError(
                {"slug": "Use letters, numbers, hyphens, or underscores."}
            )
        if not isinstance(self.technologies, list) or not all(
            isinstance(item, str) for item in self.technologies
        ):
            raise ValidationError({"technologies": "Expected a list of strings."})
        if self.publication_status == PublicationStatus.PUBLISHED:
            if not self.summary.strip():
                raise ValidationError(
                    {"summary": "Published notes need a summary."}
                )
            if self.published_at is None:
                self.published_at = timezone.localdate()

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(EngineeringNote, self.title, self.pk)
        self.full_clean()
        super().save(*args, **kwargs)
