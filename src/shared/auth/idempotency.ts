/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Idempotency Service
 * Ensures safe retry of financial transactions
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface IdempotencyKey {
  key: string;
  response: any;
  createdAt: Date;
}

/**
 * Check if request is duplicate using idempotency key
 */
export async function checkIdempotencyKey(key: string): Promise<any | null> {
  try {
    const existing = await prisma.idempotencyKey.findUnique({
      where: { key },
    });
    return existing ? { isDuplicate: true, key: existing.key } : null;
  } catch (error) {
    console.error('Error checking idempotency key:', error);
    return null;
  }
}

/**
 * Store idempotency key after successful request
 */
export async function storeIdempotencyKey(key: string): Promise<void> {
  try {
    await prisma.idempotencyKey.create({
      data: { key },
    });
  } catch (error) {
    // Ignore if key already exists (race condition)
    if ((error as any).code !== 'P2002') {
      console.error('Error storing idempotency key:', error);
    }
  }
}

/**
 * Middleware for idempotency check
 */
export function idempotencyMiddleware(req: any, res: any, next: any) {
  const idempotencyKey = req.header('Idempotency-Key');

  // Only check for POST, PUT, DELETE (state-changing operations)
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    if (!idempotencyKey) {
      return res.status(400).json({
        success: false,
        error: 'Idempotency-Key header is required for state-changing operations',
      });
    }

    req.idempotencyKey = idempotencyKey;
  }

  next();
}
