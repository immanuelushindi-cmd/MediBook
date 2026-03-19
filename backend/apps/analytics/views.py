from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.utils import timezone
from datetime import timedelta


@api_view(['GET'])
def dashboard_stats(request):
    """GET /api/analytics/dashboard/ — stat card data for patient dashboard"""
    from apps.appointments.models import Appointment
    from apps.records.models import HealthRecord

    user = request.user
    today = timezone.now().date()

    appts = Appointment.objects.filter(patient=user)

    return Response({
        'upcoming_appointments': appts.filter(
            status__in=['confirmed', 'pending'],
            appointment_date__gte=today
        ).count(),
        'doctors_consulted': appts.filter(
            status='completed'
        ).values('doctor').distinct().count(),
        'health_records': HealthRecord.objects.filter(patient=user).count(),
        'active_prescriptions': HealthRecord.objects.filter(
            patient=user, record_type='prescription', status='active'
        ).count(),
        'next_appointment': _get_next_appointment(user, today),
    })


def _get_next_appointment(user, today):
    from apps.appointments.models import Appointment
    appt = Appointment.objects.filter(
        patient=user,
        status__in=['confirmed', 'pending'],
        appointment_date__gte=today,
    ).select_related('doctor__user').order_by('appointment_date', 'appointment_time').first()

    if not appt:
        return None
    return {
        'id':      appt.appointment_id,
        'doctor':  f'Dr. {appt.doctor.user.get_full_name()}',
        'date':    appt.appointment_date.strftime('%d %b %Y'),
        'time':    appt.appointment_time.strftime('%I:%M %p'),
        'room':    appt.room,
    }
