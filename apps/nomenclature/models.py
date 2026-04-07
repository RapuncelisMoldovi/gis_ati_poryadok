from django.db import models
from apps.core.models import SoftDeleteModel

class NomenclatureGroup(SoftDeleteModel):
    code = models.CharField(max_length=3, primary_key=True)
    name = models.TextField()

    class Meta:
        db_table = 'nomenclature_groups'

class Nomenclature(SoftDeleteModel):
    nomenclature_number = models.CharField(max_length=20, null=True, blank=True)
    name = models.TextField()

    group = models.ForeignKey(NomenclatureGroup, null=True, on_delete=models.PROTECT)

    unit = models.CharField(max_length=10)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'nomenclature'