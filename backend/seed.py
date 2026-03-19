"""
MediBook Demo Data Seed Script
Run: python seed.py

Creates:
  - 6 departments
  - 6 verified doctors (one per department)
  - 1 demo patient account
  - 4 sample appointments
  - 5 sample health records
"""
import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'medibook.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.doctors.models import Department, DoctorProfile
from apps.appointments.models import Appointment
from apps.records.models import HealthRecord
from datetime import date, time

User = get_user_model()


def run():
    print('🌱 Seeding MediBook demo data...\n')

    # ── Departments ───────────────────────────────────────────────────────────
    dept_data = [
        {'name': 'Cardiology',    'slug': 'cardiology',    'icon': '♥',  'color': '#DC2626', 'description': 'Advanced cardiovascular diagnostics and interventional procedures.'},
        {'name': 'Neurology',     'slug': 'neurology',     'icon': '◎',  'color': '#2563EB', 'description': 'Stroke treatment, epilepsy management, and neurological rehabilitation.'},
        {'name': 'Orthopaedics',  'slug': 'orthopaedics',  'icon': '⬡',  'color': '#D97706', 'description': 'Joint replacement, sports medicine, and minimally invasive procedures.'},
        {'name': 'Paediatrics',   'slug': 'paediatrics',   'icon': '◇',  'color': '#059669', 'description': 'Complete child healthcare from birth through adolescence.'},
        {'name': 'Dermatology',   'slug': 'dermatology',   'icon': '✦',  'color': '#7C3AED', 'description': 'Cosmetic and clinical dermatology, skin cancer screening.'},
        {'name': 'Gynaecology',   'slug': 'gynaecology',   'icon': '⊕',  'color': '#DB2777', 'description': "Women's health, laparoscopic and robotic-assisted surgery."},
    ]
    departments = {}
    for d in dept_data:
        dept, created = Department.objects.get_or_create(slug=d['slug'], defaults=d)
        departments[d['slug']] = dept
        status = '✅ Created' if created else '⏭  Exists'
        print(f'{status}  Department: {dept.name}')

    # ── Doctor users ──────────────────────────────────────────────────────────
    doctors_data = [
        {
            'email': 'amara.osei@medibook.co.ke', 'first_name': 'Amara', 'last_name': 'Osei',
            'phone': '+254711000001',
            'profile': {
                'department': 'cardiology', 'specialty': 'Cardiologist',
                'qualification': 'MBChB, MMed (Cardiology), FACC',
                'bio': 'Interventional cardiology & heart failure management. Former Aga Khan lead consultant.',
                'experience_years': 14, 'consultation_fee': 3500,
                'license_number': 'KMC-2010-0001',
                'languages': ['English', 'Twi', 'Swahili'],
                'working_days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                'working_hours_start': time(8, 0), 'working_hours_end': time(17, 0),
            }
        },
        {
            'email': 'farida.noor@medibook.co.ke', 'first_name': 'Farida', 'last_name': 'Noor',
            'phone': '+254711000002',
            'profile': {
                'department': 'neurology', 'specialty': 'Neurologist',
                'qualification': 'MBChB, MMed (Neurology)',
                'bio': 'Stroke treatment and neurological rehabilitation. Research fellow, Nairobi University.',
                'experience_years': 11, 'consultation_fee': 4000,
                'license_number': 'KMC-2013-0002',
                'languages': ['English', 'Swahili', 'Somali'],
                'working_days': ['Mon', 'Tue', 'Thu', 'Fri'],
                'working_hours_start': time(8, 0), 'working_hours_end': time(16, 0),
            }
        },
        {
            'email': 'james.mwangi@medibook.co.ke', 'first_name': 'James', 'last_name': 'Mwangi',
            'phone': '+254711000003',
            'profile': {
                'department': 'paediatrics', 'specialty': 'Paediatrician',
                'qualification': 'MBChB, MMed (Paediatrics), MRCPCH',
                'bio': 'Comprehensive child healthcare from infancy through adolescence. 18 years clinical experience.',
                'experience_years': 18, 'consultation_fee': 2500,
                'license_number': 'KMC-2006-0003',
                'languages': ['English', 'Swahili', 'Kikuyu'],
                'working_days': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                'working_hours_start': time(8, 0), 'working_hours_end': time(18, 0),
            }
        },
        {
            'email': 'priya.sharma@medibook.co.ke', 'first_name': 'Priya', 'last_name': 'Sharma',
            'phone': '+254711000004',
            'profile': {
                'department': 'dermatology', 'specialty': 'Dermatologist',
                'qualification': 'MBChB, MMed (Dermatology)',
                'bio': 'Cosmetic and clinical dermatology. Skin cancer screening and advanced laser procedures.',
                'experience_years': 9, 'consultation_fee': 3000,
                'license_number': 'KMC-2015-0004',
                'languages': ['English', 'Hindi', 'Swahili'],
                'working_days': ['Mon', 'Wed', 'Thu', 'Fri'],
                'working_hours_start': time(9, 0), 'working_hours_end': time(17, 0),
            }
        },
        {
            'email': 'kofi.asante@medibook.co.ke', 'first_name': 'Kofi', 'last_name': 'Asante',
            'phone': '+254711000005',
            'profile': {
                'department': 'orthopaedics', 'specialty': 'Orthopaedic Surgeon',
                'qualification': 'MBChB, MMed (Orthopaedics), FRCS',
                'bio': 'Joint replacement, sports medicine and minimally invasive orthopaedic surgery.',
                'experience_years': 16, 'consultation_fee': 4500,
                'license_number': 'KMC-2008-0005',
                'languages': ['English', 'Twi', 'Swahili'],
                'working_days': ['Tue', 'Wed', 'Thu', 'Fri'],
                'working_hours_start': time(8, 0), 'working_hours_end': time(16, 0),
            }
        },
        {
            'email': 'aisha.kamau@medibook.co.ke', 'first_name': 'Aisha', 'last_name': 'Kamau',
            'phone': '+254711000006',
            'profile': {
                'department': 'gynaecology', 'specialty': 'Gynaecologist',
                'qualification': 'MBChB, MMed (Obs & Gynae), FRCOG',
                'bio': "Women's health specialist with expertise in laparoscopic and robotic-assisted surgery.",
                'experience_years': 13, 'consultation_fee': 3800,
                'license_number': 'KMC-2011-0006',
                'languages': ['English', 'Swahili', 'Arabic'],
                'working_days': ['Mon', 'Tue', 'Thu'],
                'working_hours_start': time(9, 0), 'working_hours_end': time(15, 0),
            }
        },
    ]

    created_doctors = []
    for d in doctors_data:
        user, created = User.objects.get_or_create(
            email=d['email'],
            defaults={
                'first_name': d['first_name'],
                'last_name':  d['last_name'],
                'role': 'doctor',
                'phone': d['phone'],
                'is_verified': True,
            }
        )
        if created:
            user.set_password('MediBook2026!')
            user.save()

        profile_data = d['profile'].copy()
        dept_slug = profile_data.pop('department')
        profile_data['department'] = departments[dept_slug]
        profile_data['is_verified'] = True
        profile_data['rating'] = 4.8

        profile, _ = DoctorProfile.objects.get_or_create(user=user, defaults=profile_data)
        created_doctors.append(profile)
        status = '✅ Created' if created else '⏭  Exists'
        print(f'{status}  Doctor: Dr. {user.get_full_name()} ({profile.specialty})')

    # ── Demo patient ──────────────────────────────────────────────────────────
    patient, created = User.objects.get_or_create(
        email='patient@medibook.co.ke',
        defaults={
            'first_name': 'Immanuel',
            'last_name':  'Ushindi',
            'role':   'patient',
            'phone':  '+254722000001',
            'blood_group': 'O+',
        }
    )
    if created:
        patient.set_password('MediBook2026!')
        patient.save()
    print(f'{"✅ Created" if created else "⏭  Exists"}  Patient: {patient.get_full_name()} | {patient.patient_id}')

    # ── Admin superuser ───────────────────────────────────────────────────────
    admin_user, created = User.objects.get_or_create(
        email='admin@medibook.co.ke',
        defaults={
            'first_name': 'MediBook',
            'last_name':  'Admin',
            'role': 'admin',
            'is_staff': True,
            'is_superuser': True,
        }
    )
    if created:
        admin_user.set_password('Admin2026!')
        admin_user.save()
    print(f'{"✅ Created" if created else "⏭  Exists"}  Admin: {admin_user.email}')

    # ── Sample appointments ───────────────────────────────────────────────────
    appts_data = [
        {'doctor': created_doctors[0], 'date': date(2026, 3, 18), 'time': time(9, 0),  'status': 'confirmed', 'room': 'A3'},
        {'doctor': created_doctors[1], 'date': date(2026, 3, 20), 'time': time(11, 30),'status': 'pending'},
        {'doctor': created_doctors[3], 'date': date(2026, 3, 15), 'time': time(14, 0), 'status': 'completed', 'room': 'C1'},
        {'doctor': created_doctors[2], 'date': date(2026, 3, 10), 'time': time(10, 0), 'status': 'cancelled'},
    ]
    for a in appts_data:
        appt, created = Appointment.objects.get_or_create(
            patient=patient,
            doctor=a['doctor'],
            appointment_date=a['date'],
            appointment_time=a['time'],
            defaults={
                'status': a['status'],
                'room': a.get('room', ''),
                'amount_paid': a['doctor'].consultation_fee,
                'payment_status': 'paid' if a['status'] in ['confirmed', 'completed'] else 'unpaid',
            }
        )
        status = '✅ Created' if created else '⏭  Exists'
        print(f'{status}  Appointment: {appt.appointment_id} ({a["status"]})')

    # ── Sample health records ─────────────────────────────────────────────────
    records_data = [
        {'type': 'blood_test',   'title': 'Full Blood Count', 'status': 'normal',   'doctor': created_doctors[0]},
        {'type': 'ecg',          'title': 'ECG Report',       'status': 'normal',   'doctor': created_doctors[0]},
        {'type': 'prescription', 'title': 'Moisturiser Rx',   'status': 'active',   'doctor': created_doctors[3]},
        {'type': 'xray',         'title': 'Right Knee X-Ray', 'status': 'reviewed', 'doctor': created_doctors[4]},
        {'type': 'mri',          'title': 'Brain MRI',        'status': 'reviewed', 'doctor': created_doctors[1]},
    ]
    for r in records_data:
        record, created = HealthRecord.objects.get_or_create(
            patient=patient,
            record_type=r['type'],
            title=r['title'],
            defaults={
                'doctor': r['doctor'].user,
                'status': r['status'],
                'result': 'Results within normal range. No further action required.',
            }
        )
        status = '✅ Created' if created else '⏭  Exists'
        print(f'{status}  Record: {record.record_id} — {record.title}')

    print('\n✅ Seeding complete!\n')
    print('─' * 50)
    print('Demo Credentials:')
    print('  Patient:  patient@medibook.co.ke  / MediBook2026!')
    print('  Doctor:   amara.osei@medibook.co.ke / MediBook2026!')
    print('  Admin:    admin@medibook.co.ke     / Admin2026!')
    print('  Admin UI: http://localhost:8000/admin/')
    print('─' * 50)


if __name__ == '__main__':
    run()
