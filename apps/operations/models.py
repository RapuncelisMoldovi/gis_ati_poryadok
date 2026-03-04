import enum

from django.db import models


class OperationType(enum.Enum):
    """Тип операции с имуществом."""

    TRANSFER = "transfer"       # Передача
    REPAIR = "repair"          # Ремонт
    WRITE_OFF = "write_off"    # Списание
    INVENTORY = "inventory"     # Инвентаризация
    OTHER = "other"            # Прочее

    @classmethod
    def choices(cls):
        return [(item.value, item.name) for item in cls]


class Operation(models.Model):
    """Операция с имуществом (передача, ремонт, списание и т.д.)."""

    operation_type = models.CharField(
        max_length=20,
        choices=OperationType.choices(),
        db_index=True,
        verbose_name="Тип операции",
    )
    asset = models.ForeignKey(
        "assets.Asset",
        on_delete=models.PROTECT,
        related_name="operations",
        verbose_name="Имущество",
    )
    department = models.ForeignKey(
        "departments.Department",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="operations",
        verbose_name="Подразделение",
    )
    performed_at = models.DateTimeField(verbose_name="Дата и время")
    performed_by = models.ForeignKey(
        "users.User",
        on_delete=models.PROTECT,
        related_name="performed_operations",
        verbose_name="Исполнитель",
    )
    comment = models.TextField(blank=True, verbose_name="Комментарий")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Операция"
        verbose_name_plural = "Операции"
        ordering = ["-performed_at"]

    def __str__(self):
        return f"{self.get_operation_type_display()} — {self.asset} ({self.performed_at})"
