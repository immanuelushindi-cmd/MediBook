from rest_framework import serializers
from apps.accounts.serializers import UserSerializer
from .models import Department, DoctorProfile, DoctorReview


class DepartmentSerializer(serializers.ModelSerializer):
    doctor_count = serializers.SerializerMethodField()

    class Meta:
        model = Department
        fields = ['id', 'name', 'slug', 'icon', 'description', 'color', 'doctor_count']

    def get_doctor_count(self, obj):
        return obj.doctors.filter(is_verified=True).count()


class DoctorListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listings"""
    name       = serializers.SerializerMethodField()
    department = serializers.StringRelatedField()
    photo      = serializers.SerializerMethodField()

    class Meta:
        model = DoctorProfile
        fields = [
            'id', 'name', 'specialty', 'department', 'rating', 'total_reviews',
            'consultation_fee', 'experience_years', 'status', 'photo',
        ]

    def get_name(self, obj):
        return f'Dr. {obj.user.get_full_name()}'

    def get_photo(self, obj):
        if obj.user.profile_photo:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.user.profile_photo.url) if request else None
        return None


class DoctorDetailSerializer(DoctorListSerializer):
    """Full serializer for single doctor view"""
    class Meta(DoctorListSerializer.Meta):
        fields = DoctorListSerializer.Meta.fields + [
            'bio', 'qualification', 'license_number', 'languages',
            'working_days', 'working_hours_start', 'working_hours_end',
            'slot_duration_mins', 'is_verified',
        ]


class DoctorReviewSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()

    class Meta:
        model = DoctorReview
        fields = ['id', 'patient_name', 'rating', 'comment', 'created_at']
        read_only_fields = ['patient_name', 'created_at']

    def get_patient_name(self, obj):
        return obj.patient.get_full_name()

    def create(self, validated_data):
        validated_data['patient'] = self.context['request'].user
        return super().create(validated_data)
