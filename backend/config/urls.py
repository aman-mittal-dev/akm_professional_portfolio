"""Root URL configuration.

The React admin lives at `/admin` on the Vite dev server. Django's own
admin is mounted at `/django-admin/` so the two paths do not collide
when a reverse proxy later serves both from one host.
"""

from django.contrib import admin
from django.urls import path

from config.health import health
from config.home import home

from apps.accounts.views import CsrfView, LoginView, LogoutView, PasswordChangeView

admin.site.site_header = "Portfolio administration"
admin.site.site_title = "Portfolio admin"
admin.site.index_title = "Records"

urlpatterns = [
    path("api/v1/health/", health, name="api-health"),
    path("django-admin/", admin.site.urls),
    path("", home, name="home"),
    path("api/v1/csrf/", CsrfView.as_view(), name="csrf"),
    path("api/v1/login/", LoginView.as_view(), name="login"),
    path("api/v1/logout/", LogoutView.as_view(), name="logout"),
    path("api/v1/password-change/",PasswordChangeView.as_view(),name="password-change",),
    
]
