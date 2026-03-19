from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Appointment
from .serializers import AppointmentSerializer, AppointmentUpdateSerializer
from .tasks import send_appointment_confirmation


class AppointmentListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/appointments/  — list current user's appointments
    POST /api/appointments/  — book a new appointment
    """
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Appointment.objects.select_related(
            'patient', 'doctor__user', 'doctor__department'
        )
        # Doctors see their own schedule; patients see their own bookings
        if user.role == 'doctor':
            return qs.filter(doctor__user=user)
        elif user.role == 'admin':
            return qs.all()
        return qs.filter(patient=user)

    def perform_create(self, serializer):
        appointment = serializer.save()
        # Fire Celery task — sends confirmation SMS + email
        send_appointment_confirmation.delay(appointment.id)


class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/appointments/<id>/"""
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Appointment.objects.all()
        if user.role == 'doctor':
            return Appointment.objects.filter(doctor__user=user)
        return Appointment.objects.filter(patient=user)

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            user = self.request.user
            if user.role in ['doctor', 'admin']:
                return AppointmentUpdateSerializer
        return AppointmentSerializer


@api_view(['POST'])
def cancel_appointment(request, pk):
    """POST /api/appointments/<id>/cancel/"""
    appointment = get_object_or_404(Appointment, pk=pk, patient=request.user)
    if appointment.status in ['completed', 'cancelled']:
        return Response(
            {'error': f'Cannot cancel appointment with status: {appointment.status}'},
            status=status.HTTP_400_BAD_REQUEST
        )
    appointment.status = 'cancelled'
    appointment.save()
    return Response({'detail': 'Appointment cancelled successfully'})


@api_view(['GET'])
def appointment_stats(request):
    """GET /api/appointments/stats/ — dashboard stat cards"""
    user = request.user
    qs = Appointment.objects.filter(patient=user)
    return Response({
        'upcoming': qs.filter(status__in=['confirmed', 'pending']).count(),
        'completed': qs.filter(status='completed').count(),
        'cancelled': qs.filter(status='cancelled').count(),
        'total': qs.count(),
    })
