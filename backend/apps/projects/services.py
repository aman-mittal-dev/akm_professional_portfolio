"""Assign technologies without duplicating the lookup rules."""

from apps.projects.models import ProjectTechnology, Technology


def technology_for_name(name: str, category: str = "") -> Technology:
    cleaned = name.strip()
    existing = Technology.objects.filter(name__iexact=cleaned).first()
    if existing is not None:
        next_category = category.strip()
        if next_category and existing.category != next_category:
            existing.category = next_category
            existing.save(update_fields=["category", "updated_at"])
        return existing
    return Technology.objects.create(
        name=cleaned,
        category=category.strip() or "General",
    )


def replace_project_technologies(project, items: list[dict]) -> None:
    """Replace the project's technology rows in the submitted order."""
    project.project_technologies.all().delete()
    seen = set()
    order = 0
    for item in items:
        name = (item.get("name") or "").strip()
        if not name:
            continue
        key = name.casefold()
        if key in seen:
            continue
        seen.add(key)
        technology = technology_for_name(name, item.get("category") or "")
        ProjectTechnology.objects.create(
            project=project,
            technology=technology,
            usage=(item.get("usage") or "")[:255],
            display_order=order,
        )
        order += 1


def replace_named_technologies(experience, names: list[str]) -> None:
    """Point an experience row at the named technologies, creating missing ones."""
    chosen = []
    seen = set()
    for name in names:
        cleaned = (name or "").strip()
        if not cleaned or cleaned.casefold() in seen:
            continue
        seen.add(cleaned.casefold())
        chosen.append(technology_for_name(cleaned))
    experience.technologies.set(chosen)
