"""
Импорт номенклатуры из CSV (UTF-8, разделитель `;`, поля в кавычках по стандарту RFC 4180).
Колонки: nomenclature_number;name;unit;…;group_id (колонка подгруппы в файле игнорируется)

Перед импортом загрузите группы: `python manage.py load_nomenclature_groups`.
Файл по умолчанию: apps/nomenclature/data/spr_ati_utf-8.csv
"""

import csv
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from apps.nomenclature.models import Nomenclature, NomenclatureGroup


def _truncate(value, max_len):
    if value is None:
        return None
    s = str(value).strip()
    if not s:
        return None
    if len(s) <= max_len:
        return s
    return s[:max_len]


class Command(BaseCommand):
    help = (
        "Импорт номенклатуры из spr_ati (колонки: "
        "nomenclature_number;name;unit;…;group_id)"
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--file",
            type=str,
            default=None,
            help=(
                "Путь к CSV (UTF-8). "
                "По умолчанию apps/nomenclature/data/spr_ati_utf-8.csv"
            ),
        )
        parser.add_argument(
            "--batch-size",
            type=int,
            default=2000,
            help="Размер пакета для bulk_create (по умолчанию 2000)",
        )
        parser.add_argument(
            "--replace",
            action="store_true",
            help="Перед импортом удалить все строки из таблицы nomenclature",
        )

    def handle(self, *args, **options):
        default_path = (
            Path(__file__).resolve().parent.parent.parent / "data" / "spr_ati_utf-8.csv"
        )
        path = Path(options["file"]) if options["file"] else default_path
        if not path.is_file():
            self.stderr.write(self.style.ERROR(f"Файл не найден: {path}"))
            return

        batch_size = max(100, options["batch_size"])
        group_map = {g.code: g for g in NomenclatureGroup.objects.all()}

        if options["replace"]:
            n = Nomenclature.objects.count()
            self.stdout.write(f"Удаление {n} записей из nomenclature...")
            Nomenclature.objects.all().delete()

        created = 0
        skipped_bad = 0
        missing_group = 0
        buffer = []

        def flush():
            nonlocal created, buffer
            if not buffer:
                return
            with transaction.atomic():
                Nomenclature.objects.bulk_create(buffer, batch_size=batch_size)
            created += len(buffer)
            buffer = []

        with path.open(encoding="utf-8-sig", newline="") as f:
            reader = csv.reader(f, delimiter=";")
            try:
                header = next(reader)
            except StopIteration:
                self.stderr.write(self.style.ERROR("Пустой файл"))
                return

            expected = (
                "nomenclature_number",
                "name",
                "unit",
                "subgroup_code",
                "group_id",
            )  # subgroup_code в файле может быть, в БД не сохраняем
            if len(header) >= 5:
                got = tuple(h.strip().lower() for h in header[:5])
                if got != tuple(x.lower() for x in expected):
                    self.stdout.write(
                        self.style.WARNING(f"Неожиданный заголовок (первые 5 колонок): {got}")
                    )

            for row in reader:
                if not row or all(not (c or "").strip() for c in row):
                    continue
                if len(row) < 5:
                    skipped_bad += 1
                    continue

                num, name, unit, _subcode_ignored, gid = row[0], row[1], row[2], row[3], row[4]
                name = (name or "").strip()
                if not name:
                    skipped_bad += 1
                    continue

                gid_key = str(gid).strip()
                group = group_map.get(gid_key)
                if group is None:
                    missing_group += 1

                num = _truncate(num, 20)
                unit = _truncate(unit, 10) or "-"

                buffer.append(
                    Nomenclature(
                        nomenclature_number=num,
                        name=name,
                        unit=unit,
                        group=group,
                    )
                )

                if len(buffer) >= batch_size:
                    flush()
                    if created and created % 50000 == 0:
                        self.stdout.write(f"  Загружено {created}...")

            flush()

        self.stdout.write(
            self.style.SUCCESS(
                f"Готово: создано {created}, пропущено (неверная строка): {skipped_bad}, "
                f"group_id не в справочнике (group=null): {missing_group}"
            )
        )
