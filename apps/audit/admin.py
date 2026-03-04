from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("action", "content_type", "object_id", "user", "created_at")
    list_filter = ("action", "content_type")
    search_fields = ("object_id",)
    date_hierarchy = "created_at"
    readonly_fields = ("user", "action", "content_type", "object_id", "changes", "created_at")
