import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'

dotenv.config()

import { ALLOWED_ORIGINS } from './config'
import { createRateLimiter } from './middleware/rateLimit'
import authRoutes from './routes/auth'
import clinicalRoutes from './routes/clinical'
import aiRoutes from './routes/ai'
import adminRoutes from './routes/admin'
import notificationRoutes from './routes/notifications'
import { startCronJobs } from './cron/appointmentReminders'

const app = express()
const PORT = process.env.PORT || 3001

app.set('trust proxy', 1)
app.disable('x-powered-by')

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=(), payment=()')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
  )
  next()
})

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true)
      return
    }
    callback(new Error('Origin not allowed by CORS'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'AetherMed Pro Backend', timestamp: new Date().toISOString() })
})

app.use('/api/auth', createRateLimiter('auth', 20), authRoutes)
app.use('/api/ai', createRateLimiter('ai', 10), aiRoutes)
app.use('/api/clinical', createRateLimiter('api', 120), clinicalRoutes)
app.use('/api/admin', createRateLimiter('api', 120), adminRoutes)
app.use('/api/notifications', createRateLimiter('api', 120), notificationRoutes)

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err?.message === 'Origin not allowed by CORS') {
    res.status(403).json({ error: 'CORS origin denied' })
    return
  }
  res.status(500).json({ error: 'Internal server error' })
})

if (process.env.NO_LISTEN !== '1') {
  app.listen(PORT, () => {
    console.log(`AetherMed Pro Backend running on http://localhost:${PORT}`)
    startCronJobs()
  })
}

export default app
