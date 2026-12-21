"""Versioned API routes.

Public reads opt into AllowAny on the view. Everything mounted under
`admin/` keeps the default IsAdminUser permission.
"""

from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.permissions import AllowAny
from rest_framework.routers import DefaultRouter

from apps.accounts.views import (
    CsrfView,
    LoginView,
    LogoutView,
    PasswordChangeView,
    SessionView,
)
from apps.contact.views import AdminContactViewSet, PublicContactView
from apps.content.views import (
    AdminAboutView,
    AdminSiteSettingsView,
    AdminSocialLinkViewSet,
    PublicRevisionView,
    PublicSiteView,
)
from apps.experience.views import AdminExperienceViewSet, PublicExperienceViewSet
from apps.media.views import AdminMediaViewSet
from apps.projects.views import (
    AdminProjectViewSet,
    AdminTechnologyViewSet,
    PublicProjectViewSet,
)
from apps.research.views import AdminNoteViewSet, PublicNoteViewSet
from apps.skills.views import (
    AdminSkillGroupViewSet,
    AdminSkillViewSet,
    PublicSkillGroupViewSet,
)

public_router = DefaultRouter()
public_router.register("projects", PublicProjectViewSet, basename="public-project")
public_router.register("skills", PublicSkillGroupViewSet, basename="public-skill")
public_router.register(
    "experience",
    PublicExperienceViewSet,
    basename="public-experience",
)
public_router.register("notes", PublicNoteViewSet, basename="public-note")

admin_router = DefaultRouter()
admin_router.register("projects", AdminProjectViewSet, basename="admin-project")
admin_router.register(
    "technologies",
    AdminTechnologyViewSet,
    basename="admin-technology",
)
admin_router.register(
    "skill-groups",
    AdminSkillGroupViewSet,
    basename="admin-skill-group",
)
admin_router.register("skills", AdminSkillViewSet, basename="admin-skill")
admin_router.register(
    "experience",
    AdminExperienceViewSet,
    basename="admin-experience",
)
admin_router.register("notes", AdminNoteViewSet, basename="admin-note")
admin_router.register(
    "social-links",
    AdminSocialLinkViewSet,
    basename="admin-social-link",
)
admin_router.register("media", AdminMediaViewSet, basename="admin-media")
admin_router.register("contact", AdminContactViewSet, basename="admin-contact")

urlpatterns = [
    path("auth/csrf/", CsrfView.as_view(), name="api-csrf"),
    path("auth/login/", LoginView.as_view(), name="api-login"),
    path("auth/logout/", LogoutView.as_view(), name="api-logout"),
    path("auth/session/", SessionView.as_view(), name="api-session"),
    path("auth/password/", PasswordChangeView.as_view(), name="api-password"),
    path("site/", PublicSiteView.as_view(), name="api-site"),
    path("revision/", PublicRevisionView.as_view(), name="api-revision"),
    path("contact/", PublicContactView.as_view(), name="api-contact"),
    path("admin/about/", AdminAboutView.as_view(), name="api-admin-about"),
    path(
        "admin/site-settings/",
        AdminSiteSettingsView.as_view(),
        name="api-admin-site-settings",
    ),
    path(
        "schema/",
        SpectacularAPIView.as_view(permission_classes=[AllowAny]),
        name="api-schema",
    ),
    path(
        "docs/",
        SpectacularSwaggerView.as_view(
            url_name="api-schema",
            permission_classes=[AllowAny],
        ),
        name="api-docs",
    ),
    path("", include(public_router.urls)),
    path("admin/", include(admin_router.urls)),
]
