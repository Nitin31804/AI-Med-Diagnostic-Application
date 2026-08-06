import { Router, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { requireAuth, requireRole, AuthRequest } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

// GET /api/admin/dashboard
router.get('/dashboard', requireAuth, requireRole(['ADMIN']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const totalUsers = await prisma.user.count()
    const totalPatients = await prisma.user.count({ where: { role: 'PATIENT' } })
    const totalDoctors = await prisma.user.count({ where: { role: 'DOCTOR' } })
    const totalAdmins = await prisma.user.count({ where: { role: 'ADMIN' } })
    
    const totalAppointments = await prisma.appointment.count()
    const totalPrescriptions = await prisma.prescription.count()
    const totalLabs = await prisma.labReport.count()

    const users = await prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    })

    res.json({
      stats: {
        totalUsers,
        totalPatients,
        totalDoctors,
        totalAdmins,
        totalAppointments,
        totalPrescriptions,
        totalLabs
      },
      users
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch admin dashboard' })
  }
})

// GET /api/admin/users/:id/details
router.get('/users/:id/details', requireAuth, requireRole(['ADMIN']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id as string },
      include: {
        patientProfile: {
          include: {
            appointments: { include: { doctor: { include: { user: true } } }, orderBy: { scheduledAt: 'desc' } },
            prescriptions: { include: { doctor: { include: { user: true } } }, orderBy: { createdAt: 'desc' } },
            labReports: { orderBy: { datePerformed: 'desc' } }
          }
        },
        doctorProfile: {
          include: {
            appointments: { include: { patient: { include: { user: true } } }, orderBy: { scheduledAt: 'desc' } }
          }
        }
      }
    })

    if (!user) {
      res.status(404).json({ error: 'User not found' })
      return
    }

    res.json({ success: true, data: user })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch user details' })
  }
})

export default router
