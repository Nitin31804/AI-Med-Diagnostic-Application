import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import authRoutes from './routes/auth'
import clinicalRoutes from './routes/clinical'
import aiRoutes from './routes/ai'
import adminRoutes from './routes/admin'
import notificationRoutes from './routes/notifications'
import { startCronJobs } from './cron/appointmentReminders'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({
  origin: true,
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'AetherMed Pro Backend', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/clinical', clinicalRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/notifications', notificationRoutes)

app.listen(PORT, () => {
  console.log(`🏥 AetherMed Pro Backend running on http://localhost:${PORT}`)
  startCronJobs()
})
