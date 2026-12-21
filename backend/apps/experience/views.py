"""Public experience and staff CRUD."""

from rest_framework import viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny

from apps.common.choices import PublicationStatus
from apps.common.ordering import DisplayOrderMixin
from apps.experience.models import Experience
from apps.experience.serializers import (
    AdminExperienceSerializer,
    PublicExperienceSerializer,
)


def experience_queryset():
    return Experience.objects.prefetch_related("technologies")


class PublicExperienceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PublicExperienceSerializer
    permission_classes = [AllowAny]
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["role", "company"]
    ordering_fields = ["display_order", "start_date"]
    ordering = ["display_order", "-start_date"]

    def get_queryset(self):
        return experience_queryset().filter(
            publication_status=PublicationStatus.PUBLISHED,
            visibility=Experience.Visibility.PUBLIC,
        )


class AdminExperienceViewSet(DisplayOrderMixin, viewsets.ModelViewSet):
    serializer_class = AdminExperienceSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["role", "company"]
    ordering_fields = ["display_order", "start_date", "updated_at"]
    ordering = ["display_order", "-start_date"]

    def get_queryset(self):
        queryset = experience_queryset()
        for field in ("publication_status", "visibility", "employment_type"):
            value = self.request.query_params.get(field)
            if value:
                queryset = queryset.filter(**{field: value})
        return queryset
