"""Root URL configuration.

The React admin lives at `/admin` on the Vite dev server. Django's own
admin is mounted at `/django-admin/` so the two paths do not collide
when a reverse proxy later serves both from one host.
"""

from django.contrib import admin
from django.urls import include, path

from config.health import health
from config.home import home

admin.site.site_header = "Portfolio administration"
admin.site.site_title = "Portfolio admin"
admin.site.index_title = "Records"

urlpatterns = [
    path("api/v1/health/", health, name="api-health"),
    path("api/v1/", include("config.api_urls")),
    path("django-admin/", admin.site.urls),
    path("", home, name="home"),
]
