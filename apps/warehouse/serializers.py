from django.db import transaction
from rest_framework import serializers

from apps.orgunit.models import OrgUnit
from apps.warehouse.models import Warehouse, WarehouseProperties

WH_FORM_TO_DB = {
    "WH_CENTRAL": "CENTRAL",
    "WH_BRANCH": "BRANCH",
    "WH_LOCAL": "LOCAL",
}

WH_DB_TO_RU = {
    "CENTRAL": "Основной",
    "BRANCH": "Окружной",
    "LOCAL": "Локальный",
}


class WarehouseCatalogSerializer(serializers.ModelSerializer):
    """Склад для дерева и карточки (warehouse + warehouse_properties + org_unit для типа)."""

    code = serializers.SerializerMethodField()
    leader = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    full_address = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(format="%Y-%m-%d")
    type = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    code_name = serializers.CharField(allow_null=True, required=False)

    class Meta:
        model = Warehouse
        fields = (
            "id",
            "name",
            "code_name",
            "code",
            "city",
            "type",
            "status",
            "org_unit_id",
            "leader",
            "created_at",
            "description",
            "full_address",
            "phone",
        )

    def get_code(self, obj: Warehouse) -> str:
        return f"WH-{obj.id}"

    def get_type(self, obj: Warehouse) -> str:
        if not obj.type:
            return "Основной"
        return WH_DB_TO_RU.get(obj.type, "Основной")

    def get_status(self, obj: Warehouse) -> str:
        return "Офлайн" if obj.is_deleted else "Онлайн"

    def _props(self, obj: Warehouse):
        try:
            return obj.properties
        except WarehouseProperties.DoesNotExist:
            return None

    def get_leader(self, obj: Warehouse) -> str:
        p = self._props(obj)
        return (p.leader or "") if p else ""

    def get_description(self, obj: Warehouse) -> str:
        p = self._props(obj)
        return (p.description or "") if p else ""

    def get_full_address(self, obj: Warehouse) -> str:
        p = self._props(obj)
        return (p.adress or "") if p else ""

    def get_phone(self, obj: Warehouse) -> str:
        p = self._props(obj)
        return (p.phone_number or "") if p else ""


class WarehouseCreateSerializer(serializers.Serializer):
    org_unit_id = serializers.IntegerField()
    name = serializers.CharField()
    code_name = serializers.CharField(allow_blank=True, required=False)
    city = serializers.CharField(allow_blank=True, required=False)
    warehouse_type = serializers.ChoiceField(choices=["WH_CENTRAL", "WH_BRANCH", "WH_LOCAL"])
    leader = serializers.CharField(allow_blank=True, required=False)
    adress = serializers.CharField(allow_blank=True, required=False)
    phone_number = serializers.CharField(allow_blank=True, required=False)
    description = serializers.CharField(allow_blank=True, required=False)

    def validate_org_unit_id(self, value: int) -> int:
        if not OrgUnit.objects.filter(pk=value, is_deleted=False).exists():
            raise serializers.ValidationError("Организация не найдена.")
        return value

    def create(self, validated_data):
        wt = WH_FORM_TO_DB[validated_data.pop("warehouse_type")]
        props = {
            "leader": validated_data.pop("leader", "") or None,
            "adress": validated_data.pop("adress", "") or None,
            "phone_number": validated_data.pop("phone_number", "") or None,
            "description": validated_data.pop("description", "") or None,
        }
        validated_data["type"] = wt
        validated_data["code_name"] = (validated_data.pop("code_name", "") or "").strip() or None
        validated_data["city"] = (validated_data.pop("city", "") or "").strip() or None
        validated_data["is_deleted"] = False

        with transaction.atomic():
            w = Warehouse.objects.create(**validated_data)
            WarehouseProperties.objects.update_or_create(
                warehouse=w,
                defaults={
                    "leader": props["leader"],
                    "adress": props["adress"],
                    "phone_number": props["phone_number"],
                    "description": props["description"],
                },
            )
        return w


class WarehouseUpdateSerializer(serializers.Serializer):
    org_unit_id = serializers.IntegerField()
    name = serializers.CharField()
    code_name = serializers.CharField(allow_blank=True, required=False)
    city = serializers.CharField(allow_blank=True, required=False)
    warehouse_type = serializers.ChoiceField(choices=["WH_CENTRAL", "WH_BRANCH", "WH_LOCAL"])
    leader = serializers.CharField(allow_blank=True, required=False)
    adress = serializers.CharField(allow_blank=True, required=False)
    phone_number = serializers.CharField(allow_blank=True, required=False)
    description = serializers.CharField(allow_blank=True, required=False)

    def validate_org_unit_id(self, value: int) -> int:
        if not OrgUnit.objects.filter(pk=value, is_deleted=False).exists():
            raise serializers.ValidationError("Организация не найдена.")
        return value

    def update(self, instance: Warehouse, validated_data):
        wt = WH_FORM_TO_DB[validated_data.pop("warehouse_type")]
        props = {
            "leader": validated_data.pop("leader", "") or None,
            "adress": validated_data.pop("adress", "") or None,
            "phone_number": validated_data.pop("phone_number", "") or None,
            "description": validated_data.pop("description", "") or None,
        }
        instance.org_unit_id = validated_data.pop("org_unit_id")
        instance.name = validated_data.pop("name")
        instance.code_name = (validated_data.pop("code_name", "") or "").strip() or None
        instance.city = (validated_data.pop("city", "") or "").strip() or None
        instance.type = wt
        instance.save()
        WarehouseProperties.objects.update_or_create(
            warehouse=instance,
            defaults={
                "leader": props["leader"],
                "adress": props["adress"],
                "phone_number": props["phone_number"],
                "description": props["description"],
            },
        )
        return instance
