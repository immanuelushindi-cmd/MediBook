from rest_framework import generics, filters, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Department, DoctorProfile, DoctorReview
from .serializers import (
    DepartmentSerializer, DoctorListSerializer,
    DoctorDetailSerializer, DoctorReviewSerializer
)


class DepartmentListView(generics.ListAPIView):
    """GET /api/doctors/departments/ — all active departments"""
    queryset = Department.objects.filter(is_active=True)
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.AllowAny]


class DoctorListView(generics.ListAPIView):
    """GET /api/doctors/ — paginated, filterable doctor list"""
    queryset = DoctorProfile.objects.filter(is_verified=True).select_related('user', 'department')
    serializer_class = DoctorListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['department__slug', 'status', 'specialty']
    search_fields = ['user__first_name', 'user__last_name', 'specialty', 'bio']
    ordering_fields = ['rating', 'consultation_fee', 'experience_years']
    ordering = ['-rating']


class DoctorDetailView(generics.RetrieveAPIView):
    """GET /api/doctors/<id>/ — single doctor full profile"""
    queryset = DoctorProfile.objects.filter(is_verified=True).select_related('user', 'department')
    serializer_class = DoctorDetailSerializer
    permission_classes = [permissions.AllowAny]


class DoctorReviewListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/doctors/<id>/reviews/"""
    serializer_class = DoctorReviewSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return DoctorReview.objects.filter(
            doctor_id=self.kwargs['pk']
        ).select_related('patient').order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(
            doctor_id=self.kwargs['pk'],
            patient=self.request.user
        )


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def doctor_available_slots(request, pk):
    """GET /api/doctors/<id>/slots/?date=2026-03-18
    Returns available time slots for a given date
    """
    from datetime import datetime, timedelta, date
    from apps.appointments.models import Appointment

    date_str = request.query_params.get('date')
    if not date_str:
        return Response({'error': 'date parameter required (YYYY-MM-DD)'}, status=400)

    try:
        appt_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return Response({'error': 'Invalid date format. Use YYYY-MM-DD'}, status=400)

    try:
        doctor = DoctorProfile.objects.get(pk=pk, is_verified=True)
    except DoctorProfile.DoesNotExist:
        return Response({'error': 'Doctor not found'}, status=404)

    # Generate all slots for the day
    start = datetime.combine(appt_date, doctor.working_hours_start)
    end   = datetime.combine(appt_date, doctor.working_hours_end)
    delta = timedelta(minutes=doctor.slot_duration_mins)

    all_slots = []
    current = start
    while current + delta <= end:
        all_slots.append(current.strftime('%I:%M %p'))
        current += delta

    # Remove already-booked slots
    booked = Appointment.objects.filter(
        doctor_id=pk,
        appointment_date=appt_date,
        status__in=['confirmed', 'pending']
    ).values_list('appointment_time', flat=True)

    booked_formatted = [t.strftime('%I:%M %p') for t in booked]
    available = [s for s in all_slots if s not in booked_formatted]

    return Response({
        'date': date_str,
        'doctor': f'Dr. {doctor.user.get_full_name()}',
        'slots': available,
        'booked': booked_formatted,
        'slot_duration_mins': doctor.slot_duration_mins,
    })
