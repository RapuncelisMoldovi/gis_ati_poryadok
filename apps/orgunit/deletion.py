"""
Каскадное мягкое удаление подразделений и складов (связанные сущности с SoftDeleteModel).
"""

from __future__ import annotations

from django.db import transaction
from django.db.models import Q

from apps.asset.models import Asset, AssetPhoto, AssetProperties
from apps.operation.models import Operation, OperationItem, OperationTransfer
from apps.orgunit.models import OrgUnit
from apps.orgunit.system_root import system_root_queryset
from apps.rbac.models import UserRole
from apps.warehouse.models import Warehouse
from apps.person.models import ResponsibleAssignment


def _is_system_root_org(org: OrgUnit) -> bool:
    if getattr(org, "code", None) == "ROOT":
        return True
    return str(getattr(org, "path", "")) == "root"


def _soft_delete_asset(asset: Asset, user_id: int | None) -> None:
    for photo in AssetPhoto.objects.filter(asset=asset, is_deleted=False):
        photo.soft_delete(user_id)
    props = AssetProperties.objects.filter(asset=asset, is_deleted=False).first()
    if props:
        props.soft_delete(user_id)
    asset.soft_delete(user_id)


def _soft_delete_operations_for_org_ids(
    org_ids: set[int], warehouse_ids: set[int], user_id: int | None
) -> None:
    op_ids: set[int] = set()
    if org_ids:
        op_ids.update(
            OperationTransfer.objects.filter(
                Q(from_org_unit_id__in=org_ids) | Q(to_org_unit_id__in=org_ids)
            ).values_list("operation_id", flat=True)
        )
    asset_filter = Q()
    if org_ids:
        asset_filter |= Q(org_unit_id__in=org_ids)
    if warehouse_ids:
        asset_filter |= Q(warehouse_id__in=warehouse_ids)
    if asset_filter:
        asset_ids = Asset.objects.filter(asset_filter, is_deleted=False).values_list("pk", flat=True)
        op_ids.update(
            OperationItem.objects.filter(asset_id__in=asset_ids, is_deleted=False).values_list(
                "operation_id", flat=True
            )
        )
    if not op_ids:
        return
    for oid in op_ids:
        for item in OperationItem.objects.filter(operation_id=oid, is_deleted=False):
            item.soft_delete(user_id)
        ot = OperationTransfer.objects.filter(operation_id=oid, is_deleted=False).first()
        if ot:
            ot.soft_delete(user_id)
        op = Operation.objects.filter(pk=oid, is_deleted=False).first()
        if op:
            op.soft_delete(user_id)


def _soft_delete_user_roles(org_ids: set[int], user_id: int | None) -> None:
    if not org_ids:
        return
    for ur in UserRole.objects.filter(org_unit_id__in=org_ids, is_deleted=False):
        ur.soft_delete(user_id)


def _soft_delete_assignments(
    org_ids: set[int], warehouse_ids: set[int], user_id: int | None
) -> None:
    q = Q()
    if org_ids:
        q |= Q(org_unit_id__in=org_ids)
    if warehouse_ids:
        q |= Q(warehouse_id__in=warehouse_ids)
    if not q:
        return
    for ra in ResponsibleAssignment.objects.filter(q, is_deleted=False):
        ra.soft_delete(user_id)


def _soft_delete_assets_for(
    org_ids: set[int], warehouse_ids: set[int], user_id: int | None
) -> None:
    q = Q()
    if org_ids:
        q |= Q(org_unit_id__in=org_ids)
    if warehouse_ids:
        q |= Q(warehouse_id__in=warehouse_ids)
    if not q:
        return
    for asset in Asset.objects.filter(q, is_deleted=False):
        _soft_delete_asset(asset, user_id)


def _soft_delete_warehouses(warehouse_ids: set[int], user_id: int | None) -> None:
    for w in Warehouse.objects.filter(pk__in=warehouse_ids, is_deleted=False):
        w.soft_delete(user_id)


def _soft_delete_org_units(org_ids: set[int], user_id: int | None) -> None:
    for ou in OrgUnit.objects.filter(pk__in=org_ids, is_deleted=False):
        ou.soft_delete(user_id)


@transaction.atomic
def soft_delete_warehouse(warehouse_id: int, user_id: int | None = None) -> None:
    w = Warehouse.objects.filter(pk=warehouse_id, is_deleted=False).select_related("org_unit").first()
    if not w:
        raise Warehouse.DoesNotExist
    wh_ids = {w.id}
    org_ids: set[int] = set()
    _soft_delete_operations_for_org_ids(org_ids, wh_ids, user_id)
    _soft_delete_user_roles(org_ids, user_id)
    _soft_delete_assets_for(org_ids, wh_ids, user_id)
    _soft_delete_assignments(org_ids, wh_ids, user_id)
    _soft_delete_warehouses(wh_ids, user_id)


@transaction.atomic
def soft_delete_org_unit_subtree(org_unit_id: int, user_id: int | None = None) -> None:
    org = OrgUnit.objects.filter(pk=org_unit_id, is_deleted=False).first()
    if not org:
        raise OrgUnit.DoesNotExist
    if _is_system_root_org(org):
        raise ValueError("Системную запись корня удалять нельзя.")
    root_ids = set(system_root_queryset().values_list("pk", flat=True))
    if org.pk in root_ids:
        raise ValueError("Системную запись корня удалять нельзя.")

    subtree_qs = org.descendants().filter(is_deleted=False)
    org_ids = set(subtree_qs.values_list("pk", flat=True))
    warehouse_ids = set(
        Warehouse.objects.filter(org_unit_id__in=org_ids, is_deleted=False).values_list("pk", flat=True)
    )

    _soft_delete_operations_for_org_ids(org_ids, warehouse_ids, user_id)
    _soft_delete_user_roles(org_ids, user_id)
    _soft_delete_assets_for(org_ids, warehouse_ids, user_id)
    _soft_delete_assignments(org_ids, warehouse_ids, user_id)
    _soft_delete_warehouses(warehouse_ids, user_id)
    _soft_delete_org_units(org_ids, user_id)
