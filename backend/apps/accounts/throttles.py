"""Rate limits for anonymous login attempts and contact posts."""

from rest_framework.throttling import AnonRateThrottle


class LoginRateThrottle(AnonRateThrottle):
    scope = "login"


class ContactRateThrottle(AnonRateThrottle):
    scope = "contact"
