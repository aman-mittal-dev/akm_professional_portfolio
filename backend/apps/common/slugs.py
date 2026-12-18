"""Build a unique slug without importing one app's models into another."""

from django.utils.text import slugify


def unique_slug(model, value: str, pk=None) -> str:
    """Return a slug that does not collide with another row of `model`."""
    base = (slugify(value) or "item")[:200]
    candidate = base
    number = 2
    while model.objects.filter(slug=candidate).exclude(pk=pk).exists():
        suffix = f"-{number}"
        candidate = f"{base[: 200 - len(suffix)]}{suffix}"
        number += 1
    return candidate
