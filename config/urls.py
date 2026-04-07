from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.nomenclature.views import NomenclatureGroupListView, NomenclatureListView
from apps.orgunit.views import (
    OrganizationsCatalogView,
    OrgUnitCreateAPIView,
    OrgUnitDetailAPIView,
    WarehouseCreateAPIView,
    WarehouseDetailAPIView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path(
        "api/nomenclature-groups/",
        NomenclatureGroupListView.as_view(),
        name="nomenclature-groups-list",
    ),
    path(
        "api/nomenclature/",
        NomenclatureListView.as_view(),
        name="nomenclature-list",
    ),
    path(
        "api/organizations/catalog/",
        OrganizationsCatalogView.as_view(),
        name="organizations-catalog",
    ),
    path(
        "api/organizations/org-units/",
        OrgUnitCreateAPIView.as_view(),
        name="org-units-create",
    ),
    path(
        "api/organizations/warehouses/",
        WarehouseCreateAPIView.as_view(),
        name="warehouses-create",
    ),
    path(
        "api/organizations/org-units/<int:pk>/",
        OrgUnitDetailAPIView.as_view(),
        name="org-units-detail",
    ),
    path(
        "api/organizations/warehouses/<int:pk>/",
        WarehouseDetailAPIView.as_view(),
        name="warehouses-detail",
    ),
]
