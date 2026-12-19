import type { Request, Response, NextFunction } from 'express'

const buckets = new Map<string, number[]>()

export function createRateLimiter(name: string, maxRequests: number, windowMs = 60_000) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || 'local'
    const key = `${name}:${ip}`
    const now = Date.now()
    const recent = (buckets.get(key) || []).filter((ts) => now - ts < windowMs)
    if (recent.length >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' })
      return
    }
    recent.push(now)
    buckets.set(key, recent)
    if (buckets.size > 10_000) buckets.clear()
    next()
  }
}
