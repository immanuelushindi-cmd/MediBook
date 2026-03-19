"""
Payments app — Stripe Checkout integration.
Flow: frontend calls /api/payments/create-session/ → gets Stripe URL →
user pays on Stripe → webhook hits /api/payments/webhook/ → marks appointment paid.
"""
import stripe
import json
from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_checkout_session(request):
    """
    POST /api/payments/create-session/
    Body: { "appointment_id": 12 }
    Returns: { "checkout_url": "https://checkout.stripe.com/..." }
    """
    stripe.api_key = settings.STRIPE_SECRET_KEY

    appointment_id = request.data.get('appointment_id')
    if not appointment_id:
        return Response({'error': 'appointment_id required'}, status=400)

    try:
        from apps.appointments.models import Appointment
        appt = Appointment.objects.select_related(
            'doctor__user', 'doctor__department', 'patient'
        ).get(pk=appointment_id, patient=request.user)
    except Appointment.DoesNotExist:
        return Response({'error': 'Appointment not found'}, status=404)

    if appt.payment_status == 'paid':
        return Response({'error': 'Appointment already paid'}, status=400)

    try:
        session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            mode='payment',
            line_items=[{
                'price_data': {
                    'currency': 'kes',
                    'unit_amount': int(appt.doctor.consultation_fee * 100),  # Stripe uses cents
                    'product_data': {
                        'name': f'Consultation — Dr. {appt.doctor.user.get_full_name()}',
                        'description': (
                            f'{appt.doctor.specialty} | '
                            f'{appt.appointment_date.strftime("%d %b %Y")} at '
                            f'{appt.appointment_time.strftime("%I:%M %p")}'
                        ),
                    },
                },
                'quantity': 1,
            }],
            customer_email=request.user.email,
            metadata={
                'appointment_id': str(appt.pk),
                'patient_id': str(request.user.pk),
            },
            success_url='http://localhost:5173/appointments?payment=success',
            cancel_url='http://localhost:5173/appointments?payment=cancelled',
        )
        return Response({'checkout_url': session.url, 'session_id': session.id})

    except stripe.error.StripeError as e:
        return Response({'error': str(e)}, status=500)


@csrf_exempt
def stripe_webhook(request):
    """
    POST /api/payments/webhook/
    Stripe sends events here — we listen for payment success to mark appointment paid.
    """
    stripe.api_key = settings.STRIPE_SECRET_KEY
    payload    = request.body
    sig_header = request.META.get('HTTP_STRIPE_SIGNATURE', '')

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except (ValueError, stripe.error.SignatureVerificationError):
        return HttpResponse(status=400)

    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        appointment_id = session['metadata'].get('appointment_id')

        if appointment_id:
            try:
                from apps.appointments.models import Appointment
                appt = Appointment.objects.get(pk=appointment_id)
                appt.payment_status = 'paid'
                appt.amount_paid = session['amount_total'] / 100
                appt.status = 'confirmed'
                appt.save(update_fields=['payment_status', 'amount_paid', 'status'])
            except Appointment.DoesNotExist:
                pass

    return HttpResponse(status=200)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def payment_status(request, appointment_id):
    """GET /api/payments/status/<appointment_id>/"""
    try:
        from apps.appointments.models import Appointment
        appt = Appointment.objects.get(pk=appointment_id, patient=request.user)
        return Response({
            'appointment_id': appt.appointment_id,
            'payment_status': appt.payment_status,
            'amount_paid': str(appt.amount_paid) if appt.amount_paid else None,
        })
    except Appointment.DoesNotExist:
        return Response({'error': 'Not found'}, status=404)
