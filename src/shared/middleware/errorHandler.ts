/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Backend Error Handling Middleware
 */

import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError, DatabaseError, ErrorLogger } from '../errors';
import { createApiResponse } from '../utils';

/**
 * Global error handler middleware
 */
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  ErrorLogger.log(err, req.path);

  // Handle known errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(createApiResponse(false, null, err.message));
  }

  // Handle Prisma errors
  if (err.code === 'P2002') {
    // Unique constraint violation
    const field = err.meta?.target?.[0] || 'field';
    return res.status(409).json(
      createApiResponse(false, null, `A record with this ${field} already exists`)
    );
  }

  if (err.code === 'P2025') {
    // Record not found
    return res.status(404).json(createApiResponse(false, null, 'Record not found'));
  }

  // Handle JSON parsing errors
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json(createApiResponse(false, null, 'Invalid JSON'));
  }

  // Default error response
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;

  res.status(statusCode).json(createApiResponse(false, null, message));
}

/**
 * Async route wrapper - catches errors in async handlers
 */
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Validation middleware factory
 */
export function validateRequest(schema: any) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = schema.parse(req.body);
      req.body = validated;
      next();
    } catch (error: any) {
      const details: Record<string, string> = {};
      error.errors?.forEach((err: any) => {
        const path = err.path.join('.');
        details[path] = err.message;
      });
      throw new ValidationError('Request validation failed', details);
    }
  };
}
