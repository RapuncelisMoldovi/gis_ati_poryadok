from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("apps.users.urls")),
    path("api/", include("apps.departments.urls")),
    path("api/", include("apps.assets.urls")),
    path("api/", include("apps.operations.urls")),
    path("api/", include("apps.audit.urls")),
]
