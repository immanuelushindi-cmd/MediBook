from django.urls import path
from . import views

urlpatterns = [
    path('',                              views.DoctorListView.as_view(),             name='doctor-list'),
    path('<int:pk>/',                     views.DoctorDetailView.as_view(),            name='doctor-detail'),
    path('<int:pk>/reviews/',             views.DoctorReviewListCreateView.as_view(),  name='doctor-reviews'),
    path('<int:pk>/slots/',               views.doctor_available_slots,               name='doctor-slots'),
    path('departments/',                  views.DepartmentListView.as_view(),          name='department-list'),
]
