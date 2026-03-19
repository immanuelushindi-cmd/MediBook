from rest_framework import serializers, generics, permissions
from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from .models import HealthRecord


# ── SERIALIZERS ───────────────────────────────────────────────────────────────
class HealthRecordSerializer(serializers.ModelSerializer):
    record_id    = serializers.ReadOnlyField()
    file_size    = serializers.ReadOnlyField()
    doctor_name  = serializers.SerializerMethodField()
    record_type_display = serializers.SerializerMethodField()
    file_url     = serializers.SerializerMethodField()

    class Meta:
        model = HealthRecord
        fields = [
            'id', 'record_id', 'patient', 'doctor', 'doctor_name',
            'appointment', 'record_type', 'record_type_display',
            'title', 'description', 'file', 'file_url', 'file_size',
            'result', 'status', 'created_at',
        ]
        read_only_fields = ['patient', 'doctor']

    def get_doctor_name(self, obj):
        if obj.doctor:
            return f'Dr. {obj.doctor.get_full_name()}'
        return None

    def get_record_type_display(self, obj):
        return obj.get_record_type_display()

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.file.url) if request else obj.file.url
        return None

    def create(self, validated_data):
        validated_data['patient'] = self.context['request'].user
        return super().create(validated_data)


# ── VIEWS ─────────────────────────────────────────────────────────────────────
class HealthRecordListView(generics.ListAPIView):
    """GET /api/records/ — patient's own records"""
    serializer_class = HealthRecordSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return HealthRecord.objects.all().select_related('patient', 'doctor')
        if user.role == 'doctor':
            return HealthRecord.objects.filter(doctor=user).select_related('patient', 'doctor')
        return HealthRecord.objects.filter(patient=user).select_related('patient', 'doctor')


class HealthRecordDetailView(generics.RetrieveAPIView):
    """GET /api/records/<id>/"""
    serializer_class = HealthRecordSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return HealthRecord.objects.all()
        return HealthRecord.objects.filter(patient=user)


@api_view(['GET'])
def download_record(request, pk):
    """GET /api/records/<id>/download/ — stream file to browser"""
    record = get_object_or_404(HealthRecord, pk=pk, patient=request.user)
    if not record.file:
        return Response({'error': 'No file attached to this record'}, status=404)
    response = FileResponse(record.file.open('rb'), as_attachment=True)
    response['Content-Disposition'] = f'attachment; filename="{record.title}.pdf"'
    return response
