"""Public read-only projects and staff CRUD."""

from django.db.models import Prefetch
from django.db.models.deletion import ProtectedError
from rest_framework import viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common.choices import PublicationStatus
from apps.common.ordering import DisplayOrderMixin
from apps.projects.models import Project, ProjectTechnology, Technology
from apps.projects.serializers import (
    AdminProjectSerializer,
    PublicProjectSerializer,
    TechnologySerializer,
)


def project_queryset():
    links = ProjectTechnology.objects.select_related("technology").order_by(
        "display_order",
        "id",
    )
    return Project.objects.select_related("featured_image").prefetch_related(
        Prefetch("project_technologies", queryset=links)
    )


class PublicProjectViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PublicProjectSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["title", "short_description"]
    ordering_fields = ["display_order", "updated_at", "title"]
    ordering = ["display_order", "title"]

    def get_queryset(self):
        queryset = project_queryset().filter(
            publication_status=PublicationStatus.PUBLISHED
        )
        project_type = self.request.query_params.get("project_type")
        if project_type:
            queryset = queryset.filter(project_type=project_type)
        return queryset


class AdminProjectViewSet(DisplayOrderMixin, viewsets.ModelViewSet):
    serializer_class = AdminProjectSerializer
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["title", "short_description", "role"]
    ordering_fields = ["display_order", "updated_at", "title", "publication_status"]
    ordering = ["display_order", "title"]

    def get_queryset(self):
        queryset = project_queryset()
        for field in ("publication_status", "project_type", "visibility"):
            value = self.request.query_params.get(field)
            if value:
                queryset = queryset.filter(**{field: value})
        return queryset


class AdminTechnologyViewSet(viewsets.ModelViewSet):
    serializer_class = TechnologySerializer
    queryset = Technology.objects.all()
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name", "category"]
    ordering_fields = ["display_order", "name", "updated_at"]
    ordering = ["display_order", "name"]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "This technology is still used by a project."},
                status=409,
            )
