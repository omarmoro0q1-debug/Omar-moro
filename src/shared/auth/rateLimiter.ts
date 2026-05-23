/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Rate Limiting Service
 * Protects API from abuse and ensures fair usage
 */

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // milliseconds
  keyGenerator: (req: any) => string;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store (use Redis in production)
const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Create rate limiter middleware
 */
export function createRateLimiter(config: RateLimitConfig) {
  const { maxRequests, windowMs, keyGenerator } = config;

  return function rateLimiter(req: any, res: any, next: any) {
    const key = keyGenerator(req);
    const now = Date.now();

    // Get or create rate limit entry
    let entry = rateLimitStore.get(key);

    // Reset if window has passed
    if (!entry || now > entry.resetTime) {
      entry = {
        count: 0,
        resetTime: now + windowMs,
      };
      rateLimitStore.set(key, entry);
    }

    // Check if limit exceeded
    if (entry.count >= maxRequests) {
      const retryAfter = Math.ceil((entry.resetTime - now) / 1000);
      res.set('Retry-After', retryAfter.toString());
      res.set('X-RateLimit-Limit', maxRequests.toString());
      res.set('X-RateLimit-Remaining', '0');
      res.set('X-RateLimit-Reset', entry.resetTime.toString());

      return res.status(429).json({
        success: false,
        error: `Rate limit exceeded. Retry after ${retryAfter} seconds.`,
        retryAfter,
      });
    }

    // Increment counter
    entry.count++;

    // Set rate limit headers
    res.set('X-RateLimit-Limit', maxRequests.toString());
    res.set('X-RateLimit-Remaining', (maxRequests - entry.count).toString());
    res.set('X-RateLimit-Reset', entry.resetTime.toString());

    next();
  };
}

/**
 * Predefined rate limit configs
 */
export const RATE_LIMITS = {
  // General API endpoint - 100 requests per 15 minutes per user
  DEFAULT: {
    maxRequests: 100,
    windowMs: 15 * 60 * 1000,
    keyGenerator: (req: any) => req.user?.id || req.ip,
  },

  // Strict limit for financial transactions - 20 per hour
  FINANCIAL: {
    maxRequests: 20,
    windowMs: 60 * 60 * 1000,
    keyGenerator: (req: any) => req.user?.id || req.ip,
  },

  // Authentication endpoints - 5 attempts per 15 minutes
  AUTH: {
    maxRequests: 5,
    windowMs: 15 * 60 * 1000,
    keyGenerator: (req: any) => req.ip,
  },

  // Report generation - 10 per hour
  REPORTS: {
    maxRequests: 10,
    windowMs: 60 * 60 * 1000,
    keyGenerator: (req: any) => req.user?.id || req.ip,
  },
};
