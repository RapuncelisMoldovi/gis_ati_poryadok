from django.db import models
from apps.core.models import SoftDeleteModel
from apps.orgunit.models import OrgUnit
from apps.warehouse.models import Warehouse

class Person(SoftDeleteModel):
    first_name = models.TextField(null=True, blank=True)
    second_name = models.TextField(null=True, blank=True)
    middle_name = models.TextField(null=True, blank=True)
    position = models.TextField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'persons'

class ResponsibleAssignment(SoftDeleteModel):
    person = models.ForeignKey(Person, on_delete=models.PROTECT)
    org_unit = models.ForeignKey(OrgUnit, null=True, blank=True, on_delete=models.PROTECT)
    warehouse = models.ForeignKey(Warehouse, null=True, blank=True, on_delete=models.PROTECT)

    start_date = models.DateField(null=True)
    end_date = models.DateField(null=True)

    class Meta:
        db_table = 'responsible_assignments'