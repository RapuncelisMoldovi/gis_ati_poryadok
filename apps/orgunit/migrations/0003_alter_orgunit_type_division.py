# Generated manually for DIVISION (Соединение)

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('orgunit', '0002_orgunit_city'),
    ]

    operations = [
        migrations.AlterField(
            model_name='orgunit',
            name='type',
            field=models.CharField(
                choices=[
                    ('HEAD', 'Главное командование'),
                    ('BRANCH', 'Объединение'),
                    ('DIVISION', 'Соединение'),
                    ('SERVICE', 'Воинская часть'),
                    ('UNIT', 'Подразделение'),
                ],
                max_length=20,
            ),
        ),
    ]
