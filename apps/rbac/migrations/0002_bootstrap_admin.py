# Стартовые данные: роль Admin и пользователь admin / admin (только если пользователя ещё нет).

from django.contrib.auth.hashers import make_password
from django.db import migrations


def forwards(apps, schema_editor):
    OrgUnit = apps.get_model("orgunit", "OrgUnit")
    Role = apps.get_model("rbac", "Role")
    User = apps.get_model("rbac", "User")
    UserRole = apps.get_model("rbac", "UserRole")

    root, _ = OrgUnit.objects.get_or_create(
        path="root",
        defaults={
            "name": "Корневая организация",
            "type": "HEAD",
            "code": "ROOT",
            "is_deleted": False,
        },
    )

    role, _ = Role.objects.get_or_create(
        code="admin",
        defaults={
            "name": "Администратор",
            "is_deleted": False,
        },
    )

    if not User.objects.filter(username="admin").exists():
        user = User(
            username="admin",
            is_active=True,
            is_superuser=True,
            is_deleted=False,
        )
        user.password = make_password("admin")
        user.save()
    else:
        user = User.objects.get(username="admin")

    if not UserRole.objects.filter(
        user=user,
        role=role,
        org_unit=root,
        is_deleted=False,
    ).exists():
        UserRole.objects.create(
            user=user,
            role=role,
            org_unit=root,
            is_deleted=False,
        )


def backwards(apps, schema_editor):
    Role = apps.get_model("rbac", "Role")
    User = apps.get_model("rbac", "User")
    UserRole = apps.get_model("rbac", "UserRole")

    try:
        role = Role.objects.get(code="admin")
        user = User.objects.get(username="admin")
        UserRole.objects.filter(user=user, role=role).delete()
    except (Role.DoesNotExist, User.DoesNotExist):
        pass


class Migration(migrations.Migration):

    dependencies = [
        ("rbac", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
