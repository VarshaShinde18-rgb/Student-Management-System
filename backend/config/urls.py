from django.contrib import admin
from django.urls import include, path
from accounts.views import DatabaseHealthView, HealthView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/health/", HealthView.as_view(), name="health"),
    path("api/health/database/", DatabaseHealthView.as_view(), name="database-health"),
]
