"""Professional experience timeline. Models arrive in Phase 3."""

from django.apps import AppConfig


class ExperienceConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.experience"
    verbose_name = "Experience"
