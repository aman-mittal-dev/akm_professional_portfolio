"""Uploaded images and documents.

Files are stored through Django's storage API. The default backend is
local disk. Replacing that backend with object storage does not require
a model change.
"""

import uuid
from pathlib import Path

from django.conf import settings
from django.db import models


ALLOWED_EXTENSIONS = {
    ".jpg": "image",
    ".jpeg": "image",
    ".png": "image",
    ".webp": "image",
    ".gif": "image",
    ".pdf": "document",
}


def portfolio_upload_path(instance, filename: str) -> str:
    """Store a generated name. The original filename is kept in another column."""
    extension = Path(filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        extension = ""
    folder = "documents" if extension == ".pdf" else "images"
    return f"{folder}/{uuid.uuid4().hex}{extension}"


class MediaAsset(models.Model):
    """One uploaded file plus the metadata the admin library displays."""

    class FileType(models.TextChoices):
        IMAGE = "image", "Image"
        DOCUMENT = "document", "Document"

    file = models.FileField(upload_to=portfolio_upload_path)
    original_filename = models.CharField(max_length=255)
    file_type = models.CharField(max_length=16, choices=FileType.choices)
    content_type = models.CharField(max_length=120, blank=True)
    file_size = models.PositiveIntegerField(default=0)
    alt_text = models.CharField(max_length=200, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="uploaded_assets",
    )

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self) -> str:
        return self.original_filename

    def delete(self, *args, **kwargs):
        stored = self.file
        super().delete(*args, **kwargs)
        if stored:
            stored.delete(save=False)
