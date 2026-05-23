/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Authentication & Authorization Service
 * The fortress protecting the financial system
 */

import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { AuthenticationError, AuthorizationError, ValidationError } from '../errors';

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRY = '24h';
const BCRYPT_ROUNDS = 12;

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

/**
 * Hash password with bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Verify password against hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate JWT token
 */
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
  });
}

/**
 * Verify and decode JWT token
 */
export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded as TokenPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AuthenticationError('Token has expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AuthenticationError('Invalid token');
    }
    throw new AuthenticationError('Token verification failed');
  }
}

/**
 * User authentication - Login
 */
export async function authenticate(email: string, password: string) {
  if (!email || !password) {
    throw new ValidationError('Email and password are required');
  }

  // Find user (this assumes a User model in Prisma)
  // TODO: Implement User model in schema
  /*
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AuthenticationError('Invalid credentials');
  }

  const passwordValid = await verifyPassword(password, user.password);
  if (!passwordValid) {
    throw new AuthenticationError('Invalid credentials');
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return { token, user: { id: user.id, email: user.email, role: user.role } };
  */

  // Placeholder until User model is added
  throw new Error('User authentication not yet implemented');
}

/**
 * Check if user has required role
 */
export function hasRole(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}

/**
 * Check if user has permission for action
 */
export function hasPermission(userRole: string, resource: string, action: string): boolean {
  const permissions: Record<string, Record<string, string[]>> = {
    admin: {
      entities: ['create', 'read', 'update', 'delete'],
      projects: ['create', 'read', 'update', 'delete'],
      ledger: ['create', 'read', 'update', 'delete', 'reverse'],
      reports: ['read'],
      users: ['create', 'read', 'update', 'delete'],
    },
    accountant: {
      entities: ['read'],
      projects: ['read'],
      ledger: ['create', 'read', 'update'],
      reports: ['read'],
    },
    auditor: {
      entities: ['read'],
      projects: ['read'],
      ledger: ['read'],
      reports: ['read'],
    },
    user: {
      entities: ['read'],
      projects: ['read'],
      ledger: ['read'],
      reports: ['read'],
    },
  };

  const userPermissions = permissions[userRole] || {};
  const resourcePermissions = userPermissions[resource] || [];

  return resourcePermissions.includes(action);
}
