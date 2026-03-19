from django.db import models
from django.conf import settings


class Department(models.Model):
    name        = models.CharField(max_length=100, unique=True)
    slug        = models.SlugField(unique=True)
    icon        = models.CharField(max_length=10, default='🏥')
    description = models.TextField()
    color       = models.CharField(max_length=7, default='#1B5E3B')
    is_active   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'departments'
        ordering = ['name']

    def __str__(self):
        return self.name


class DoctorProfile(models.Model):
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('busy', 'In Consultation'),
        ('offline', 'Offline'),
        ('on_leave', 'On Leave'),
    ]

    user            = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='doctor_profile')
    department      = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, related_name='doctors')
    specialty       = models.CharField(max_length=100)
    qualification   = models.CharField(max_length=200)
    bio             = models.TextField()
    experience_years= models.PositiveIntegerField(default=0)
    consultation_fee= models.DecimalField(max_digits=10, decimal_places=2)
    status          = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    rating          = models.DecimalField(max_digits=3, decimal_places=1, default=0.0)
    total_reviews   = models.PositiveIntegerField(default=0)
    license_number  = models.CharField(max_length=50, unique=True)
    languages       = models.JSONField(default=list)         # ['English', 'Swahili']
    working_days    = models.JSONField(default=list)         # ['Mon','Tue','Wed']
    working_hours_start = models.TimeField(default='08:00')
    working_hours_end   = models.TimeField(default='17:00')
    slot_duration_mins  = models.PositiveIntegerField(default=30)
    is_verified     = models.BooleanField(default=False)
    created_at      = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'doctor_profiles'

    def __str__(self):
        return f'Dr. {self.user.get_full_name()} — {self.specialty}'


class DoctorReview(models.Model):
    doctor   = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='reviews')
    patient  = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    rating   = models.PositiveSmallIntegerField(choices=[(i,i) for i in range(1,6)])
    comment  = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'doctor_reviews'
        unique_together = ['doctor', 'patient']

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Recalculate doctor average rating
        from django.db.models import Avg
        stats = DoctorReview.objects.filter(doctor=self.doctor).aggregate(avg=Avg('rating'), count=models.Count('id'))
        DoctorProfile.objects.filter(pk=self.doctor.pk).update(
            rating=round(stats['avg'] or 0, 1),
            total_reviews=stats['count']
        )
