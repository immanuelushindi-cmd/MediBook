from django.urls import path
from . import views

urlpatterns = [
    path('login/',           views.LoginView.as_view(),           name='login'),
    path('register/',        views.RegisterView.as_view(),         name='register'),
    path('logout/',          views.logout_view,                    name='logout'),
    path('profile/',         views.ProfileView.as_view(),          name='profile'),
    path('change-password/', views.change_password_view,           name='change-password'),
]
