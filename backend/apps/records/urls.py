from django.urls import path
from .serializers_views import HealthRecordListView, HealthRecordDetailView, download_record

urlpatterns = [
    path('',              HealthRecordListView.as_view(),   name='record-list'),
    path('<int:pk>/',     HealthRecordDetailView.as_view(), name='record-detail'),
    path('<int:pk>/download/', download_record,             name='record-download'),
]
