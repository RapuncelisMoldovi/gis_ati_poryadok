"""Системная корневая организация (bootstrap rbac): не показывается в UI каталога."""

from django.db.models import Q

from apps.orgunit.models import OrgUnit


def system_root_filter() -> Q:
    """Запись из миграции rbac: path='root', code='ROOT'."""
    return Q(code="ROOT") | Q(path="root")


def system_root_queryset():
    return OrgUnit.objects.filter(is_deleted=False).filter(system_root_filter())
