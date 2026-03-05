from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("assets", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="asset",
            name="category",
            field=models.CharField(
                choices=[
                    ("I", "Новое и исправное имущество, которое не было в эксплуатации"),
                    ("II", "Исправное имущество, которое находится или было в эксплуатации"),
                    ("III", "Неисправное имущество, подлежит ремонту силами эксплуатирующего подразделения"),
                    ("IV", "Неисправное имущество, подлежит ремонту в ремонтных организациях"),
                    ("V", "Неисправное и неремонтопригодное имущество, подлежит списанию"),
                ],
                db_index=True,
                default="I",
                max_length=5,
                verbose_name="Категория",
            ),
            preserve_default=True,
        ),
    ]
