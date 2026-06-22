import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

// Initialize Upstash Redis only if keys are present (safe fallback for local dev)
const redis = process.env.UPSTASH_REDIS_REST_URL
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null

// Define Rate Limiters
// AI Limit: 10 requests per 10 seconds per IP
const aiRateLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, '10 s'),
      analytics: true,
    })
  : null

// Billing Limit: 5 requests per 1 minute per IP (prevent card testing)
const billingRateLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, '1 m'),
      analytics: true,
    })
  : null

export async function middleware(request: NextRequest) {
  const ip = (request as any).ip || request.headers.get('x-forwarded-for') || '127.0.0.1'
  const path = request.nextUrl.pathname

  // Apply Security Headers to all requests
  const response = NextResponse.next()
  
  response.headers.set('X-DNS-Prefetch-Control', 'on')
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin')

  // Apply Rate Limiting to specific high-risk API paths
  if (path.startsWith('/api/ai/')) {
    if (aiRateLimiter) {
      const { success, limit, reset, remaining } = await aiRateLimiter.limit(ip)
      response.headers.set('X-RateLimit-Limit', limit.toString())
      response.headers.set('X-RateLimit-Remaining', remaining.toString())
      response.headers.set('X-RateLimit-Reset', reset.toString())
      
      if (!success) {
        return new NextResponse(JSON.stringify({ error: 'Too many AI requests. Please wait a moment.' }), {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': limit.toString(),
            'X-RateLimit-Remaining': remaining.toString(),
            'X-RateLimit-Reset': reset.toString()
          }
        })
      }
    }
  }

  if (path.startsWith('/api/billing/')) {
    if (billingRateLimiter) {
      const { success } = await billingRateLimiter.limit(ip)
      if (!success) {
        return new NextResponse(JSON.stringify({ error: 'Too many billing attempts. Try again later.' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' }
        })
      }
    }
  }

  return response
}

export const config = {
  matcher: [
    // Match all API routes except auth
    '/api/ai/:path*',
    '/api/billing/:path*',
    // Match root to apply security headers
    '/(.*)',
  ],
}