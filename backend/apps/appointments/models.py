from django.db import models
from django.conf import settings


class Appointment(models.Model):
    STATUS_CHOICES = [
        ('pending',    'Pending'),
        ('confirmed',  'Confirmed'),
        ('in_progress','In Progress'),
        ('completed',  'Completed'),
        ('cancelled',  'Cancelled'),
        ('no_show',    'No Show'),
    ]

    TYPE_CHOICES = [
        ('in_person',  'In Person'),
        ('teleconsult','Teleconsult'),
    ]

    patient          = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='appointments')
    doctor           = models.ForeignKey('doctors.DoctorProfile', on_delete=models.CASCADE, related_name='appointments')
    appointment_date = models.DateField()
    appointment_time = models.TimeField()
    appointment_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='in_person')
    status           = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    room             = models.CharField(max_length=20, blank=True)
    symptoms         = models.TextField(blank=True, help_text='Patient-reported symptoms')
    notes            = models.TextField(blank=True, help_text='Doctor notes after consultation')
    diagnosis        = models.TextField(blank=True)
    prescription     = models.TextField(blank=True)
    follow_up_date   = models.DateField(null=True, blank=True)
    reminder_sent    = models.BooleanField(default=False)
    payment_status   = models.CharField(max_length=20, default='unpaid',
                                        choices=[('unpaid','Unpaid'),('paid','Paid'),('refunded','Refunded')])
    amount_paid      = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'appointments'
        ordering = ['-appointment_date', '-appointment_time']

    def __str__(self):
        return f'APT-{self.pk:05d} | {self.patient.get_full_name()} → Dr. {self.doctor.user.get_full_name()}'

    @property
    def appointment_id(self):
        return f'APT-{self.pk:05d}'
