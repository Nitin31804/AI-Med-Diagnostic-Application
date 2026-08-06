import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log("Wiping all user-associated data...")
  await prisma.auditLog.deleteMany({})
  await prisma.appointment.deleteMany({})
  await prisma.prescription.deleteMany({})
  await prisma.diagnosis.deleteMany({})
  await prisma.labReport.deleteMany({})
  await prisma.patientProfile.deleteMany({})
  await prisma.doctorProfile.deleteMany({})
  
  const result = await prisma.user.deleteMany({})
  console.log(`✅ Successfully deleted ${result.count} users.`)
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
