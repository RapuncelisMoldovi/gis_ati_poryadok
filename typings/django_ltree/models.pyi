"""Stubs for django-ltree (wheel ships without py.typed)."""

from django.db import models

class TreeModel(models.Model):
    class Meta:
        abstract: bool
