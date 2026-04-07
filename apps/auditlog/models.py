from django.db import models
from apps.core.models import SoftDeleteModel

from django.db import models
from django.conf import settings


class AuditLog(SoftDeleteModel):
    ACTION_CHOICES = [
        ('CREATE', 'Создание'),
        ('UPDATE', 'Обновление'),
        ('DELETE', 'Удаление'),
        ('LOGIN', 'Вход'),
        ('LOGOUT', 'Выход'),
        ('APPROVE', 'Подтверждение'),
        ('TRANSFER', 'Передача'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        on_delete=models.SET_NULL
    )

    action = models.CharField(max_length=50, choices=ACTION_CHOICES)

    entity_type = models.CharField(max_length=50)
    entity_id = models.BigIntegerField(null=True)

    org_unit = models.ForeignKey(
        'core.OrgUnit',
        null=True,
        on_delete=models.SET_NULL
    )

    changes = models.JSONField(null=True, blank=True)
    metadata = models.JSONField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_logs'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['entity_type', 'entity_id']),
            models.Index(fields=['created_at']),
        ]
