from rest_framework import serializers

from apps.nomenclature.models import Nomenclature, NomenclatureGroup


class NomenclatureGroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = NomenclatureGroup
        fields = ("code", "name")


class NomenclatureListSerializer(serializers.ModelSerializer):
    """Список номенклатуры для таблицы (quantity_in_system — заглушка до связи с имуществом)."""

    group_code = serializers.CharField(source="group.code", read_only=True, allow_null=True)
    group_name = serializers.CharField(source="group.name", read_only=True, allow_null=True)
    quantity_in_system = serializers.SerializerMethodField()

    class Meta:
        model = Nomenclature
        fields = (
            "id",
            "nomenclature_number",
            "name",
            "unit",
            "quantity_in_system",
            "group_code",
            "group_name",
        )

    def get_quantity_in_system(self, obj):
        return 0
