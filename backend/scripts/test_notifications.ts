import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log("Creating test notifications...")

  const users = await prisma.user.findMany()

  for (const user of users) {
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Test Notification",
        message: "This is a test notification to verify the bell UI is working properly.",
        type: "INFO"
      }
    })
    
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Urgent Appointment",
        message: "You have an appointment today at 2:00 PM.",
        type: "URGENT"
      }
    })
  }

  console.log("✅ Successfully created 2 test notifications for all users.")
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
