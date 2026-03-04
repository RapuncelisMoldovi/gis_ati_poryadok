from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from django.db import models


class AuditLog(models.Model):
    """Запись журнала аудита (изменения сущностей)."""

    user = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        related_name="audit_logs",
        verbose_name="Пользователь",
    )
    action = models.CharField(
        max_length=20,
        db_index=True,
        verbose_name="Действие",
    )  # create, update, delete
    content_type = models.ForeignKey(
        ContentType,
        on_delete=models.CASCADE,
        verbose_name="Тип объекта",
    )
    object_id = models.PositiveIntegerField(verbose_name="ID объекта")
    content_object = GenericForeignKey("content_type", "object_id")
    changes = models.JSONField(
        default=dict,
        blank=True,
        verbose_name="Изменения (старое/новое)",
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = "Запись аудита"
        verbose_name_plural = "Журнал аудита"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} {self.content_type} #{self.object_id} at {self.created_at}"
