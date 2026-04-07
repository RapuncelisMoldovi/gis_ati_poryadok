from django.db import models
from apps.core.models import SoftDeleteModel
from apps.orgunit.models import OrgUnit
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.contrib.auth.models import BaseUserManager

class UserManager(BaseUserManager):
    def create_user(self, username, password=None, **extra_fields):
        if not username:
            raise ValueError("Username required")

        user = self.model(username=username, **extra_fields)
        user.set_password(password)
        user.save()
        return user

    def create_superuser(self, username, password=None, **extra_fields):
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(username, password, **extra_fields)



class User(AbstractBaseUser, PermissionsMixin, SoftDeleteModel):
    username = models.CharField(max_length=100, unique=True)
    password = models.TextField()

   
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = []

    def __str__(self):
        return self.username

    class Meta:
        db_table = 'users'


class Role(SoftDeleteModel):
    code = models.CharField(max_length=50, unique=True)
    name = models.TextField()

    class Meta:
        db_table = 'roles'


class Permission(SoftDeleteModel):
    code = models.CharField(max_length=100, unique=True)
    name = models.TextField()

    class Meta:
        db_table = 'permissions'


class RolePermission(SoftDeleteModel):
    role = models.ForeignKey(Role, on_delete=models.CASCADE)
    permission = models.ForeignKey(Permission, on_delete=models.CASCADE)

    class Meta:
        db_table = 'role_permissions'


class UserRole(SoftDeleteModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    role = models.ForeignKey(Role, on_delete=models.CASCADE)

    org_unit = models.ForeignKey(OrgUnit, related_name='+', on_delete=models.CASCADE)

    class Meta:
        db_table = 'user_roles'