"""
Analytics app — real-time WebSocket dashboard data + REST stats endpoint.
Frontend connects to ws://localhost:8000/ws/analytics/
"""
import json
import asyncio
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone
from datetime import timedelta


class AnalyticsConsumer(AsyncWebsocketConsumer):
    """
    Pushes live analytics to the admin/doctor dashboard every 5 seconds.
    Data includes: appointment volumes, vitals, doctor availability counts.
    """

    async def connect(self):
        self.user = self.scope['user']
        if not self.user.is_authenticated:
            await self.close()
            return

        await self.accept()
        self.running = True

        # Start periodic broadcast
        asyncio.ensure_future(self.broadcast_loop())

    async def disconnect(self, close_code):
        self.running = False

    async def broadcast_loop(self):
        """Push fresh analytics every 5 seconds while connected"""
        while self.running:
            try:
                data = await self.get_analytics()
                await self.send(text_data=json.dumps({
                    'type': 'analytics_update',
                    'data': data,
                }))
            except Exception:
                break
            await asyncio.sleep(5)

    @database_sync_to_async
    def get_analytics(self):
        from apps.appointments.models import Appointment
        from apps.doctors.models import DoctorProfile

        today = timezone.now().date()
        this_month_start = today.replace(day=1)

        # Monthly appointment volumes (last 12 months)
        monthly = []
        for i in range(11, -1, -1):
            month_start = (today.replace(day=1) - timedelta(days=i * 30)).replace(day=1)
            month_end   = (month_start + timedelta(days=32)).replace(day=1)
            count = Appointment.objects.filter(
                appointment_date__gte=month_start,
                appointment_date__lt=month_end,
            ).count()
            monthly.append({
                'month': month_start.strftime('%b'),
                'count': count,
            })

        return {
            'appointments_today':    Appointment.objects.filter(appointment_date=today).count(),
            'appointments_month':    Appointment.objects.filter(appointment_date__gte=this_month_start).count(),
            'doctors_available':     DoctorProfile.objects.filter(status='available').count(),
            'pending_appointments':  Appointment.objects.filter(status='pending').count(),
            'monthly_volumes':       monthly,
            'timestamp':             timezone.now().isoformat(),
        }
