from rest_framework import serializers
from .models import Appointment


class AppointmentSerializer(serializers.ModelSerializer):
    appointment_id   = serializers.ReadOnlyField()
    patient_name     = serializers.SerializerMethodField()
    patient_id_code  = serializers.SerializerMethodField()
    doctor_name      = serializers.SerializerMethodField()
    doctor_specialty = serializers.SerializerMethodField()
    department       = serializers.SerializerMethodField()

    class Meta:
        model = Appointment
        fields = [
            'id', 'appointment_id', 'patient', 'patient_name', 'patient_id_code',
            'doctor', 'doctor_name', 'doctor_specialty', 'department',
            'appointment_date', 'appointment_time', 'appointment_type',
            'status', 'room', 'symptoms', 'notes', 'diagnosis', 'prescription',
            'follow_up_date', 'payment_status', 'amount_paid',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['patient', 'status', 'room', 'notes', 'diagnosis',
                            'prescription', 'payment_status', 'amount_paid']

    def get_patient_name(self, obj):
        return obj.patient.get_full_name()

    def get_patient_id_code(self, obj):
        return obj.patient.patient_id

    def get_doctor_name(self, obj):
        return f'Dr. {obj.doctor.user.get_full_name()}'

    def get_doctor_specialty(self, obj):
        return obj.doctor.specialty

    def get_department(self, obj):
        return obj.doctor.department.name if obj.doctor.department else None

    def validate(self, attrs):
        # Check slot is not already booked
        doctor = attrs.get('doctor')
        date   = attrs.get('appointment_date')
        time   = attrs.get('appointment_time')

        if doctor and date and time:
            conflict = Appointment.objects.filter(
                doctor=doctor,
                appointment_date=date,
                appointment_time=time,
                status__in=['pending', 'confirmed']
            )
            if self.instance:
                conflict = conflict.exclude(pk=self.instance.pk)
            if conflict.exists():
                raise serializers.ValidationError(
                    {'appointment_time': 'This time slot is already booked.'}
                )
        return attrs

    def create(self, validated_data):
        validated_data['patient'] = self.context['request'].user
        # Set amount from doctor's fee
        doctor = validated_data['doctor']
        validated_data['amount_paid'] = doctor.consultation_fee
        return super().create(validated_data)


class AppointmentUpdateSerializer(serializers.ModelSerializer):
    """For doctors/admins to update appointment status, notes, etc."""
    class Meta:
        model = Appointment
        fields = ['status', 'room', 'notes', 'diagnosis', 'prescription', 'follow_up_date']
