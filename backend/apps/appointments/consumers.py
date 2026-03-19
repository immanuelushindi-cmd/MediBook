"""
WebSocket consumer — pushes real-time appointment status updates to the frontend.
Frontend connects to ws://localhost:8000/ws/appointments/
"""
import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async


class AppointmentConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        self.user = self.scope['user']
        if not self.user.is_authenticated:
            await self.close()
            return

        # Each user joins their own private group
        self.group_name = f'appointments_user_{self.user.id}'
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        # Send current appointments snapshot on connect
        appointments = await self.get_appointments()
        await self.send(text_data=json.dumps({
            'type': 'appointments_snapshot',
            'data': appointments,
        }))

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        """Handle messages from frontend (e.g. request refresh)"""
        data = json.loads(text_data)
        if data.get('action') == 'refresh':
            appointments = await self.get_appointments()
            await self.send(text_data=json.dumps({
                'type': 'appointments_snapshot',
                'data': appointments,
            }))

    # ── Group message handlers ─────────────────────────────────────────────
    async def appointment_update(self, event):
        """Triggered when appointment status changes (from views/signals)"""
        await self.send(text_data=json.dumps({
            'type': 'appointment_update',
            'data': event['data'],
        }))

    # ── DB helpers ─────────────────────────────────────────────────────────
    @database_sync_to_async
    def get_appointments(self):
        from .models import Appointment
        qs = Appointment.objects.filter(patient=self.user).select_related(
            'doctor__user', 'doctor__department'
        ).order_by('-appointment_date', '-appointment_time')[:10]

        return [{
            'id':         a.appointment_id,
            'doctor':     f'Dr. {a.doctor.user.get_full_name()}',
            'specialty':  a.doctor.specialty,
            'date':       a.appointment_date.strftime('%d %b %Y'),
            'time':       a.appointment_time.strftime('%I:%M %p'),
            'status':     a.status,
            'room':       a.room,
        } for a in qs]
