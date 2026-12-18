"""Local settings for the Vite app on port 8443.

DEBUG is always on in this module. Do not deploy with
`config.settings.development`.
"""

from config.settings.base import *  # noqa: F403
from config.settings.base import (  # noqa: F401
    ALLOWED_HOSTS,
    CORS_ALLOWED_ORIGINS,
    CSRF_TRUSTED_ORIGINS,
    FRONTEND_URL,
)

# DEBUG = False
DEBUG = True

if not ALLOWED_HOSTS:
    ALLOWED_HOSTS = ["localhost", "127.0.0.1"]

if not FRONTEND_URL:
    FRONTEND_URL = "http://localhost:8443"

if not CORS_ALLOWED_ORIGINS:
    CORS_ALLOWED_ORIGINS = [
        "http://localhost:8443",
        "http://127.0.0.1:8443",
    ]

if not CSRF_TRUSTED_ORIGINS:
    CSRF_TRUSTED_ORIGINS = [
        "http://localhost:8443",
        "http://127.0.0.1:8443",
    ]

SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
