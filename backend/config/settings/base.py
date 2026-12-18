"""Settings shared by development, testing, and production.

Environment-specific modules import this file and override only the
values that differ. DEBUG is not set here on purpose: each environment
module owns it, so a leftover DEBUG=True in the environment cannot
turn the production module into a debug server.
"""

from pathlib import Path

from config.settings.env import (
    BACKEND_DIR,
    boolean,
    database_settings,
    optional,
    required,
    split_csv,
)

BASE_DIR = Path(__file__).resolve().parents[2]
if BASE_DIR != BACKEND_DIR:
    raise RuntimeError("BACKEND_DIR and BASE_DIR diverged; settings paths are wrong.")

SECRET_KEY = required("SECRET_KEY")

ALLOWED_HOSTS = split_csv("ALLOWED_HOSTS")
FRONTEND_URL = optional("FRONTEND_URL")
CORS_ALLOWED_ORIGINS = split_csv("CORS_ALLOWED_ORIGINS")
CSRF_TRUSTED_ORIGINS = split_csv("CSRF_TRUSTED_ORIGINS")

# Credentialed browser requests need an explicit origin list. A wildcard
# is never enabled from this module.
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_ORIGINS = False

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.postgres",
    "corsheaders",
    "rest_framework",
    "drf_spectacular",
    "apps.accounts",
    "apps.projects",
    "apps.skills",
    "apps.experience",
    "apps.research",
    "apps.content",
    "apps.media",
    "apps.contact",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

DATABASES = {"default": database_settings()}

# The default user model stays in place until the accounts app introduces
# a custom user. That swap has to happen before the first migration.
AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": (
            "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"
        )
    },
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

STORAGES = {
    "default": {"BACKEND": "apps.media.storage.LocalMediaStorage"},
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
}

MAX_IMAGE_UPLOAD_BYTES = int(optional("MAX_IMAGE_UPLOAD_MB", "5")) * 1024 * 1024
MAX_DOCUMENT_UPLOAD_BYTES = (
    int(optional("MAX_DOCUMENT_UPLOAD_MB", "10")) * 1024 * 1024
)
# Keep Django's own ceiling above the application limit so the validator
# can return a field error instead of a generic upload rejection.
DATA_UPLOAD_MAX_MEMORY_SIZE = (
    max(MAX_IMAGE_UPLOAD_BYTES, MAX_DOCUMENT_UPLOAD_BYTES) + 1024 * 1024
)
FILE_UPLOAD_MAX_MEMORY_SIZE = DATA_UPLOAD_MAX_MEMORY_SIZE

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "portfolio",
    }
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Session cookies are for the browser admin. The React app must not copy
# the session id into localStorage. CSRF_COOKIE_HTTPONLY stays false because
# the frontend has to read the cookie and send it back as X-CSRFToken.
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_HTTPONLY = False
CSRF_COOKIE_SAMESITE = "Lax"
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"

# Public DRF endpoints must opt into AllowAny. Leaving the default open
# would make a forgotten permission class publish admin data.
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "apps.accounts.authentication.CsrfSessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAdminUser",
    ],
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
    "DEFAULT_PARSER_CLASSES": [
        "rest_framework.parsers.JSONParser",
        "rest_framework.parsers.MultiPartParser",
        "rest_framework.parsers.FormParser",
    ],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "config.pagination.DefaultPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_THROTTLE_RATES": {
        "login": "5/minute",
        "contact": "5/hour",
    },
}

SPECTACULAR_SETTINGS = {
    "TITLE": "Portfolio API",
    "DESCRIPTION": "Public read APIs and session-authenticated admin APIs.",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
}

# Storage and email are configured now so later phases do not invent a
# second environment contract. Nothing in Phase 2 sends mail or uploads.
AWS_ACCESS_KEY_ID = optional("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = optional("AWS_SECRET_ACCESS_KEY")
AWS_STORAGE_BUCKET_NAME = optional("AWS_STORAGE_BUCKET_NAME")
AWS_S3_REGION_NAME = optional("AWS_S3_REGION_NAME")
AWS_S3_ENDPOINT_URL = optional("AWS_S3_ENDPOINT_URL")

EMAIL_HOST = optional("EMAIL_HOST")
EMAIL_PORT = int(optional("EMAIL_PORT", "587"))
EMAIL_HOST_USER = optional("EMAIL_HOST_USER")
EMAIL_HOST_PASSWORD = optional("EMAIL_HOST_PASSWORD")
EMAIL_USE_TLS = boolean("EMAIL_USE_TLS", True)
DEFAULT_FROM_EMAIL = optional("DEFAULT_FROM_EMAIL", "webmaster@localhost")

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "plain": {"format": "%(asctime)s %(levelname)s %(name)s %(message)s"},
    },
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "plain"},
    },
    "root": {"handlers": ["console"], "level": "INFO"},
}
