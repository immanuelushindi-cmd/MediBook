"""
MediBook Admin Configuration
Access at http://localhost:8000/admin/
Create superuser: python manage.py createsuperuser
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from apps.accounts.models import User
from apps.doctors.models import Department, DoctorProfile, DoctorReview
from apps.appointments.models import Appointment
from apps.records.models import HealthRecord


# ── Users ─────────────────────────────────────────────────────────────────────
@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display  = ['email', 'get_full_name', 'role', 'is_active', 'date_joined']
    list_filter   = ['role', 'is_active', 'is_verified']
    search_fields = ['email', 'first_name', 'last_name', 'patient_id']
    ordering      = ['-date_joined']
    fieldsets     = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('first_name', 'last_name', 'phone', 'date_of_birth', 'gender', 'address')}),
        ('Medical Info', {'fields': ('patient_id', 'blood_group', 'allergies', 'emergency_contact_name', 'emergency_contact_phone')}),
        ('Account', {'fields': ('role', 'is_active', 'is_staff', 'is_verified')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'first_name', 'last_name', 'role', 'password1', 'password2'),
        }),
    )


# ── Doctors ───────────────────────────────────────────────────────────────────
@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display  = ['name', 'slug', 'is_active']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display  = ['__str__', 'department', 'status', 'rating', 'consultation_fee', 'is_verified']
    list_filter   = ['status', 'department', 'is_verified']
    search_fields = ['user__first_name', 'user__last_name', 'specialty']
    list_editable = ['status', 'is_verified']


@admin.register(DoctorReview)
class DoctorReviewAdmin(admin.ModelAdmin):
    list_display = ['doctor', 'patient', 'rating', 'created_at']
    list_filter  = ['rating']


# ── Appointments ──────────────────────────────────────────────────────────────
@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display  = ['appointment_id', 'patient', 'doctor', 'appointment_date',
                     'appointment_time', 'status', 'payment_status']
    list_filter   = ['status', 'payment_status', 'appointment_type', 'appointment_date']
    search_fields = ['patient__email', 'patient__first_name', 'doctor__user__last_name']
    date_hierarchy = 'appointment_date'
    list_editable = ['status']


# ── Health Records ─────────────────────────────────────────────────────────────
@admin.register(HealthRecord)
class HealthRecordAdmin(admin.ModelAdmin):
    list_display = ['record_id', 'patient', 'record_type', 'status', 'created_at']
    list_filter  = ['record_type', 'status']
    search_fields = ['patient__email', 'title']
