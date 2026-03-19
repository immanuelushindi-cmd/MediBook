"""
ASGI config for MediBook — handles both HTTP and WebSocket connections
"""
import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'medibook.settings')

django_asgi_app = get_asgi_application()

from apps.analytics.routing import websocket_urlpatterns as analytics_ws
from apps.appointments.routing import websocket_urlpatterns as appointments_ws

application = ProtocolTypeRouter({
    'http': django_asgi_app,
    'websocket': AllowedHostsOriginValidator(
        AuthMiddlewareStack(
            URLRouter(
                analytics_ws + appointments_ws
            )
        )
    ),
})
