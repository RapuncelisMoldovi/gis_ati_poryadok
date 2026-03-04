from django.contrib import admin
from .models import Department


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "parent", "is_deleted")
    list_filter = ("is_deleted",)
    search_fields = ("name", "code")
    raw_id_fields = ("parent",)
