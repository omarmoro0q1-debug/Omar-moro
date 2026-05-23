/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Index - Export all auth services
 */

export {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  authenticate,
  hasRole,
  hasPermission,
} from './authService';
export type { TokenPayload } from './authService';

export { createRateLimiter, RATE_LIMITS } from './rateLimiter';
export type { RateLimitConfig } from './rateLimiter';

export { checkIdempotencyKey, storeIdempotencyKey, idempotencyMiddleware } from './idempotency';
export type { IdempotencyKey } from './idempotency';
