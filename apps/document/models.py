from django.db import models
from apps.core.models import SoftDeleteModel

class Document(SoftDeleteModel):
    BASIS_CHOICES = [
        ('ORDER', 'Распоряжение'),
        ('REQUEST', 'Заявка'),
    ]

    title = models.TextField()
    number = models.CharField(max_length=100)
    registration_date = models.DateField()

    basis_type = models.CharField(max_length=30, choices=BASIS_CHOICES)
    basis_description = models.TextField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'documents'


class DocumentFile(SoftDeleteModel):
    document = models.ForeignKey(Document, on_delete=models.CASCADE)
    file_url = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'document_files'