const assert = require('node:assert/strict')
const { execSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const test = require('node:test')

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aimed-test-'))
const dbPath = path.join(tmpDir, 'test.db')
process.env.DATABASE_URL = `file:${dbPath}`
process.env.JWT_SECRET = 'integration-test-jwt-secret-0123456789'
process.env.CORS_ORIGINS = 'http://localhost:4000'
process.env.NODE_ENV = 'test'
process.env.NO_LISTEN = '1'
process.env.GEMINI_API_KEY = ''

// Push schema cleanly into the isolated temp SQLite database before loading the app
execSync('npx prisma db push --skip-generate', {
  cwd: path.resolve(__dirname, '..'),
  env: { ...process.env },
  stdio: 'ignore',
})

const app = require('../dist/index').default
const { prisma } = require('../dist/db')

let server
let baseUrl

function extractCookie(res) {
  const list = res.headers.getSetCookie?.() || []
  return list.map((c) => c.split(';')[0]).join('; ')
}

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      baseUrl = `http://127.0.0.1:${addr.port}`
      resolve()
    })
  })
})

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve))
  await prisma.$disconnect()
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

test('health endpoint sets security headers and CORS rejects disallowed origins', async () => {
  const res = await fetch(`${baseUrl}/health`)
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(res.headers.get('x-frame-options'), 'DENY')
  assert.equal(res.headers.get('x-powered-by'), null)
  assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"))

  const badCors = await fetch(`${baseUrl}/health`, {
    headers: { Origin: 'https://evil.example.com' },
  })
  assert.equal(badCors.status, 403)
})

test('public registration blocks role escalation, validates password/email, and records audit logs', async () => {
  const weak = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'weak@example.com',
      password: '123',
      firstName: 'Weak',
      lastName: 'User',
    }),
  })
  assert.equal(weak.status, 400)

  const escalate = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'alice@example.com',
      password: 'Password123!',
      firstName: 'Alice',
      lastName: 'Patient',
      role: 'ADMIN',
    }),
  })
  assert.equal(escalate.status, 201)
  const data = await escalate.json()
  assert.equal(data.user.role, 'PATIENT')
  assert.equal('passwordHash' in data.user, false)

  const dup = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'alice@example.com',
      password: 'Password123!',
      firstName: 'Alice',
      lastName: 'Dup',
    }),
  })
  assert.equal(dup.status, 409)

  const audits = await prisma.auditLog.findMany({ where: { userId: data.user.id } })
  assert.ok(audits.some((a) => a.action === 'REGISTER'))
})

test('RBAC, passwordHash redaction, prescription refill IDOR, and appointment validation work', async () => {
  // Register patient B
  const bobRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'bob@example.com',
      password: 'Password123!',
      firstName: 'Bob',
      lastName: 'Patient',
    }),
  })
  const bobCookie = extractCookie(bobRes)

  // Patient cannot access doctor queue
  const queueRes = await fetch(`${baseUrl}/api/clinical/doctor/queue`, {
    headers: { Cookie: bobCookie },
  })
  assert.equal(queueRes.status, 403)

  // Create Alice's doctor & prescription directly via Prisma
  const aliceUser = await prisma.user.findUnique({
    where: { email: 'alice@example.com' },
    include: { patientProfile: true },
  })
  const docUser = await prisma.user.create({
    data: {
      email: 'doc@example.com',
      passwordHash: 'seeded-hash-placeholder',
      firstName: 'Jane',
      lastName: 'Doctor',
      role: 'DOCTOR',
      doctorProfile: { create: { specialty: 'General', licenseNumber: 'LIC-TEST-1' } },
    },
    include: { doctorProfile: true },
  })
  const rx = await prisma.prescription.create({
    data: {
      patientId: aliceUser.patientProfile.id,
      doctorId: docUser.doctorProfile.id,
      medicationName: 'Amoxicillin',
      dosage: '500mg',
      frequency: 'Twice daily',
    },
  })

  // IDOR: Bob tries to refill Alice's prescription -> 404
  const idor = await fetch(`${baseUrl}/api/clinical/patient/prescriptions/${rx.id}/refill`, {
    method: 'POST',
    headers: { Cookie: bobCookie },
  })
  assert.equal(idor.status, 404)

  // Past appointment date -> 400
  const pastAppt = await fetch(`${baseUrl}/api/clinical/patient/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: bobCookie },
    body: JSON.stringify({
      doctorId: docUser.doctorProfile.id,
      date: '2020-01-01',
      time: '10:00',
      reason: 'Checkup',
    }),
  })
  assert.equal(pastAppt.status, 400)

  // Admin details must never expose passwordHash
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      passwordHash: await require('bcryptjs').hash('AdminPass123!', 10),
      firstName: 'Sys',
      lastName: 'Admin',
      role: 'ADMIN',
    },
  })
  const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: adminUser.email, password: 'AdminPass123!' }),
  })
  const adminCookie = extractCookie(adminLogin)
  const detailsRes = await fetch(`${baseUrl}/api/admin/users/${aliceUser.id}/details`, {
    headers: { Cookie: adminCookie },
  })
  assert.equal(detailsRes.status, 200)
  const detailsRaw = await detailsRes.text()
  assert.equal(detailsRaw.includes('passwordHash'), false)

  // AI endpoint requires auth and validates chiefComplaint
  const unauthAi = await fetch(`${baseUrl}/api/ai/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chiefComplaint: 'headache' }),
  })
  assert.equal(unauthAi.status, 401)

  const emptyAi = await fetch(`${baseUrl}/api/ai/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: bobCookie },
    body: JSON.stringify({ chiefComplaint: '   ' }),
  })
  assert.equal(emptyAi.status, 400)
})
