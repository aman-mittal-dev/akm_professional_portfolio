 """Public contact form and the staff inbox."""

from rest_framework import mixins, viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.throttles import ContactRateThrottle
from apps.contact.models import ContactSubmission
from apps.contact.serializers import ContactAdminSerializer, ContactCreateSerializer
from apps.contact.services import notify_operator


class PublicContactView(APIView):
    """Store one message. The response does not echo the message back."""

    permission_classes = [AllowAny]
    throttle_classes = [ContactRateThrottle]

    def post(self, request):
        serializer = ContactCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        submission = serializer.save()
        notify_operator(submission)
        return Response({"detail": "Message received."}, status=201)


class AdminContactViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = ContactAdminSerializer
    queryset = ContactSubmission.objects.all()
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name", "email", "subject", "message"]
    ordering_fields = ["created_at", "is_read"]
    ordering = ["-created_at"]
    http_method_names = ["get", "patch", "delete", "head", "options"]

    def get_queryset(self):
        queryset = super().get_queryset()
        is_read = self.request.query_params.get("is_read")
        if is_read == "true":
            queryset = queryset.filter(is_read=True)
        elif is_read == "false":
            queryset = queryset.filter(is_read=False)
        return queryset
