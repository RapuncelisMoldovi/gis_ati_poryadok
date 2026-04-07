from django.db import models
from django_ltree.models import TreeModel  # pyright: ignore[reportMissingModuleSource]
from apps.core.models import SoftDeleteModel

class OrgUnit(TreeModel, SoftDeleteModel):
    TYPE_CHOICES = [
        ('HEAD', 'Главное командование'),
        ('BRANCH', 'Объединение'),
        ('DIVISION', 'Соединение'),
        ('SERVICE', 'Воинская часть'),
        ('UNIT', 'Подразделение'),
    ]

    name = models.TextField()
    city = models.CharField(max_length=100, null=True, blank=True)
    code = models.CharField(max_length=50, unique=True, null=True, blank=True)
    code_name = models.CharField(max_length=255, null=True, blank=True)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'org_units'


class OrgUnitProperties(models.Model):
    """Свойства организации (контактные и описательные данные)."""

    org_unit = models.OneToOneField(
        OrgUnit,
        on_delete=models.CASCADE,
        related_name='properties',
    )
    leader = models.TextField(blank=True, null=True)
    adress = models.TextField(blank=True, null=True)
    phone_number = models.CharField(max_length=64, blank=True, null=True)
    description = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'org_unit_properties'