"""Choices reused by more than one app.

Publication status is editorial state. It is not the same thing as a
project's lifecycle (completed, in progress, maintained) or as whether
a record is confidential.
"""

from django.db import models


class PublicationStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PUBLISHED = "published", "Published"
    UNPUBLISHED = "unpublished", "Unpublished"
