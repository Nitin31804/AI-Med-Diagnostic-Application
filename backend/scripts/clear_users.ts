import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run clear_users.ts in NODE_ENV=production.')
  }
  if (process.env.CONFIRM_CLEAR_USERS !== 'true') {
    throw new Error('Set CONFIRM_CLEAR_USERS=true to confirm wiping all local database records.')
  }

  console.log('Wiping all local user-associated data...')
  await prisma.auditLog.deleteMany({})
  await prisma.appointment.deleteMany({})
  await prisma.prescription.deleteMany({})
  await prisma.diagnosis.deleteMany({})
  await prisma.labReport.deleteMany({})
  await prisma.patientProfile.deleteMany({})
  await prisma.doctorProfile.deleteMany({})

  const result = await prisma.user.deleteMany({})
  console.log(`Deleted ${result.count} users.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
