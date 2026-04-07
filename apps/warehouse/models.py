from apps.core.models import SoftDeleteModel
from apps.orgunit.models import OrgUnit
from django.db import models

class Warehouse(SoftDeleteModel):
    TYPE_CHOICES = [
        ('CENTRAL', 'Центральный'),
        ('BRANCH', 'Окружной'),
        ('LOCAL', 'Местный'),
    ]

    name = models.TextField()
    code_name = models.CharField(max_length=255, null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    org_unit = models.ForeignKey(OrgUnit, on_delete=models.PROTECT)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'warehouses'


class WarehouseProperties(models.Model):
    """Свойства склада (контактные и описательные данные)."""

    warehouse = models.OneToOneField(
        Warehouse,
        on_delete=models.CASCADE,
        related_name='properties',
    )
    leader = models.TextField(blank=True, null=True)
    adress = models.TextField(blank=True, null=True)
    phone_number = models.CharField(max_length=64, blank=True, null=True)
    description = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'warehouse_properties'