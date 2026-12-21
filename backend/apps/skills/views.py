"""Public skill groups and staff CRUD for groups and individual skills."""

from django.db.models import Prefetch
from rest_framework import viewsets
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny

from apps.common.choices import PublicationStatus
from apps.common.ordering import DisplayOrderMixin
from apps.skills.models import Skill, SkillGroup
from apps.skills.serializers import (
    AdminSkillGroupSerializer,
    AdminSkillSerializer,
    PublicSkillGroupSerializer,
)


class PublicSkillGroupViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PublicSkillGroupSerializer
    permission_classes = [AllowAny]
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name"]
    ordering_fields = ["display_order", "name"]
    ordering = ["display_order", "name"]

    def get_queryset(self):
        skills = Skill.objects.filter(is_active=True).order_by("display_order", "name")
        return (
            SkillGroup.objects.filter(
                publication_status=PublicationStatus.PUBLISHED,
                is_active=True,
            )
            .prefetch_related(Prefetch("skills", queryset=skills))
            .order_by("display_order", "name")
        )


class AdminSkillGroupViewSet(DisplayOrderMixin, viewsets.ModelViewSet):
    serializer_class = AdminSkillGroupSerializer
    queryset = SkillGroup.objects.prefetch_related("skills").order_by(
        "display_order",
        "name",
    )
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name", "description"]
    ordering_fields = ["display_order", "name", "updated_at"]
    ordering = ["display_order", "name"]

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get("publication_status")
        if status:
            queryset = queryset.filter(publication_status=status)
        return queryset


class AdminSkillViewSet(viewsets.ModelViewSet):
    serializer_class = AdminSkillSerializer
    queryset = Skill.objects.select_related("group").all()
    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name", "description"]
    ordering_fields = ["display_order", "name", "updated_at"]
    ordering = ["display_order", "name"]

    def get_queryset(self):
        queryset = super().get_queryset()
        group = self.request.query_params.get("group")
        if group:
            queryset = queryset.filter(group_id=group)
        active = self.request.query_params.get("is_active")
        if active == "true":
            queryset = queryset.filter(is_active=True)
        elif active == "false":
            queryset = queryset.filter(is_active=False)
        return queryset
