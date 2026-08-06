import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log("Adding demo doctor and demo patient...")

  const passwordHash = await bcrypt.hash('password123', 10)

  // Demo Doctor
  await prisma.user.create({
    data: {
      email: 'dr.demo@aethermed.com',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Demo',
      role: 'DOCTOR',
      doctorProfile: {
        create: {
          specialty: 'Cardiology',
          licenseNumber: 'MD-12345-DEMO',
          department: 'Cardiovascular',
          experience: 12,
          rating: 4.9,
          available: true
        }
      }
    }
  })

  // Demo Patient
  await prisma.user.create({
    data: {
      email: 'patient.demo@example.com',
      passwordHash,
      firstName: 'John',
      lastName: 'Doe',
      role: 'PATIENT',
      patientProfile: {
        create: {
          bloodType: 'O+',
          allergies: 'Penicillin, Peanuts',
          medicalHistory: 'Hypertension, Asthma',
          phone: '+1-555-0199',
          gender: 'Male'
        }
      }
    }
  })

  console.log("✅ Successfully created demo doctor and patient.")
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
