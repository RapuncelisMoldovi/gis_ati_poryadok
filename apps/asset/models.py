from django.db import models    
from apps.core.models import SoftDeleteModel
from apps.nomenclature.models import Nomenclature
from apps.orgunit.models import OrgUnit
from apps.warehouse.models import Warehouse
from apps.person.models import Person

class Asset(SoftDeleteModel):
    name = models.TextField()

    nomenclature = models.ForeignKey(Nomenclature, null=True, on_delete=models.PROTECT)
    nomenclature_number = models.CharField(max_length=20, null=True, blank=True)

    serial_number = models.CharField(max_length=100, null=True, blank=True)
    production_date = models.DateField(null=True)

    unit = models.CharField(max_length=10)

    category = models.IntegerField(null=True)
    quantity = models.IntegerField(default=1)

    org_unit = models.ForeignKey(OrgUnit, null=True, on_delete=models.PROTECT)
    warehouse = models.ForeignKey(Warehouse, null=True, on_delete=models.PROTECT)
    responsible_person = models.ForeignKey(Person, null=True, on_delete=models.PROTECT)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'assets'


class AssetProperties(SoftDeleteModel):
    asset = models.OneToOneField(Asset, on_delete=models.CASCADE)

    service_life = models.IntegerField(null=True)

    gold = models.DecimalField(max_digits=10, decimal_places=3, null=True)
    silver = models.DecimalField(max_digits=10, decimal_places=3, null=True)
    platinum = models.DecimalField(max_digits=10, decimal_places=3, null=True)
    mpg = models.DecimalField(max_digits=10, decimal_places=3, null=True)

    ferrous_metals = models.DecimalField(max_digits=10, decimal_places=3, null=True)
    non_ferrous_metals = models.DecimalField(max_digits=10, decimal_places=3, null=True)

    description = models.TextField(null=True)

    class Meta:
        db_table = 'asset_properties'


class AssetPhoto(SoftDeleteModel):
    asset = models.ForeignKey(Asset, on_delete=models.CASCADE)
    file_url = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'asset_photos'