from django.urls import path
from . import views

urlpatterns = [
    path('create-session/',         views.create_checkout_session, name='create-checkout'),
    path('webhook/',                views.stripe_webhook,          name='stripe-webhook'),
    path('status/<int:appointment_id>/', views.payment_status,    name='payment-status'),
]
