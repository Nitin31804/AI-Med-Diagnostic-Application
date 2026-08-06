import cron from 'node-cron'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Run every hour to catch newly scheduled appointments dynamically
// Note: In production, you might want to run this at midnight, or track which reminders were already sent.
export const startCronJobs = () => {
  console.log("🕒 Initializing Cron Jobs...")

  cron.schedule('0 * * * *', async () => {
    console.log("Running hourly appointment reminder check...")
    try {
      const now = new Date()
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
      
      // Get Start and End of tomorrow
      const startOfTomorrow = new Date(tomorrow)
      startOfTomorrow.setHours(0, 0, 0, 0)
      const endOfTomorrow = new Date(tomorrow)
      endOfTomorrow.setHours(23, 59, 59, 999)

      // Get Start and End of today
      const startOfToday = new Date(now)
      startOfToday.setHours(0, 0, 0, 0)
      const endOfToday = new Date(now)
      endOfToday.setHours(23, 59, 59, 999)

      // Find appointments exactly 1 day away
      const upcomingAppointments = await prisma.appointment.findMany({
        where: {
          scheduledAt: { gte: startOfTomorrow, lte: endOfTomorrow },
          status: 'SCHEDULED'
        },
        include: { doctor: { include: { user: true } }, patient: { include: { user: true } } }
      })

      for (const appt of upcomingAppointments) {
        // Send to Patient
        await createNotificationIfNotExists(
          appt.patient.userId,
          `Appointment Reminder`,
          `You have an upcoming appointment with Dr. ${appt.doctor.user.lastName} tomorrow at ${appt.scheduledAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}.`,
          'INFO'
        )
        // Send to Doctor
        await createNotificationIfNotExists(
          appt.doctor.userId,
          `Upcoming Appointment`,
          `You have an appointment with ${appt.patient.user.firstName} ${appt.patient.user.lastName} tomorrow at ${appt.scheduledAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}.`,
          'INFO'
        )
      }

      // Find appointments for TODAY
      const todayAppointments = await prisma.appointment.findMany({
        where: {
          scheduledAt: { gte: startOfToday, lte: endOfToday },
          status: 'SCHEDULED'
        },
        include: { doctor: { include: { user: true } }, patient: { include: { user: true } } }
      })

      for (const appt of todayAppointments) {
        // Send to Patient
        await createNotificationIfNotExists(
          appt.patient.userId,
          `Appointment Today!`,
          `Reminder: Your appointment with Dr. ${appt.doctor.user.lastName} is today at ${appt.scheduledAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}.`,
          'URGENT'
        )
        // Send to Doctor
        await createNotificationIfNotExists(
          appt.doctor.userId,
          `Appointment Today`,
          `Reminder: You have an appointment with ${appt.patient.user.firstName} ${appt.patient.user.lastName} today at ${appt.scheduledAt.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}.`,
          'URGENT'
        )
      }
      
    } catch (e) {
      console.error("Error in appointment reminder cron job:", e)
    }
  })
}

// Helper to prevent spamming the exact same notification if the cron runs hourly
async function createNotificationIfNotExists(userId: string, title: string, message: string, type: string) {
  const existing = await prisma.notification.findFirst({
    where: { userId, title, message }
  })
  if (!existing) {
    await prisma.notification.create({
      data: { userId, title, message, type }
    })
  }
}
