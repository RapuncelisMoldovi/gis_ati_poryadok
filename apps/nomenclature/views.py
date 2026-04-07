from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from apps.nomenclature.models import Nomenclature, NomenclatureGroup
from apps.nomenclature.pagination import NomenclaturePageNumberPagination
from apps.nomenclature.serializers import NomenclatureGroupSerializer, NomenclatureListSerializer


class NomenclatureGroupListView(generics.ListAPIView):
    """Справочник номенклатурных групп (таблица nomenclature_groups)."""

    serializer_class = NomenclatureGroupSerializer
    pagination_class = None
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return NomenclatureGroup.objects.filter(is_deleted=False).order_by("code")


class NomenclatureListView(generics.ListAPIView):
    """Пагинированный список номенклатуры (таблица nomenclature)."""

    serializer_class = NomenclatureListSerializer
    pagination_class = NomenclaturePageNumberPagination
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = (
            Nomenclature.objects.filter(is_deleted=False)
            .select_related("group")
            .order_by("nomenclature_number", "id")
        )

        group = self.request.query_params.get("group", "").strip()
        if group:
            qs = qs.filter(group__code=group)

        search = self.request.query_params.get("search", "").strip()
        if search:
            qs = qs.filter(
                Q(name__icontains=search) | Q(nomenclature_number__icontains=search)
            )

        availability = self.request.query_params.get("availability", "all").strip()
        if availability == "has":
            qs = qs.none()
        return qs
