"""Session login, logout, password change, and the current operator."""

from django.contrib.auth import login, logout, update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.middleware.csrf import get_token
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.services import authenticate_operator
from apps.accounts.throttles import LoginRateThrottle

INVALID_LOGIN = "Invalid username or password."


def operator_payload(user) -> dict:
    return {
        "authenticated": True,
        "username": user.get_username(),
        "is_staff": user.is_staff,
    }


class CsrfView(APIView):
    """Issue the CSRF cookie the browser must send back on later POSTs."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [LoginRateThrottle]

    def post(self, request):
        user = authenticate_operator(
            request,
            request.data.get("username", ""),
            request.data.get("password", ""),
        )
        print("User:- ",user)
        if user is None:
            return Response({"detail": INVALID_LOGIN}, status=400)
        login(request, user)
        payload = operator_payload(user)
        payload["csrfToken"] = get_token(request)
        return Response(payload)


class LogoutView(APIView):
    def post(self, request):
        logout(request)
        return Response({"detail": "Logged out.", "csrfToken": get_token(request)})


class PasswordChangeView(APIView):
    """Replace the signed-in operator's password and keep the current session."""

    def post(self, request):
        user = request.user
        if not user.check_password(request.data.get("old_password") or ""):
            return Response(
                {"old_password": "The current password is incorrect."},
                status=400,
            )
        new_password = request.data.get("new_password") or ""
        try:
            validate_password(new_password, user)
        except DjangoValidationError as exc:
            return Response({"new_password": exc.messages}, status=400)
        user.set_password(new_password)
        user.save(update_fields=["password"])
        update_session_auth_hash(request, user)
        return Response({"detail": "Password updated."})


class SessionView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = request.user
        if not user.is_authenticated or not user.is_staff:
            return Response({"authenticated": False})
        return Response(operator_payload(user))
