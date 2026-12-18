"""Session authentication that always checks CSRF.

DRF's stock session class skips the CSRF check when the request is
anonymous. Login and the contact form are anonymous POSTs, so they would
not be covered. This class checks CSRF first, then returns the user when
one is signed in.
"""

from rest_framework.authentication import SessionAuthentication


class CsrfSessionAuthentication(SessionAuthentication):
    def authenticate(self, request):
        self.enforce_csrf(request)
        user = getattr(request._request, "user", None)
        if not user or not user.is_active:
            return None
        return (user, None)
