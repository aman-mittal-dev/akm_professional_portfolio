"""Accounts app configuration.

Session login, logout, password change, and password reset are added in
a later phase. There is no public registration view: the first operator
is created with Django's superuser command.
"""

from django.apps import AppConfig


class AccountsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.accounts"
    verbose_name = "Accounts"
