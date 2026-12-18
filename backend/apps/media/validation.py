"""Reject uploads that are not an image or a PDF, whatever the filename says."""

from pathlib import Path

from django.conf import settings
from django.core.exceptions import ValidationError

from apps.media.models import ALLOWED_EXTENSIONS

ALLOWED_CONTENT_TYPES = {
    ".jpg": {"image/jpeg", "image/jpg"},
    ".jpeg": {"image/jpeg", "image/jpg"},
    ".png": {"image/png"},
    ".gif": {"image/gif"},
    ".webp": {"image/webp"},
    ".pdf": {"application/pdf", "application/x-pdf"},
}


def original_filename(filename: str) -> str:
    """Keep the display name, never a path."""
    base = Path(filename or "").name.replace("\x00", "").strip()
    return (base or "upload")[:255]


def validate_upload(upload):
    """Validate extension, declared MIME type, size, and magic bytes."""
    extension = Path(upload.name or "").suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise ValidationError("This file type is not allowed.")

    declared = (getattr(upload, "content_type", "") or "").split(";")[0].strip().lower()
    if declared not in ALLOWED_CONTENT_TYPES[extension]:
        raise ValidationError("The file content type does not match its extension.")

    limit = (
        settings.MAX_DOCUMENT_UPLOAD_BYTES
        if extension == ".pdf"
        else settings.MAX_IMAGE_UPLOAD_BYTES
    )
    size = getattr(upload, "size", 0) or 0
    if size <= 0 or size > limit:
        raise ValidationError("The file is empty or larger than the configured limit.")

    header = upload.read(32)
    upload.seek(0)
    if not _header_matches(extension, header):
        raise ValidationError("The file contents do not match the extension.")
    return upload


def _header_matches(extension: str, header: bytes) -> bool:
    if extension in {".jpg", ".jpeg"}:
        return header.startswith(b"\xff\xd8\xff")
    if extension == ".png":
        return header.startswith(b"\x89PNG\r\n\x1a\n")
    if extension == ".gif":
        return header.startswith((b"GIF87a", b"GIF89a"))
    if extension == ".webp":
        return header.startswith(b"RIFF") and header[8:12] == b"WEBP"
    if extension == ".pdf":
        return header.startswith(b"%PDF-")
    return False
