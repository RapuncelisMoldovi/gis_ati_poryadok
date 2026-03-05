import enum

from apps.core.models import BaseModel
from django.db import models


class AssetStatus(enum.Enum):
    """Статус имущества."""

    IN_USE = "in_use"           # В эксплуатации
    IN_REPAIR = "in_repair"     # В ремонте
    EXPIRING = "expiring"       # Истекающий ресурс
    WRITTEN_OFF = "written_off" # Списано

    @classmethod
    def choices(cls):
        return [(item.value, item.name) for item in cls]


# Категории имущества в авиации (римские цифры I–V)
ASSET_CATEGORY_CHOICES = [
    ("I", "Новое и исправное имущество, которое не было в эксплуатации"),
    ("II", "Исправное имущество, которое находится или было в эксплуатации"),
    ("III", "Неисправное имущество, подлежит ремонту силами эксплуатирующего подразделения"),
    ("IV", "Неисправное имущество, подлежит ремонту в ремонтных организациях"),
    ("V", "Неисправное и неремонтопригодное имущество, подлежит списанию"),
]


class Asset(BaseModel):
    """Авиационно-техническое имущество."""

    name = models.CharField(max_length=255, verbose_name="Наименование")
    inventory_number = models.CharField(
        max_length=100,
        unique=True,
        db_index=True,
        verbose_name="Инвентарный номер",
    )
    department = models.ForeignKey(
        "departments.Department",
        on_delete=models.PROTECT,
        related_name="assets",
        verbose_name="Подразделение",
    )
    status = models.CharField(
        max_length=20,
        choices=AssetStatus.choices(),
        default=AssetStatus.IN_USE.value,
        db_index=True,
        verbose_name="Статус",
    )
    category = models.CharField(
        max_length=5,
        choices=ASSET_CATEGORY_CHOICES,
        default="I",
        db_index=True,
        verbose_name="Категория",
    )
    resource_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        verbose_name="Остаток ресурса, %",
    )
    description = models.TextField(blank=True, verbose_name="Описание")

    class Meta:
        verbose_name = "Имущество"
        verbose_name_plural = "Имущество"
        ordering = ["inventory_number"]

    def __str__(self):
        return f"{self.inventory_number} — {self.name}"
