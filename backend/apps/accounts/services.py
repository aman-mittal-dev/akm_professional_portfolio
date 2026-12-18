"""Sign-in rules for the single portfolio operator."""

from django.contrib.auth import authenticate


def authenticate_operator(request, username: str, password: str):
    """Return the staff user, or None for every failure mode.

    Inactive users, unknown users, bad passwords, and non-staff users all
    look the same to the caller. The view turns None into one message.
    """
    user = authenticate(
        request,
        username=(username or "").strip(),
        password=password or "",
    )
    if user is None or not user.is_active or not user.is_staff:
        return None
    return user
