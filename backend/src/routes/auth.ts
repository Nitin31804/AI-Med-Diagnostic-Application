import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { buildAuthCookieOptions, JWT_SECRET } from '../config'
import { logAudit } from '../audit'
import { prisma } from '../db'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120)
    const password = String(req.body?.password || '')
    const firstName = String(req.body?.firstName || '').trim().slice(0, 80)
    const lastName = String(req.body?.lastName || '').trim().slice(0, 80)

    if (!email || !password || !firstName || !lastName) {
      res.status(400).json({ error: 'All fields are required' })
      return
    }
    if (!EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address' })
      return
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' })
      return
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      res.status(409).json({ error: 'Email already registered' })
      return
    }

    // Public signup always assigns the least-privileged PATIENT role.
    // DOCTOR and ADMIN accounts must be provisioned via seed scripts or an ADMIN-protected flow.
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        role: 'PATIENT',
        patientProfile: { create: {} },
      },
      select: { id: true, email: true, firstName: true, lastName: true, role: true },
    })

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )
    await logAudit(req, user.id, 'REGISTER', `user:${user.id}`)
    res.cookie('token', token, buildAuthCookieOptions(req))
    res.status(201).json({ user })
  } catch (e) {
    console.error('[auth/register] failed:', e instanceof Error ? e.message : 'unknown error')
    res.status(500).json({ error: 'Registration failed' })
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120)
    const password = String(req.body?.password || '')
    if (!email || !password || !EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Valid email and password are required' })
      return
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      res.status(401).json({ error: 'Invalid email or password' })
      return
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    )
    await logAudit(req, user.id, 'LOGIN', `user:${user.id}`)
    res.cookie('token', token, buildAuthCookieOptions(req))
    res.json({ user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role } })
  } catch (e) {
    console.error('[auth/login] failed:', e instanceof Error ? e.message : 'unknown error')
    res.status(500).json({ error: 'Login failed' })
  }
})

router.post('/logout', (req: Request, res: Response) => {
  res.clearCookie('token', { ...buildAuthCookieOptions(req), maxAge: 0 })
  res.json({ message: 'Logged out' })
})

router.get('/me', requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, email: true, firstName: true, lastName: true, role: true },
    })
    res.json({ user })
  } catch {
    res.status(500).json({ error: 'Failed to fetch user' })
  }
})

export default router
