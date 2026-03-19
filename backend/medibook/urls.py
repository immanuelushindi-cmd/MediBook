"""MediBook URL Configuration"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth
    path('api/auth/', include('apps.accounts.urls')),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Core resources
    path('api/doctors/', include('apps.doctors.urls')),
    path('api/appointments/', include('apps.appointments.urls')),
    path('api/records/', include('apps.records.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
    path('api/payments/', include('apps.payments.urls')),

] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
