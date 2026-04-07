from django.contrib import admin

from .models import Nomenclature, NomenclatureGroup


@admin.register(NomenclatureGroup)
class NomenclatureGroupAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "is_deleted")
    search_fields = ("code", "name")


@admin.register(Nomenclature)
class NomenclatureAdmin(admin.ModelAdmin):
    list_display = ("nomenclature_number", "name", "group", "is_deleted")
    search_fields = ("nomenclature_number", "name")
