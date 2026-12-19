import { Router, Response } from 'express'
import { logAudit } from '../audit'
import { prisma } from '../db'
import { requireAuth, requireRole, AuthRequest } from '../middleware/auth'

const router = Router()

const SAFE_USER_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
}

// GET /api/admin/dashboard
router.get('/dashboard', requireAuth, requireRole(['ADMIN']), async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [totalUsers, totalPatients, totalDoctors, totalAdmins, totalAppointments, totalPrescriptions, totalLabs, users] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: 'PATIENT' } }),
        prisma.user.count({ where: { role: 'DOCTOR' } }),
        prisma.user.count({ where: { role: 'ADMIN' } }),
        prisma.appointment.count(),
        prisma.prescription.count(),
        prisma.labReport.count(),
        prisma.user.findMany({
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
      ])

    res.json({
      stats: {
        totalUsers,
        totalPatients,
        totalDoctors,
        totalAdmins,
        totalAppointments,
        totalPrescriptions,
        totalLabs,
      },
      users,
    })
  } catch (e) {
    console.error('[admin/dashboard] failed:', e instanceof Error ? e.message : 'unknown error')
    res.status(500).json({ error: 'Failed to fetch admin dashboard' })
  }
})

// GET /api/admin/users/:id/details — explicitly excludes passwordHash on user and nested relations
router.get('/users/:id/details', requireAuth, requireRole(['ADMIN']), async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id as string },
      select: {
        ...SAFE_USER_SELECT,
        patientProfile: {
          include: {
            appointments: {
              include: {
                doctor: { include: { user: { select: SAFE_USER_SELECT } } },
              },
              orderBy: { scheduledAt: 'desc' },
            },
            prescriptions: {
              include: {
                doctor: { include: { user: { select: SAFE_USER_SELECT } } },
              },
              orderBy: { createdAt: 'desc' },
            },
            labReports: { orderBy: { datePerformed: 'desc' } },
          },
        },
        doctorProfile: {
          include: {
            appointments: {
              include: {
                patient: { include: { user: { select: SAFE_USER_SELECT } } },
              },
              orderBy: { scheduledAt: 'desc' },
            },
          },
        },
      },
    })

    if (!user) {
      res.status(404).json({ error: 'User not found' })
      return
    }

    await logAudit(req, req.user!.id, 'ADMIN_VIEW_USER', `user:${user.id}`)
    res.json({ success: true, data: user })
  } catch (e) {
    console.error('[admin/user-details] failed:', e instanceof Error ? e.message : 'unknown error')
    res.status(500).json({ error: 'Failed to fetch user details' })
  }
})

export default router
