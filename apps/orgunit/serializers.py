from django.db import transaction
from rest_framework import serializers

from apps.orgunit.models import OrgUnit, OrgUnitProperties
from apps.warehouse.models import Warehouse


def _is_system_root_org(org: OrgUnit) -> bool:
    if getattr(org, "code", None) == "ROOT":
        return True
    return str(getattr(org, "path", "")) == "root"


class OrgUnitPropertiesReadSerializer(serializers.Serializer):
    leader = serializers.CharField(allow_null=True, required=False)
    adress = serializers.CharField(allow_null=True, required=False)
    phone_number = serializers.CharField(allow_null=True, required=False)
    description = serializers.CharField(allow_null=True, required=False)


class OrgUnitCatalogSerializer(serializers.ModelSerializer):
    """Список организаций для дерева и карточки (вместе с org_unit_properties)."""

    parent_id = serializers.SerializerMethodField()
    warehouses_count = serializers.SerializerMethodField()
    leader = serializers.SerializerMethodField()
    description = serializers.SerializerMethodField()
    full_address = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    created_at = serializers.DateTimeField(format="%Y-%m-%d")
    status = serializers.SerializerMethodField()

    class Meta:
        model = OrgUnit
        fields = (
            "id",
            "name",
            "code_name",
            "type",
            "code",
            "city",
            "parent_id",
            "warehouses_count",
            "leader",
            "description",
            "full_address",
            "phone",
            "created_at",
            "status",
        )

    def get_parent_id(self, obj: OrgUnit):
        p = obj.parent()
        if p is None:
            return None
        # Не отдаём id системного корня — в UI дочерние узлы выглядят как верхнего уровня
        if _is_system_root_org(p):
            return None
        return p.id

    def get_warehouses_count(self, obj: OrgUnit) -> int:
        return Warehouse.objects.filter(org_unit_id=obj.id, is_deleted=False).count()

    def _props(self, obj: OrgUnit):
        try:
            return obj.properties
        except OrgUnitProperties.DoesNotExist:
            return None

    def get_leader(self, obj: OrgUnit) -> str:
        p = self._props(obj)
        return (p.leader or "") if p else ""

    def get_description(self, obj: OrgUnit) -> str:
        p = self._props(obj)
        return (p.description or "") if p else ""

    def get_full_address(self, obj: OrgUnit) -> str:
        p = self._props(obj)
        return (p.adress or "") if p else ""

    def get_phone(self, obj: OrgUnit) -> str:
        p = self._props(obj)
        return (p.phone_number or "") if p else ""

    def get_status(self, obj: OrgUnit) -> str:
        return "inactive" if obj.is_deleted else "active"


class OrgUnitCreateSerializer(serializers.Serializer):
    parent_id = serializers.IntegerField(allow_null=True, required=False)
    name = serializers.CharField()
    code_name = serializers.CharField(allow_blank=True, required=False)
    code = serializers.CharField(allow_blank=True, required=False, max_length=50)
    city = serializers.CharField(allow_blank=True, required=False)
    type = serializers.ChoiceField(choices=[c[0] for c in OrgUnit.TYPE_CHOICES])
    leader = serializers.CharField(allow_blank=True, required=False)
    adress = serializers.CharField(allow_blank=True, required=False)
    phone_number = serializers.CharField(allow_blank=True, required=False)
    description = serializers.CharField(allow_blank=True, required=False)

    def validate_code(self, value: str) -> str:
        value = (value or "").strip()
        if not value:
            return ""
        if OrgUnit.objects.filter(code=value, is_deleted=False).exists():
            raise serializers.ValidationError("Код уже занят.")
        return value

    def validate(self, attrs):
        pid = attrs.get("parent_id")
        if pid is not None and not OrgUnit.objects.filter(pk=pid, is_deleted=False).exists():
            raise serializers.ValidationError({"parent_id": "Родитель не найден."})
        return attrs

    def create(self, validated_data):
        import uuid

        def segment() -> str:
            return uuid.uuid4().hex[:12]

        parent_id = validated_data.pop("parent_id", None)
        props = {
            "leader": validated_data.pop("leader", "") or None,
            "adress": validated_data.pop("adress", "") or None,
            "phone_number": validated_data.pop("phone_number", "") or None,
            "description": validated_data.pop("description", "") or None,
        }
        code = (validated_data.pop("code", "") or "").strip() or None
        city = (validated_data.pop("city", "") or "").strip() or None
        code_name = (validated_data.pop("code_name", "") or "").strip() or None
        name = validated_data.pop("name")
        org_type = validated_data.pop("type")

        with transaction.atomic():
            if parent_id:
                parent = OrgUnit.objects.get(pk=parent_id, is_deleted=False)
                org = parent.add_child(
                    segment(),
                    name=name,
                    code=code,
                    code_name=code_name,
                    type=org_type,
                    city=city,
                    is_deleted=False,
                )
            else:
                org = OrgUnit.objects.create(
                    path=segment(),
                    name=name,
                    code=code,
                    code_name=code_name,
                    type=org_type,
                    city=city,
                    is_deleted=False,
                )
            OrgUnitProperties.objects.update_or_create(
                org_unit=org,
                defaults={
                    "leader": props["leader"],
                    "adress": props["adress"],
                    "phone_number": props["phone_number"],
                    "description": props["description"],
                },
            )
        return org


class OrgUnitUpdateSerializer(serializers.Serializer):
    """Обновление полей организации и org_unit_properties (без смены родителя в дереве ltree)."""

    name = serializers.CharField()
    code_name = serializers.CharField(allow_blank=True, required=False)
    code = serializers.CharField(allow_blank=True, required=False, max_length=50)
    city = serializers.CharField(allow_blank=True, required=False)
    type = serializers.ChoiceField(choices=[c[0] for c in OrgUnit.TYPE_CHOICES])
    leader = serializers.CharField(allow_blank=True, required=False)
    adress = serializers.CharField(allow_blank=True, required=False)
    phone_number = serializers.CharField(allow_blank=True, required=False)
    description = serializers.CharField(allow_blank=True, required=False)

    def validate_code(self, value: str) -> str:
        value = (value or "").strip()
        if not value:
            return ""
        org: OrgUnit = self.instance
        if OrgUnit.objects.filter(code=value, is_deleted=False).exclude(pk=org.pk).exists():
            raise serializers.ValidationError("Код уже занят.")
        return value

    def update(self, instance: OrgUnit, validated_data):
        props = {
            "leader": validated_data.pop("leader", "") or None,
            "adress": validated_data.pop("adress", "") or None,
            "phone_number": validated_data.pop("phone_number", "") or None,
            "description": validated_data.pop("description", "") or None,
        }
        code = (validated_data.pop("code", "") or "").strip() or None
        city = (validated_data.pop("city", "") or "").strip() or None
        code_name = (validated_data.pop("code_name", "") or "").strip() or None
        instance.name = validated_data.pop("name")
        instance.type = validated_data.pop("type")
        instance.code = code
        instance.code_name = code_name
        instance.city = city
        instance.save()
        OrgUnitProperties.objects.update_or_create(
            org_unit=instance,
            defaults={
                "leader": props["leader"],
                "adress": props["adress"],
                "phone_number": props["phone_number"],
                "description": props["description"],
            },
        )
        return instance
