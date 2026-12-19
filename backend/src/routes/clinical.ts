import { Router, Response } from 'express'
import { logAudit } from '../audit'
import { prisma } from '../db'
import { requireAuth, requireRole, AuthRequest } from '../middleware/auth'

const router = Router()

function safeParseStringArray(raw: string | null | undefined): string[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

function sanitizeVital(val: unknown): string | null {
  const s = String(val ?? '').trim().slice(0, 32)
  return s || null
}

// GET /api/clinical/doctor/queue
router.get('/doctor/queue', requireAuth, requireRole(['DOCTOR', 'ADMIN']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const doctorProfile = await prisma.doctorProfile.findUnique({ where: { userId: req.user!.id } })
    if (!doctorProfile) { res.status(404).json({ error: 'Doctor profile not found' }); return }

    const appointments = await prisma.appointment.findMany({
      where: { doctorId: doctorProfile.id },
      include: {
        patient: {
          include: {
            user: { select: { firstName: true, lastName: true, email: true } },
            diagnoses: { orderBy: { createdAt: 'desc' }, take: 1 },
            prescriptions: { where: { isActive: true }, orderBy: { createdAt: 'desc' } },
            labReports: { orderBy: { datePerformed: 'desc' }, take: 3 },
            vitalSigns: { orderBy: { recordedAt: 'desc' }, take: 1 },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    })

    const queue = appointments.map(appt => {
      const patient = appt.patient
      const latestDiagnosis = patient.diagnoses[0]
      const latestVitals = patient.vitalSigns[0]
      const dob = patient.dateOfBirth
      const age = dob ? Math.floor((Date.now() - dob.getTime()) / 31557600000) : null

      return {
        id: patient.id,
        appointmentId: appt.id,
        name: `${patient.user.firstName} ${patient.user.lastName}`,
        email: patient.user.email,
        age, gender: patient.gender || 'Unknown',
        bloodType: patient.bloodType || 'Unknown',
        time: appt.scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: appt.status,
        reason: appt.reason || 'General Consultation',
        vitals: {
          hr: latestVitals?.hr ? `${latestVitals.hr} bpm` : 'Not recorded',
          bp: latestVitals?.bp ? `${latestVitals.bp} mmHg` : 'Not recorded',
          temp: latestVitals?.temp ? `${latestVitals.temp}°F` : 'Not recorded',
          spo2: latestVitals?.spo2 ? `${latestVitals.spo2}%` : 'Not recorded',
          weight: latestVitals?.weight ? `${latestVitals.weight} kg` : 'Not recorded',
        },
        triage: {
          chiefComplaint: latestDiagnosis?.chiefComplaint || 'No complaint on record',
          severity: latestDiagnosis?.severity || 1,
          duration: latestDiagnosis?.duration || 'Unknown',
          symptoms: safeParseStringArray(latestDiagnosis?.associatedSymptoms),
          aiSuggestion: latestDiagnosis?.aiSuggestion || null,
        },
        notes: latestDiagnosis?.doctorNotes || '',
        prescriptions: patient.prescriptions.map(p => ({ id: p.id, name: p.medicationName, dosage: p.dosage, frequency: p.frequency })),
        labs: patient.labReports.map(l => ({ id: l.id, name: l.reportName, date: l.datePerformed.toLocaleDateString(), status: l.status })),
      }
    })

    res.json(queue)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch doctor queue' })
  }
})

// GET /api/clinical/doctors
router.get('/doctors', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const doctors = await prisma.doctorProfile.findMany({
      include: { user: { select: { firstName: true, lastName: true } } }
    })
    res.json(doctors.map(d => ({
      id: d.id,
      name: `Dr. ${d.user.firstName} ${d.user.lastName}`,
      specialty: d.specialty
    })))
  } catch {
    res.status(500).json({ error: 'Failed to fetch doctors' })
  }
})

// POST /api/clinical/patient/appointments
router.post('/patient/appointments', requireAuth, requireRole(['PATIENT']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const patientProfile = await prisma.patientProfile.findUnique({ where: { userId: req.user!.id } })
    if (!patientProfile) { res.status(404).json({ error: 'Patient profile not found' }); return }
    
    const { doctorId, date, time, reason } = req.body

    // Convert date + time to ISO DateTime and reject invalid or past dates
    const scheduledAt = new Date(`${String(date || '')}T${String(time || '')}:00`)
    if (!doctorId || Number.isNaN(scheduledAt.getTime())) {
      res.status(400).json({ error: 'Valid doctorId, date, and time are required' })
      return
    }
    if (scheduledAt.getTime() < Date.now() - 60_000) {
      res.status(400).json({ error: 'Appointment date and time must be in the future' })
      return
    }
    
    const appt = await prisma.appointment.create({
      data: {
        patientId: patientProfile.id,
        doctorId,
        scheduledAt,
        reason,
        status: 'SCHEDULED',
        location: 'Main Clinic'
      }
    })
    await logAudit(req, req.user!.id, 'BOOK_APPOINTMENT', `appointment:${appt.id}`, { doctorId })
    res.json({ success: true, appointment: appt })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to book appointment' })
  }
})

