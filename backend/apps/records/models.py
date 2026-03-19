"""Health Records app — models, serializers, views, urls"""
# ── models.py content (single file for brevity) ─────────────────────────────
from django.db import models
from django.conf import settings


class HealthRecord(models.Model):
    RECORD_TYPES = [
        ('blood_test',   'Blood Test'),
        ('ecg',          'ECG Report'),
        ('xray',         'X-Ray'),
        ('mri',          'MRI Scan'),
        ('prescription', 'Prescription'),
        ('referral',     'Referral Letter'),
        ('other',        'Other'),
    ]

    patient     = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='health_records')
    doctor      = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='issued_records')
    appointment = models.ForeignKey('appointments.Appointment', on_delete=models.SET_NULL, null=True, blank=True, related_name='records')
    record_type = models.CharField(max_length=30, choices=RECORD_TYPES)
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    file        = models.FileField(upload_to='health_records/%Y/%m/', blank=True, null=True)
    result      = models.TextField(blank=True, help_text='Summary of results/findings')
    status      = models.CharField(max_length=20, default='normal',
                                   choices=[('normal','Normal'),('abnormal','Abnormal'),('active','Active'),('reviewed','Reviewed')])
    is_confidential = models.BooleanField(default=False)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'health_records'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.get_record_type_display()} — {self.patient.get_full_name()}'

    @property
    def record_id(self):
        return f'REC-{self.pk:05d}'

    @property
    def file_size(self):
        if self.file:
            try:
                return f'{self.file.size / (1024*1024):.1f} MB'
            except Exception:
                return 'N/A'
        return None
