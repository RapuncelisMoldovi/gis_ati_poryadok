from django.contrib import admin
from .models import Asset


@admin.register(Asset)
class AssetAdmin(admin.ModelAdmin):
    list_display = ("inventory_number", "name", "department", "category", "status", "resource_percent", "is_deleted")
    list_filter = ("category", "status", "is_deleted")
    search_fields = ("name", "inventory_number")
    raw_id_fields = ("department",)
