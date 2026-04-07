from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.orgunit.deletion import soft_delete_org_unit_subtree, soft_delete_warehouse
from apps.orgunit.models import OrgUnit
from apps.orgunit.serializers import (
    OrgUnitCatalogSerializer,
    OrgUnitCreateSerializer,
    OrgUnitUpdateSerializer,
)
from apps.orgunit.system_root import system_root_queryset
from apps.warehouse.models import Warehouse
from apps.warehouse.serializers import (
    WarehouseCatalogSerializer,
    WarehouseCreateSerializer,
    WarehouseUpdateSerializer,
)


def _is_system_root_org(org: OrgUnit) -> bool:
    if getattr(org, "code", None) == "ROOT":
        return True
    return str(getattr(org, "path", "")) == "root"


class OrganizationsCatalogView(APIView):
    """
    GET: плоские списки org_units и warehouses для дерева и карточек
    (данные из org_units, warehouses, org_unit_properties, warehouse_properties).
    """

    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get(self, request):
        root_qs = system_root_queryset()
        root_ids = list(root_qs.values_list("pk", flat=True))
        orgs = OrgUnit.objects.filter(is_deleted=False).order_by("path")
        if root_ids:
            orgs = orgs.exclude(pk__in=root_ids)
        warehouses = Warehouse.objects.filter(is_deleted=False).select_related("org_unit").order_by(
            "org_unit_id", "name"
        )

        lookup_data = []
        if root_ids and Warehouse.objects.filter(
            org_unit_id__in=root_ids, is_deleted=False
        ).exists():
            lookup_data = OrgUnitCatalogSerializer(root_qs, many=True).data

        return Response(
            {
                "org_units": OrgUnitCatalogSerializer(orgs, many=True).data,
                "warehouses": WarehouseCatalogSerializer(warehouses, many=True).data,
                "lookup_org_units": lookup_data,
                "system_root_org_unit_ids": root_ids,
            }
        )


class OrgUnitCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ser = OrgUnitCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        org = ser.create(ser.validated_data)
        out = OrgUnitCatalogSerializer(org)
        return Response(out.data, status=status.HTTP_201_CREATED)


class WarehouseCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ser = WarehouseCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        w = ser.create(ser.validated_data)
        out = WarehouseCatalogSerializer(w)
        return Response(out.data, status=status.HTTP_201_CREATED)


class OrgUnitDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk: int):
        org = get_object_or_404(OrgUnit, pk=pk, is_deleted=False)
        root_ids = set(system_root_queryset().values_list("pk", flat=True))
        if _is_system_root_org(org) or org.pk in root_ids:
            return Response(
                {"detail": "Системную запись корня нельзя изменять."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        ser = OrgUnitUpdateSerializer(instance=org, data=request.data)
        ser.is_valid(raise_exception=True)
        org = ser.save()
        return Response(OrgUnitCatalogSerializer(org).data)

    def delete(self, request, pk: int):
        uid = getattr(request.user, "pk", None)
        try:
            soft_delete_org_unit_subtree(pk, user_id=uid)
        except OrgUnit.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(status=status.HTTP_204_NO_CONTENT)


class WarehouseDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk: int):
        w = get_object_or_404(Warehouse, pk=pk, is_deleted=False)
        ser = WarehouseUpdateSerializer(instance=w, data=request.data)
        ser.is_valid(raise_exception=True)
        w = ser.save()
        return Response(WarehouseCatalogSerializer(w).data)

    def delete(self, request, pk: int):
        uid = getattr(request.user, "pk", None)
        try:
            soft_delete_warehouse(pk, user_id=uid)
        except Warehouse.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        return Response(status=status.HTTP_204_NO_CONTENT)
