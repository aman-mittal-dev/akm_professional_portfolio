"""Public site copy and staff editors for the singleton records."""

from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from apps.common.choices import PublicationStatus
from apps.common.ordering import DisplayOrderMixin
from apps.content.models import About, SiteSettings, SocialLink
from apps.experience.models import Experience
from apps.projects.models import Project
from apps.research.models import EngineeringNote
from apps.skills.models import SkillGroup
from apps.content.serializers import (
    AdminAboutSerializer,
    AdminSiteSettingsSerializer,
    AdminSocialLinkSerializer,
    PublicAboutSerializer,
    PublicSiteSettingsSerializer,
    PublicSocialLinkSerializer,
)


class PublicRevisionView(APIView):
    """Latest edit time across portfolio records.

    The public site polls this so an open browser can refresh and show a
    notification after content is created or edited.
    """

    permission_classes = [AllowAny]

    def get(self, request):
        stamps = []
        for model in (Project, Experience, SkillGroup, EngineeringNote, SocialLink, About, SiteSettings):
            stamp = model.objects.order_by("-updated_at").values_list("updated_at", flat=True).first()
            if stamp is not None:
                stamps.append(stamp)
        latest = max(stamps) if stamps else None
        return Response(
            {
                "revision": latest.isoformat() if latest is not None else "empty",
                "updated_at": latest,
                "message": "Portfolio revision",
            }
        )


class PublicSiteView(APIView):
    """Published about copy, hero/contact settings, and social links."""

    permission_classes = [AllowAny]

    def get(self, request):
        about = About.objects.filter(
            pk=1,
            publication_status=PublicationStatus.PUBLISHED,
        ).first()
        settings_row = (
            SiteSettings.objects.select_related("profile_photo", "resume")
            .filter(pk=1, publication_status=PublicationStatus.PUBLISHED)
            .first()
        )
        links = SocialLink.objects.filter(
            publication_status=PublicationStatus.PUBLISHED
        )
        return Response(
            {
                "about": (
                    PublicAboutSerializer(about).data if about is not None else None
                ),
                "settings": (
                    PublicSiteSettingsSerializer(
                        settings_row,
                        context={"request": request},
                    ).data
                    if settings_row is not None
                    else None
                ),
                "social_links": PublicSocialLinkSerializer(links, many=True).data,
            }
        )


class SingletonAdminView(APIView):
    """GET, PUT, and PATCH the single About or SiteSettings row."""

    model = None
    serializer_class = None

    def get_object(self):
        obj, _created = self.model.objects.get_or_create(pk=1)
        return obj

    def get(self, request):
        return Response(self._serializer(self.get_object()).data)

    def put(self, request):
        return self._save(request, partial=False)

    def patch(self, request):
        return self._save(request, partial=True)

    def _serializer(self, instance, **kwargs):
        return self.serializer_class(
            instance,
            context={"request": self.request},
            **kwargs,
        )

    def _save(self, request, partial):
        instance = self.get_object()
        serializer = self._serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminAboutView(SingletonAdminView):
    model = About
    serializer_class = AdminAboutSerializer


class AdminSiteSettingsView(SingletonAdminView):
    model = SiteSettings
    serializer_class = AdminSiteSettingsSerializer

    def get_object(self):
        obj, _created = self.model.objects.select_related(
            "profile_photo",
            "resume",
        ).get_or_create(pk=1)
        return obj


class AdminSocialLinkViewSet(DisplayOrderMixin, ModelViewSet):
    serializer_class = AdminSocialLinkSerializer
    queryset = SocialLink.objects.all()

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get("publication_status")
        if status:
            queryset = queryset.filter(publication_status=status)
        return queryset
