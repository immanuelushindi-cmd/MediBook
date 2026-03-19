from django.urls import path
from . import views

urlpatterns = [
    path('',              views.AppointmentListCreateView.as_view(), name='appointment-list'),
    path('<int:pk>/',     views.AppointmentDetailView.as_view(),     name='appointment-detail'),
    path('<int:pk>/cancel/', views.cancel_appointment,              name='appointment-cancel'),
    path('stats/',        views.appointment_stats,                   name='appointment-stats'),
]
