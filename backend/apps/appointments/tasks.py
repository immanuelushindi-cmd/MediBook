"""
Celery tasks for appointment notifications.
Uses Africa's Talking for SMS (Kenya) and Django email for confirmations.
"""
from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone
from datetime import timedelta
import logging

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3)
def send_appointment_confirmation(self, appointment_id):
    """
    Fires immediately after booking.
    Sends confirmation email + SMS to patient.
    """
    try:
        from .models import Appointment
        appt = Appointment.objects.select_related(
            'patient', 'doctor__user', 'doctor__department'
        ).get(pk=appointment_id)

        patient = appt.patient
        doctor  = appt.doctor
        date_str = appt.appointment_date.strftime('%A, %d %B %Y')
        time_str = appt.appointment_time.strftime('%I:%M %p')

        # ── Email ──────────────────────────────────────────────────────────
        subject = f'MediBook — Appointment Confirmed ({appt.appointment_id})'
        message = f"""
Dear {patient.first_name},

Your appointment has been confirmed.

Appointment ID : {appt.appointment_id}
Doctor         : Dr. {doctor.user.get_full_name()}
Specialty      : {doctor.specialty}
Date           : {date_str}
Time           : {time_str}
Type           : {appt.get_appointment_type_display()}
{f'Room           : {appt.room}' if appt.room else ''}

Please arrive 10 minutes early.
Bring your ID and any previous medical records.

To cancel or reschedule, log in to your MediBook account.

MediBook Kenya | medibook.co.ke
Emergency: 0724 362 727
        """.strip()

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[patient.email],
            fail_silently=True,
        )

        # ── SMS via Africa's Talking ───────────────────────────────────────
        if patient.phone:
            sms_message = (
                f"MediBook: Confirmed! Dr. {doctor.user.last_name} "
                f"on {appt.appointment_date.strftime('%d %b')} at {time_str}. "
                f"Ref: {appt.appointment_id}. Reply CANCEL to cancel."
            )
            _send_sms(patient.phone, sms_message)

        logger.info(f'Confirmation sent for appointment {appointment_id}')

    except Exception as exc:
        logger.error(f'Failed to send confirmation for {appointment_id}: {exc}')
        raise self.retry(exc=exc, countdown=60)


@shared_task
def send_appointment_reminders():
    """
    Scheduled task — runs every hour via Celery Beat.
    Sends reminders for appointments happening in the next 24 hours.
    """
    from .models import Appointment
    tomorrow = timezone.now().date() + timedelta(days=1)

    appointments = Appointment.objects.filter(
        appointment_date=tomorrow,
        status='confirmed',
        reminder_sent=False,
    ).select_related('patient', 'doctor__user')

    sent_count = 0
    for appt in appointments:
        patient  = appt.patient
        time_str = appt.appointment_time.strftime('%I:%M %p')

        # Email reminder
        send_mail(
            subject=f'MediBook Reminder — Appointment Tomorrow at {time_str}',
            message=(
                f"Hi {patient.first_name},\n\n"
                f"Reminder: You have an appointment with "
                f"Dr. {appt.doctor.user.get_full_name()} tomorrow at {time_str}.\n\n"
                f"Ref: {appt.appointment_id}\n\n"
                f"MediBook Kenya"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[patient.email],
            fail_silently=True,
        )

        # SMS reminder
        if patient.phone:
            _send_sms(
                patient.phone,
                f"MediBook Reminder: Appt with Dr. {appt.doctor.user.last_name} "
                f"tomorrow at {time_str}. Ref: {appt.appointment_id}"
            )

        appt.reminder_sent = True
        appt.save(update_fields=['reminder_sent'])
        sent_count += 1

    logger.info(f'Sent {sent_count} appointment reminders')
    return sent_count


def _send_sms(phone: str, message: str):
    """
    Send SMS via Africa's Talking API.
    Requires AT_USERNAME and AT_API_KEY in .env
    """
    try:
        import africastalking
        africastalking.initialize(
            username=settings.AT_USERNAME,
            api_key=settings.AT_API_KEY,
        )
        sms = africastalking.SMS
        sms.send(message, [phone], sender_id=settings.AT_SENDER_ID)
    except Exception as e:
        logger.warning(f'SMS failed to {phone}: {e}')
