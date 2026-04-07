"""
Загрузка справочника групп номенклатуры из CSV (разделитель ;).
Файл по умолчанию: apps/nomenclature/data/group_nom.txt
"""

from pathlib import Path

from django.core.management.base import BaseCommand

from apps.nomenclature.models import NomenclatureGroup


class Command(BaseCommand):
    help = "Импорт групп номенклатуры из group_nom.txt (колонки group_nom;name)"

    def add_arguments(self, parser):
        parser.add_argument(
            "--file",
            type=str,
            default=None,
            help="Путь к файлу (по умолчанию apps/nomenclature/data/group_nom.txt)",
        )

    def handle(self, *args, **options):
        default_path = (
            Path(__file__).resolve().parent.parent.parent / "data" / "group_nom.txt"
        )
        path = Path(options["file"]) if options["file"] else default_path
        if not path.is_file():
            self.stderr.write(self.style.ERROR(f"Файл не найден: {path}"))
            return

        text = path.read_text(encoding="utf-8-sig")
        created = 0
        updated = 0
        skipped = 0

        for i, raw in enumerate(text.splitlines(), start=1):
            line = raw.strip()
            if not line:
                continue
            if ";" not in line:
                skipped += 1
                continue
            code_str, name = line.split(";", 1)
            code_str = code_str.strip()
            name = name.strip()
            if not code_str or not name:
                skipped += 1
                continue
            # заголовок
            if code_str.lower() in ("group_nom", "код") and i == 1:
                continue
            # модель: CharField max_length=3
            if len(code_str) > 3:
                self.stderr.write(
                    self.style.WARNING(f"Строка {i}: код «{code_str}» длиннее 3 символов, пропуск")
                )
                skipped += 1
                continue

            obj, was_created = NomenclatureGroup.objects.update_or_create(
                code=code_str,
                defaults={"name": name, "is_deleted": False},
            )
            if was_created:
                created += 1
            else:
                updated += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Готово: создано {created}, обновлено {updated}, пропущено {skipped}"
            )
        )
