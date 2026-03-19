from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('accounts', '0001_initial'),
        ('appointments', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='HealthRecord',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False)),
                ('record_type', models.CharField(choices=[('blood_test','Blood Test'),('ecg','ECG Report'),('xray','X-Ray'),('mri','MRI Scan'),('prescription','Prescription'),('referral','Referral Letter'),('other','Other')], max_length=30)),
                ('title', models.CharField(max_length=200)),
                ('description', models.TextField(blank=True)),
                ('file', models.FileField(blank=True, null=True, upload_to='health_records/%Y/%m/')),
                ('result', models.TextField(blank=True)),
                ('status', models.CharField(choices=[('normal','Normal'),('abnormal','Abnormal'),('active','Active'),('reviewed','Reviewed')], default='normal', max_length=20)),
                ('is_confidential', models.BooleanField(default=False)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('patient', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='health_records', to=settings.AUTH_USER_MODEL)),
                ('doctor', models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='issued_records', to=settings.AUTH_USER_MODEL)),
                ('appointment', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='records', to='appointments.appointment')),
            ],
            options={'db_table': 'health_records', 'ordering': ['-created_at']},
        ),
    ]
