from apps.core.models import BaseModel
from django.db import models


class Department(BaseModel):
    """Подразделение (с иерархией)."""

    name = models.CharField(max_length=255, verbose_name="Название")
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="children",
        verbose_name="Родительское подразделение",
    )
    code = models.CharField(max_length=50, blank=True, verbose_name="Код")

    class Meta:
        verbose_name = "Подразделение"
        verbose_name_plural = "Подразделения"
        ordering = ["name"]

    def __str__(self):
        return self.name
