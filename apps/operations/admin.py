from django.contrib import admin
from .models import Operation


@admin.register(Operation)
class OperationAdmin(admin.ModelAdmin):
    list_display = ("operation_type", "asset", "department", "performed_at", "performed_by")
    list_filter = ("operation_type",)
    search_fields = ("comment",)
    raw_id_fields = ("asset", "department", "performed_by")
    date_hierarchy = "performed_at"
