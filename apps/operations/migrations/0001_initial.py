from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = [
        ("assets", "0001_initial"),
        ("departments", "0001_initial"),
        ("users", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Operation",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "operation_type",
                    models.CharField(
                        choices=[
                            ("transfer", "TRANSFER"),
                            ("repair", "REPAIR"),
                            ("write_off", "WRITE_OFF"),
                            ("inventory", "INVENTORY"),
                            ("other", "OTHER"),
                        ],
                        db_index=True,
                        max_length=20,
                        verbose_name="Тип операции",
                    ),
                ),
                ("performed_at", models.DateTimeField(verbose_name="Дата и время")),
                ("comment", models.TextField(blank=True, verbose_name="Комментарий")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "asset",
                    models.ForeignKey(
                        on_delete=models.PROTECT,
                        related_name="operations",
                        to="assets.asset",
                        verbose_name="Имущество",
                    ),
                ),
                (
                    "department",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=models.PROTECT,
                        related_name="operations",
                        to="departments.department",
                        verbose_name="Подразделение",
                    ),
                ),
                (
                    "performed_by",
                    models.ForeignKey(
                        on_delete=models.PROTECT,
                        related_name="performed_operations",
                        to="users.user",
                        verbose_name="Исполнитель",
                    ),
                ),
            ],
            options={
                "verbose_name": "Операция",
                "verbose_name_plural": "Операции",
                "ordering": ["-performed_at"],
            },
        ),
    ]
