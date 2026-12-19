"""Read process environment values for Django settings.

`python-dotenv` loads `backend/.env` when that file exists. Variables
already set in the process are left unchanged, so a shell, CI job, or
process manager can override the file.

Missing required values raise `ImproperlyConfigured` during startup.
That is preferable to booting with an empty secret or a silent SQLite
fallback.
"""

from __future__ import annotations

import os
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BACKEND_DIR / ".env", override=False)


def optional(name: str, default: str = "") -> str:
    """Return a trimmed environment value, or `default` when it is absent."""
    value = os.environ.get(name)
    if value is None or value.strip() == "":
        return default
    return value.strip()


def required(name: str) -> str:
    """Return a trimmed environment value or stop startup."""
    value = optional(name)
    if not value:
        raise ImproperlyConfigured(f"{name} must be set.")
    return value


def split_csv(name: str, default: str = "") -> list[str]:
    """Split a comma-separated environment value into a clean list."""
    return [item.strip() for item in optional(name, default).split(",") if item.strip()]


def boolean(name: str, default: bool = False) -> bool:
    """Parse a truthy environment flag. Empty means `default`."""
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def database_settings() -> dict:
    """Build the default PostgreSQL connection from the environment.

    `DATABASE_URL` wins when it is present. Otherwise the discrete
    `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT`
    variables are used. SQLite is intentionally not a fallback:
    development and production should exercise the same engine.
    """
    url = optional("DATABASE_URL")
    if url:
        config = _database_from_url(url)
    else:
        config = {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": required("DB_NAME"),
            "USER": required("DB_USER"),
            "PASSWORD": required("DB_PASSWORD"),
            "HOST": optional("DB_HOST", "127.0.0.1"),
            "PORT": optional("DB_PORT", "5432"),
        }

    sslmode = optional("DB_SSLMODE")
    if sslmode:
        config["OPTIONS"] = {"sslmode": sslmode}

    config["CONN_MAX_AGE"] = int(optional("DB_CONN_MAX_AGE", "60"))
    # Reject recycled connections that the server has already closed.
    config["CONN_HEALTH_CHECKS"] = True
    return config


def _database_from_url(url: str) -> dict:
    parsed = urlparse(url)
    scheme = parsed.scheme.lower()
    if scheme not in {"postgres", "postgresql"}:
        raise ImproperlyConfigured(
            "DATABASE_URL must start with postgres:// or postgresql://."
        )

    name = unquote(parsed.path.lstrip("/"))
    if not name:
        raise ImproperlyConfigured("DATABASE_URL must include a database name.")
    if not parsed.username:
        raise ImproperlyConfigured("DATABASE_URL must include a database user.")

    config = {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": name,
        "USER": unquote(parsed.username),
        "PASSWORD": unquote(parsed.password or ""),
        "HOST": parsed.hostname or "",
        "PORT": str(parsed.port or 5432),
    }

    # A URL query such as ?sslmode=require is the form most hosted
    # Postgres providers document. DB_SSLMODE still overrides it later
    # when database_settings() applies the discrete variable.
    query = parse_qs(parsed.query)
    sslmode = query.get("sslmode", [None])[0]
    if sslmode:
        config["OPTIONS"] = {"sslmode": sslmode}
    return config
