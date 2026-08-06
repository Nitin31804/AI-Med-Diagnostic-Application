import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const email = 'superadmin@aethermed.com'
  const password = 'AetherAdmin2026!'
  
  const existingAdmin = await prisma.user.findUnique({ where: { email } })
  if (existingAdmin) {
    console.log(`Admin ${email} already exists.`)
    process.exit(0)
  }

  const passwordHash = await bcrypt.hash(password, 10)
  
  const newAdmin = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: 'ADMIN',
      firstName: 'Super',
      lastName: 'Admin'
    }
  })

  console.log(`✅ Successfully created new Admin account!`)
  console.log(`ID / Email: ${email}`)
  console.log(`Password:   ${password}`)
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
