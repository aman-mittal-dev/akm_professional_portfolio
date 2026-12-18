"""Singleton site copy and the social links rendered in the footer and contact section."""

from django.core.exceptions import ValidationError
from django.db import models

from apps.common.choices import PublicationStatus


class About(models.Model):
    """The About section. The table is expected to hold one row."""

    eyebrow = models.CharField(max_length=80, blank=True)
    heading = models.CharField(max_length=200, blank=True)
    who_i_am = models.TextField(blank=True)
    how_i_work = models.TextField(blank=True)
    interests = models.JSONField(default=list, blank=True)
    profile_rows = models.JSONField(default=list, blank=True)
    publication_status = models.CharField(
        max_length=32,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "about"

    def __str__(self) -> str:
        return self.heading or "About"

    def clean(self) -> None:
        if not isinstance(self.interests, list) or not all(
            isinstance(item, str) for item in self.interests
        ):
            raise ValidationError({"interests": "Expected a list of strings."})
        if not isinstance(self.profile_rows, list):
            raise ValidationError({"profile_rows": "Expected a list of label/value rows."})
        for row in self.profile_rows:
            if not isinstance(row, dict) or "label" not in row or "value" not in row:
                raise ValidationError(
                    {"profile_rows": "Each row needs a label and a value."}
                )

    def save(self, *args, **kwargs):
        self.pk = 1
        self.full_clean()
        super().save(*args, **kwargs)


class SiteSettings(models.Model):
    """Hero, footer, SEO, contact copy, and the current profile photo and resume."""

    site_name = models.CharField(max_length=120, blank=True)
    role = models.CharField(max_length=160, blank=True)
    hero_eyebrow = models.CharField(max_length=160, blank=True)
    hero_heading = models.CharField(max_length=160, blank=True)
    hero_accent = models.CharField(max_length=160, blank=True)
    hero_summary = models.TextField(blank=True)
    hero_detail = models.TextField(blank=True)
    core_stack = models.JSONField(default=list, blank=True)
    footer_blurb = models.TextField(blank=True)
    seo_title = models.CharField(max_length=180, blank=True)
    seo_description = models.TextField(blank=True)
    accent_color = models.CharField(max_length=32, blank=True, default="#38bdf8")
    contact_heading = models.CharField(max_length=200, blank=True)
    contact_intro = models.TextField(blank=True)
    availability_label = models.CharField(max_length=160, blank=True)
    availability_text = models.TextField(blank=True)
    contact_email = models.EmailField(blank=True)
    resume_title = models.CharField(max_length=200, blank=True)
    resume_summary = models.TextField(blank=True)
    profile_photo = models.ForeignKey(
        "media.MediaAsset",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="profile_settings",
    )
    resume = models.ForeignKey(
        "media.MediaAsset",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="resume_settings",
    )
    publication_status = models.CharField(
        max_length=32,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "site settings"

    def __str__(self) -> str:
        return self.site_name or "Site settings"

    def clean(self) -> None:
        if not isinstance(self.core_stack, list) or not all(
            isinstance(item, str) for item in self.core_stack
        ):
            raise ValidationError({"core_stack": "Expected a list of strings."})

    def save(self, *args, **kwargs):
        self.pk = 1
        self.full_clean()
        super().save(*args, **kwargs)


class SocialLink(models.Model):
    """One public profile link."""

    label = models.CharField(max_length=80)
    value = models.CharField(max_length=200)
    url = models.URLField(max_length=500)
    display_order = models.PositiveIntegerField(default=0)
    publication_status = models.CharField(
        max_length=32,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "label"]
        indexes = [
            models.Index(fields=["publication_status", "display_order"]),
        ]

    def __str__(self) -> str:
        return self.label
