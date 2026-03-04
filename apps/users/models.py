import enum

from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(enum.Enum):
    """Роли пользователей системы."""

    ADMIN = "admin"
    MANAGER = "manager"
    USER = "user"

    @classmethod
    def choices(cls):
        return [(item.value, item.name) for item in cls]


class User(AbstractUser):
    """Пользователь ГИС АТИ-ПОРЯДОК."""

    role = models.CharField(
        max_length=20,
        choices=Role.choices(),
        default=Role.USER.value,
    )
    department = models.ForeignKey(
        "departments.Department",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
    )

    class Meta:
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"
