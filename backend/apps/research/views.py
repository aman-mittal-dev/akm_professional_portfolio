"""Public notes and staff CRUD."""

from rest_framework import viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny

from apps.common.choices import PublicationStatus
from apps.common.ordering import DisplayOrderMixin
from apps.research.models import EngineeringNote
from apps.research.serializers import (
    AdminNoteSerializer,
    PublicNoteDetailSerializer,
    PublicNoteListSerializer,
)


class PublicNoteViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    lookup_field = "slug"
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["title", "summary", "category"]
    ordering_fields = ["display_order", "published_at", "title"]
    ordering = ["display_order", "-published_at", "title"]

    def get_queryset(self):
        return EngineeringNote.objects.filter(
            publication_status=PublicationStatus.PUBLISHED
        )

    def get_serializer_class(self):
        if self.action == "retrieve":
            return PublicNoteDetailSerializer
        return PublicNoteListSerializer


class AdminNoteViewSet(DisplayOrderMixin, viewsets.ModelViewSet):
    serializer_class = AdminNoteSerializer
    queryset = EngineeringNote.objects.all()
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["title", "summary", "category", "body"]
    ordering_fields = ["display_order", "published_at", "updated_at", "title"]
    ordering = ["display_order", "-published_at", "title"]

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get("publication_status")
        if status:
            queryset = queryset.filter(publication_status=status)
        category = self.request.query_params.get("category")
        if category:
            queryset = queryset.filter(category=category)
        return queryset
