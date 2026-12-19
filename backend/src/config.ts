import crypto from 'node:crypto'
import type { Request } from 'express'

export const isProduction = process.env.NODE_ENV === 'production'

function resolveJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim()
  if (configured && configured.length >= 16) {
    return configured
  }
  if (isProduction) {
    throw new Error('JWT_SECRET environment variable (min 16 chars) is required in production.')
  }
  const ephemeral = crypto.randomBytes(32).toString('hex')
  console.warn('[security] JWT_SECRET not set — using an ephemeral random secret for this dev session.')
  return ephemeral
}

export const JWT_SECRET = resolveJwtSecret()

export const ALLOWED_ORIGINS = (
  process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:4000,http://127.0.0.1:4000'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

export const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || ''
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite'
export const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434/api/generate'
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.2:1b'

export function isSecureRequest(req: Request): boolean {
  if (process.env.FORCE_SECURE_COOKIE === 'true') return true
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim()
  return Boolean(req.secure || forwardedProto === 'https')
}

export function buildAuthCookieOptions(req: Request) {
  return {
    httpOnly: true,
    secure: isSecureRequest(req),
    sameSite: 'lax' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  }
}
