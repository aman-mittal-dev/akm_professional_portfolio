"""Turn Django model errors into DRF field errors, and build public file URLs."""

from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.exceptions import ValidationError


def save_clean(instance):
    """Save a model that validates itself, and expose field errors to the API."""
    try:
        instance.save()
    except DjangoValidationError as exc:
        detail = getattr(exc, "message_dict", None)
        if not detail:
            detail = {"detail": exc.messages}
        raise ValidationError(detail) from exc
    return instance


def file_url(request, asset) -> str | None:
    """Return an absolute URL for a media asset, or None when there is no file."""
    if asset is None or not getattr(asset, "file", None):
        return None
    url = asset.file.url
    if request is None:
        return url
    return request.build_absolute_uri(url)