// POST /api/clinical/patient/vitals
router.post('/patient/vitals', requireAuth, requireRole(['PATIENT']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const patientProfile = await prisma.patientProfile.findUnique({ where: { userId: req.user!.id } })
    if (!patientProfile) { res.status(404).json({ error: 'Patient profile not found' }); return }
    
    // Store vitals in the dedicated VitalSign table (keeps LabReport clean)
    const vital = await prisma.vitalSign.create({
      data: {
        patientId: patientProfile.id,
        hr: sanitizeVital(req.body?.hr),
        bp: sanitizeVital(req.body?.bp),
        spo2: sanitizeVital(req.body?.spo2),
        temp: sanitizeVital(req.body?.temp),
        weight: sanitizeVital(req.body?.weight),
      },
    })
    await logAudit(req, req.user!.id, 'LOG_VITALS', `vitalSign:${vital.id}`)
    res.json({ success: true, vital })
  } catch {
    res.status(500).json({ error: 'Failed to log vitals' })
  }
})

// POST /api/clinical/patient/prescriptions/:id/refill — enforces ownership check to prevent IDOR
router.post('/patient/prescriptions/:id/refill', requireAuth, requireRole(['PATIENT']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const patientProfile = await prisma.patientProfile.findUnique({ where: { userId: req.user!.id } })
    if (!patientProfile) {
      res.status(404).json({ error: 'Patient profile not found' })
      return
    }

    const prescriptionId = req.params.id as string
    const existing = await prisma.prescription.findFirst({
      where: { id: prescriptionId, patientId: patientProfile.id },
      select: { id: true },
    })
    if (!existing) {
      res.status(404).json({ error: 'Prescription not found' })
      return
    }

    await prisma.prescription.update({
      where: { id: existing.id },
      data: { notes: 'REFILL_REQUESTED' },
    })
    await logAudit(req, req.user!.id, 'REQUEST_REFILL', `prescription:${existing.id}`)
    res.json({ success: true })
  } catch {
    res.status(500).json({ error: 'Failed to request refill' })
  }
})

// GET /api/clinical/patient/dashboard
router.get('/patient/dashboard', requireAuth, requireRole(['PATIENT', 'ADMIN']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const patientProfile = await prisma.patientProfile.findUnique({
      where: { userId: req.user!.id },
      include: {
        appointments: {
          include: { doctor: { include: { user: { select: { firstName: true, lastName: true } } } } },
          where: { status: { in: ['SCHEDULED', 'IN_PROGRESS'] } },
          orderBy: { scheduledAt: 'asc' },
          take: 3
        },
        labReports: { orderBy: { datePerformed: 'desc' }, take: 4 },
        vitalSigns: { orderBy: { recordedAt: 'desc' }, take: 1 },
        prescriptions: { where: { isActive: true }, take: 3 }
      }
    })

    if (!patientProfile) { res.status(404).json({ error: 'Patient profile not found' }); return }

    const currentVitals = patientProfile.vitalSigns[0] || { hr: null, bp: null, spo2: null, temp: null }

    const dob = patientProfile.dateOfBirth
    const age = dob ? Math.floor((Date.now() - dob.getTime()) / 31557600000) : null

    res.json({
      vitals: [
        { label: 'Heart Rate', value: currentVitals.hr || '72', unit: 'bpm', status: 'normal', icon: 'heart' },
        { label: 'Blood Pressure', value: currentVitals.bp || '120/80', unit: 'mmHg', status: 'normal', icon: 'activity' },
        { label: 'SpO2', value: currentVitals.spo2 || '98', unit: '%', status: 'normal', icon: 'droplets' },
        { label: 'Temperature', value: currentVitals.temp || '98.6', unit: '°F', status: 'normal', icon: 'thermometer' }
      ],
      appointments: patientProfile.appointments.map(a => ({
        id: a.id,
        doctor: `Dr. ${a.doctor.user.firstName} ${a.doctor.user.lastName}`,
        specialty: a.doctor.specialty,
        date: a.scheduledAt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        time: a.scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: a.status,
        location: a.location || 'Main Clinic, Room 204'
      })),
      labs: patientProfile.labReports.map(l => ({
        id: l.id,
        name: l.reportName,
        date: l.datePerformed.toLocaleDateString(),
        status: l.status,
        category: l.category || 'General'
      })),
      prescriptions: patientProfile.prescriptions.map(p => ({
        id: p.id,
        name: p.medicationName,
        dosage: p.dosage,
        frequency: p.frequency,
        refillRequested: p.notes === 'REFILL_REQUESTED'
      })),
      profile: {
        age: age,
        bloodType: patientProfile.bloodType,
        allergies: patientProfile.allergies,
        medicalHistory: patientProfile.medicalHistory
      }
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch patient dashboard' })
  }
})

export default router
