import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding AetherMed Pro database...')
  const hash = await bcrypt.hash('password123', 12)

  // Create Doctor
  const doctorUser = await prisma.user.upsert({
    where: { email: 'dr.sarah@aethermed.com' },
    update: {},
    create: {
      email: 'dr.sarah@aethermed.com', passwordHash: hash,
      role: 'DOCTOR', firstName: 'Sarah', lastName: 'Mitchell',
      doctorProfile: { create: { specialty: 'Cardiology', licenseNumber: 'MD-CAR-2024', department: 'Cardiology', experience: 12, rating: 4.9 } }
    }
  })

  const doctorUser2 = await prisma.user.upsert({
    where: { email: 'dr.james@aethermed.com' },
    update: {},
    create: {
      email: 'dr.james@aethermed.com', passwordHash: hash,
      role: 'DOCTOR', firstName: 'James', lastName: 'Chen',
      doctorProfile: { create: { specialty: 'Neurology', licenseNumber: 'MD-NEU-2024', department: 'Neurology', experience: 8, rating: 4.8 } }
    }
  })

  // Create Patients
  const patient1 = await prisma.user.upsert({
    where: { email: 'emily@example.com' },
    update: {},
    create: {
      email: 'emily@example.com', passwordHash: hash,
      role: 'PATIENT', firstName: 'Emily', lastName: 'Chen',
      patientProfile: { create: { dateOfBirth: new Date('1994-05-12'), gender: 'Female', bloodType: 'O+', allergies: 'Penicillin', medicalHistory: 'Migraine (chronic), No prior surgeries' } }
    }
  })

  const patient2 = await prisma.user.upsert({
    where: { email: 'james@example.com' },
    update: {},
    create: {
      email: 'james@example.com', passwordHash: hash,
      role: 'PATIENT', firstName: 'James', lastName: 'Wilson',
      patientProfile: { create: { dateOfBirth: new Date('1979-11-20'), gender: 'Male', bloodType: 'A-', allergies: 'None known', medicalHistory: 'Hypertension (controlled)' } }
    }
  })

  const patient3 = await prisma.user.upsert({
    where: { email: 'priya@example.com' },
    update: {},
    create: {
      email: 'priya@example.com', passwordHash: hash,
      role: 'PATIENT', firstName: 'Priya', lastName: 'Sharma',
      patientProfile: { create: { dateOfBirth: new Date('2001-03-08'), gender: 'Female', bloodType: 'B+', allergies: 'Sulfa drugs', medicalHistory: 'Asthma (mild)' } }
    }
  })

  const docProfile = await prisma.doctorProfile.findUnique({ where: { userId: doctorUser.id } })
  const docProfile2 = await prisma.doctorProfile.findUnique({ where: { userId: doctorUser2.id } })
  const p1 = await prisma.patientProfile.findUnique({ where: { userId: patient1.id } })
  const p2 = await prisma.patientProfile.findUnique({ where: { userId: patient2.id } })
  const p3 = await prisma.patientProfile.findUnique({ where: { userId: patient3.id } })

  if (!docProfile || !docProfile2 || !p1 || !p2 || !p3) throw new Error('Profile creation failed')

  // Create Appointments
  await prisma.appointment.createMany({
    data: [
      { patientId: p1.id, doctorId: docProfile.id, scheduledAt: new Date(), status: 'IN_PROGRESS', reason: 'Severe migraine evaluation', location: 'Cardiology Wing, Room 204' },
      { patientId: p2.id, doctorId: docProfile.id, scheduledAt: new Date(Date.now() + 3600000), status: 'SCHEDULED', reason: 'Blood pressure follow-up', location: 'Cardiology Wing, Room 204' },
      { patientId: p3.id, doctorId: docProfile2.id, scheduledAt: new Date(Date.now() + 7200000), status: 'SCHEDULED', reason: 'Recurring headaches', location: 'Neurology Dept, Room 108' },
    ]
  })

  // Diagnoses
  await prisma.diagnosis.create({ data: { patientId: p1.id, doctorId: docProfile.id, chiefComplaint: 'Severe throbbing headache on right side, sensitive to light and sound.', severity: 8, duration: 'Started 3 days ago', associatedSymptoms: JSON.stringify(['Nausea', 'Photophobia', 'Dizziness', 'Visual aura']), aiSuggestion: 'High probability: Migraine with aura (G43.109). Secondary: Cluster headache.', doctorNotes: 'Patient reports cyclical migraine pattern. Sumatriptan previously effective.', icd10Code: 'G43.109' } })
  await prisma.diagnosis.create({ data: { patientId: p2.id, doctorId: null, chiefComplaint: 'Persistent chest tightness and mild shortness of breath.', severity: 6, duration: 'Over a week', associatedSymptoms: JSON.stringify(['Chest tightness', 'Fatigue', 'Mild dyspnea']), aiSuggestion: 'Possible hypertensive urgency or early cardiac event — requires ECG.' } })

  // Prescriptions
  await prisma.prescription.createMany({
    data: [
      { patientId: p1.id, doctorId: docProfile.id, medicationName: 'Sumatriptan', dosage: '50mg', frequency: 'As needed for migraine', duration: '3 months', startDate: new Date() },
      { patientId: p1.id, doctorId: docProfile.id, medicationName: 'Topiramate', dosage: '25mg', frequency: 'Once daily at bedtime', duration: '6 months', startDate: new Date() },
      { patientId: p2.id, doctorId: docProfile.id, medicationName: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: 'Ongoing', startDate: new Date() },
    ]
  })

  // Lab Reports
  await prisma.labReport.createMany({
    data: [
      { patientId: p1.id, doctorId: docProfile.id, reportName: 'Comprehensive Metabolic Panel', category: 'Blood Work', datePerformed: new Date(), status: 'NORMAL', results: 'All values within normal range.' },
      { patientId: p1.id, doctorId: docProfile.id, reportName: 'MRI Brain (Without Contrast)', category: 'Imaging', datePerformed: new Date(Date.now() - 86400000), status: 'REVIEW_NEEDED', results: 'Mild periventricular white matter changes observed.' },
      { patientId: p2.id, doctorId: docProfile.id, reportName: 'ECG 12-Lead', category: 'Cardiac', datePerformed: new Date(), status: 'ABNORMAL', results: 'Mild ST-segment changes noted. Recommend cardiology consult.' },
      { patientId: p2.id, doctorId: docProfile.id, reportName: 'Lipid Panel', category: 'Blood Work', datePerformed: new Date(Date.now() - 172800000), status: 'NORMAL', results: 'LDL: 98 mg/dL, HDL: 52 mg/dL, Triglycerides: 145 mg/dL' },
    ]
  })

  console.log('✅ Database seeded successfully!')
  console.log('\n🔐 Test Credentials:')
  console.log('  Doctor:  dr.sarah@aethermed.com / password123')
  console.log('  Patient: emily@example.com / password123')
}

main().catch(console.error).finally(() => prisma.$disconnect())
