"""Skill groups and the skills inside them. Models arrive in Phase 3."""

from django.apps import AppConfig


class SkillsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.skills"
    verbose_name = "Skills"
