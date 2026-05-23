/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Error Classes & Error Handling System
 */

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 500,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }

  toJSON() {
    return {
      code: this.code,
      message: this.message,
      statusCode: this.statusCode,
      details: this.details,
      timestamp: new Date().toISOString(),
    };
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super('VALIDATION_ERROR', message, 400, details);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super('AUTHENTICATION_ERROR', message, 401);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super('AUTHORIZATION_ERROR', message, 403);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super('NOT_FOUND', `${resource} not found`, 404);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super('CONFLICT', message, 409);
    this.name = 'ConflictError';
  }
}

export class TransactionError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super('TRANSACTION_ERROR', message, 422, details);
    this.name = 'TransactionError';
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super('DATABASE_ERROR', message, 500);
    this.name = 'DatabaseError';
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfter?: number) {
    super(
      'RATE_LIMIT_EXCEEDED',
      'API request limit exceeded. Please try again later.',
      429,
      retryAfter ? { retryAfter } : undefined
    );
    this.name = 'RateLimitError';
  }
}

/**
 * Error Logger - Centralized error logging
 */
export class ErrorLogger {
  static log(error: unknown, context?: string) {
    const timestamp = new Date().toISOString();
    const errorObj = this.normalizeError(error);

    const logEntry = {
      timestamp,
      context,
      error: errorObj,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A',
      url: typeof window !== 'undefined' ? window.location.href : 'N/A',
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error(`[${timestamp}] ${context || 'Error'}:`, errorObj);
    }

    // In production, send to error tracking service (e.g., Sentry)
    if (process.env.NODE_ENV === 'production') {
      this.sendToTrackingService(logEntry);
    }

    return logEntry;
  }

  private static normalizeError(error: unknown) {
    if (error instanceof AppError) {
      return error.toJSON();
    }
    if (error instanceof Error) {
      return {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    }
    return {
      message: String(error),
      type: typeof error,
    };
  }

  private static sendToTrackingService(logEntry: any) {
    // TODO: Implement Sentry or similar service
    // Example:
    // Sentry.captureException(logEntry.error, { contexts: { app: logEntry } });
    try {
      fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logEntry),
      }).catch(() => {
        // Silently fail if logging service is unavailable
      });
    } catch {}
  }

  static logWarning(message: string, context?: string) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`[WARNING] ${context || 'Warning'}: ${message}`);
    }
  }

  static logInfo(message: string, context?: string) {
    if (process.env.NODE_ENV === 'development') {
      console.info(`[INFO] ${context || 'Info'}: ${message}`);
    }
  }
}
