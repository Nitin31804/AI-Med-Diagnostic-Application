import { Router, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

// Get all unread notifications for the logged in user
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id, isRead: false },
      orderBy: { createdAt: 'desc' }
    })
    res.json(notifications)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch notifications' })
  }
})

// Mark notification as read
router.put('/:id/read', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string
    // Ensure the notification belongs to the user
    const notification = await prisma.notification.findUnique({ where: { id } })
    if (!notification || notification.userId !== req.user!.id) {
      res.status(404).json({ error: 'Notification not found' })
      return
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    })
    res.json(updated)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to mark notification as read' })
  }
})

export default router
