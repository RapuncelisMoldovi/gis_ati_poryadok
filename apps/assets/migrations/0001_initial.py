from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = [
        ("departments", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Asset",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("is_deleted", models.BooleanField(db_index=True, default=False)),
                ("name", models.CharField(max_length=255, verbose_name="Наименование")),
                ("inventory_number", models.CharField(db_index=True, max_length=100, unique=True, verbose_name="Инвентарный номер")),
                (
                    "status",
                    models.CharField(
                        choices=[("in_use", "IN_USE"), ("in_repair", "IN_REPAIR"), ("expiring", "EXPIRING"), ("written_off", "WRITTEN_OFF")],
                        db_index=True,
                        default="in_use",
                        max_length=20,
                        verbose_name="Статус",
                    ),
                ),
                ("resource_percent", models.DecimalField(blank=True, decimal_places=2, max_digits=5, null=True, verbose_name="Остаток ресурса, %")),
                ("description", models.TextField(blank=True, verbose_name="Описание")),
                (
                    "department",
                    models.ForeignKey(
                        on_delete=models.PROTECT,
                        related_name="assets",
                        to="departments.department",
                        verbose_name="Подразделение",
                    ),
                ),
            ],
            options={
                "verbose_name": "Имущество",
                "verbose_name_plural": "Имущество",
                "ordering": ["inventory_number"],
            },
        ),
    ]
