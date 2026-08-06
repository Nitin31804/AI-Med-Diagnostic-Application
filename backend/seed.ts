import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('password123', 12)

  // Seed Admin
  await prisma.user.upsert({
    where: { email: 'admin@aethermed.com' },
    update: {},
    create: {
      email: 'admin@aethermed.com',
      passwordHash,
      firstName: 'System',
      lastName: 'Admin',
      role: 'ADMIN',
    },
  })

  // Seed Doctor 1
  await prisma.user.upsert({
    where: { email: 'dr.sarah@aethermed.com' },
    update: {},
    create: {
      email: 'dr.sarah@aethermed.com',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Chen',
      role: 'DOCTOR',
      doctorProfile: {
        create: { specialty: 'Neurology', licenseNumber: 'MD-948271' }
      }
    },
  })

  // Seed Doctor 2
  await prisma.user.upsert({
    where: { email: 'dr.marcus@aethermed.com' },
    update: {},
    create: {
      email: 'dr.marcus@aethermed.com',
      passwordHash,
      firstName: 'Marcus',
      lastName: 'Webb',
      role: 'DOCTOR',
      doctorProfile: {
        create: { specialty: 'Cardiology', licenseNumber: 'MD-112349' }
      }
    },
  })

  // Seed Doctor 3
  await prisma.user.upsert({
    where: { email: 'dr.elena@aethermed.com' },
    update: {},
    create: {
      email: 'dr.elena@aethermed.com',
      passwordHash,
      firstName: 'Elena',
      lastName: 'Rostova',
      role: 'DOCTOR',
      doctorProfile: {
        create: { specialty: 'Pediatrics', licenseNumber: 'MD-558291' }
      }
    },
  })

  // Seed Doctor 4
  await prisma.user.upsert({
    where: { email: 'dr.james@aethermed.com' },
    update: {},
    create: {
      email: 'dr.james@aethermed.com',
      passwordHash,
      firstName: 'James',
      lastName: 'Wilson',
      role: 'DOCTOR',
      doctorProfile: {
        create: { specialty: 'Oncology', licenseNumber: 'MD-773412' }
      }
    },
  })

  // Seed Patient
  await prisma.user.upsert({
    where: { email: 'emily@example.com' },
    update: {},
    create: {
      email: 'emily@example.com',
      passwordHash,
      firstName: 'Emily',
      lastName: 'Rodriguez',
      role: 'PATIENT',
      patientProfile: {
        create: {
          bloodType: 'O+',
          gender: 'Female',
          medicalHistory: 'Asthma',
        }
      }
    },
  })

  console.log('✅ Demo accounts seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
