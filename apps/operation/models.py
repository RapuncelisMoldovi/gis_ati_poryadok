from django.db import models
from apps.core.models import SoftDeleteModel
from apps.document.models import Document
from apps.asset.models import Asset
from apps.orgunit.models import OrgUnit
from apps.person.models import Person


class Operation(SoftDeleteModel):
    TYPE_CHOICES = [
        ('TRANSFER', 'Передача'),
        ('INSTALL', 'Установка'),
        ('UNINSTALL', 'Снятие'),
        ('STATE_CHANGE', 'Изменение состояния'),
        ('WRITE_OFF', 'Списание'),
    ]

    operation_type = models.CharField(max_length=30, choices=TYPE_CHOICES)

    decision_level = models.CharField(max_length=20, null=True)
    status = models.CharField(max_length=20, default='DRAFT')

    decision_basis = models.TextField(null=True)
    comment = models.TextField(null=True)
    document = models.ForeignKey(Document, null=True, on_delete=models.PROTECT)
     
    created_by = models.BigIntegerField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'operations'


class OperationItem(SoftDeleteModel):
    operation = models.ForeignKey(Operation, on_delete=models.CASCADE)
    asset = models.ForeignKey(Asset, on_delete=models.PROTECT)

    quantity = models.IntegerField()

    class Meta:
        db_table = 'operation_items'


class OperationTransfer(SoftDeleteModel):
    operation = models.OneToOneField(Operation, on_delete=models.CASCADE, primary_key=True)

    from_org_unit = models.ForeignKey(OrgUnit, related_name='+', null=True, on_delete=models.PROTECT)
    to_org_unit = models.ForeignKey(OrgUnit, related_name='+', null=True, on_delete=models.PROTECT)

    from_person = models.ForeignKey(Person, related_name='+', null=True, on_delete=models.PROTECT)
    to_person = models.ForeignKey(Person, related_name='+', null=True, on_delete=models.PROTECT)

    class Meta:
        db_table = 'operation_transfer'