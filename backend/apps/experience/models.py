"""Employment history shown on the public portfolio."""

from django.core.exceptions import ValidationError
from django.db import models

from apps.common.choices import PublicationStatus


class Experience(models.Model):
    """One role. Dates are the source of truth; the API formats a duration label."""

    class EmploymentType(models.TextChoices):
        FULL_TIME = "full_time", "Full-time"
        FREELANCE = "freelance", "Freelance"
        CONTRACT = "contract", "Contract"

    class Visibility(models.TextChoices):
        PUBLIC = "public", "Public"
        PRIVATE = "private", "Private"

    role = models.CharField(max_length=160)
    company = models.CharField(max_length=160)
    employment_type = models.CharField(
        max_length=32,
        choices=EmploymentType.choices,
        default=EmploymentType.FULL_TIME,
    )
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    description = models.TextField(blank=True)
    responsibilities = models.JSONField(default=list, blank=True)
    achievements = models.JSONField(default=list, blank=True)
    technologies = models.ManyToManyField(
        "projects.Technology",
        related_name="experiences",
        blank=True,
    )
    visibility = models.CharField(
        max_length=32,
        choices=Visibility.choices,
        default=Visibility.PUBLIC,
    )
    publication_status = models.CharField(
        max_length=32,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-start_date"]
        indexes = [
            models.Index(fields=["publication_status", "display_order"]),
            models.Index(fields=["visibility"]),
        ]

    def __str__(self) -> str:
        return f"{self.role} at {self.company}"

    def clean(self) -> None:
        if self.is_current and self.end_date is not None:
            raise ValidationError(
                {"end_date": "A current role cannot also have an end date."}
            )
        if not self.is_current and self.end_date is None:
            raise ValidationError(
                {"end_date": "Add an end date or mark the role as current."}
            )
        if (
            self.end_date is not None
            and self.start_date is not None
            and self.end_date < self.start_date
        ):
            raise ValidationError(
                {"end_date": "The end date cannot be earlier than the start date."}
            )
        for field_name in ("responsibilities", "achievements"):
            value = getattr(self, field_name)
            if not isinstance(value, list) or not all(
                isinstance(item, str) for item in value
            ):
                raise ValidationError({field_name: "Expected a list of strings."})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
