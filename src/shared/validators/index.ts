/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Zod Validation Schemas
 */

import { z } from 'zod';
import {
  ENTITY_TYPES,
  PROJECT_TYPES,
  PHASE_TYPES,
  UNIT_TYPES,
  BOOK_TYPES,
  JOURNAL_CONTEXT_TYPES,
  VALIDATION,
} from '../constants';

// Entity Validation
export const EntitySchema = z.object({
  name: z
    .string()
    .min(VALIDATION.MIN_NAME_LENGTH, 'Name is required')
    .max(VALIDATION.MAX_NAME_LENGTH, `Name must be less than ${VALIDATION.MAX_NAME_LENGTH} characters`),
  phone: z.string().regex(/^\d{7,20}$/, 'Invalid phone number').optional().or(z.literal('')),
  national_id: z.string().optional().or(z.literal('')),
  entity_code: z.string().min(1, 'Entity code is required').max(50),
  type: z.enum(Object.values(ENTITY_TYPES) as [string, ...string[]]),
});

export type EntityInput = z.infer<typeof EntitySchema>;

// Project Validation
export const ProjectSchema = z.object({
  name: z
    .string()
    .min(VALIDATION.MIN_NAME_LENGTH, 'Project name is required')
    .max(VALIDATION.MAX_NAME_LENGTH),
  project_type: z.enum(Object.values(PROJECT_TYPES) as [string, ...string[]]),
  location: z.string().optional().or(z.literal('')),
});

export type ProjectInput = z.infer<typeof ProjectSchema>;

// Phase Validation
export const PhaseSchema = z.object({
  project_id: z.string().uuid('Invalid project ID'),
  name: z.string().min(1, 'Phase name is required').max(VALIDATION.MAX_NAME_LENGTH),
  phase_type: z.enum(Object.values(PHASE_TYPES) as [string, ...string[]]),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
}).refine(
  (data) => !data.start_date || !data.end_date || new Date(data.start_date) <= new Date(data.end_date),
  { message: 'Start date must be before end date', path: ['end_date'] }
);

export type PhaseInput = z.infer<typeof PhaseSchema>;

// Unit Validation
export const UnitSchema = z.object({
  project_id: z.string().uuid('Invalid project ID'),
  unit_code: z.string().min(1, 'Unit code is required').max(50),
  unit_type: z.enum(Object.values(UNIT_TYPES) as [string, ...string[]]),
  finishing_level: z.string().optional().or(z.literal('')),
  base_price: z
    .number()
    .positive('Base price must be positive')
    .refine((val) => val >= VALIDATION.MIN_AMOUNT, `Minimum amount is ${VALIDATION.MIN_AMOUNT}`)
    .refine((val) => val <= VALIDATION.MAX_AMOUNT, `Maximum amount is ${VALIDATION.MAX_AMOUNT}`),
  sale_price: z
    .number()
    .positive('Sale price must be positive')
    .optional(),
});

export type UnitInput = z.infer<typeof UnitSchema>;

// Book (Chart of Accounts) Validation
export const BookSchema = z.object({
  name: z.string().min(1, 'Account name is required').max(VALIDATION.MAX_NAME_LENGTH),
  type: z.enum(Object.values(BOOK_TYPES) as [string, ...string[]]),
});

export type BookInput = z.infer<typeof BookSchema>;

// Book Entry Validation (Individual line in journal)
export const BookEntrySchema = z.object({
  book_id: z.string().uuid('Invalid book ID'),
  amount: z
    .number()
    .refine((val) => val !== 0, 'Amount cannot be zero'),
  entity_id: z.string().uuid('Invalid entity ID').optional().or(z.literal('')),
  project_id: z.string().uuid('Invalid project ID').optional().or(z.literal('')),
  phase_id: z.string().uuid('Invalid phase ID').optional().or(z.literal('')),
  unit_id: z.string().uuid('Invalid unit ID').optional().or(z.literal('')),
});

export type BookEntryInput = z.infer<typeof BookEntrySchema>;

// Journal Entry Validation (Complete transaction)
export const JournalEntrySchema = z.object({
  context_type: z.enum(Object.values(JOURNAL_CONTEXT_TYPES) as [string, ...string[]]),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(VALIDATION.MAX_DESCRIPTION_LENGTH),
  note: z.string().max(VALIDATION.MAX_DESCRIPTION_LENGTH).optional(),
  entries: z
    .array(BookEntrySchema)
    .min(2, 'At least 2 entries required (debit and credit)')
    .refine(
      (entries) => {
        const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
        return Math.abs(total) < 0.001; // Allow for floating point precision
      },
      { message: 'Transaction not balanced. Sum of debit and credit must be zero.' }
    ),
});

export type JournalEntryInput = z.infer<typeof JournalEntrySchema>;

// Auth Validation
export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(50),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  passwordConfirm: z.string(),
}).refine((data) => data.password === data.passwordConfirm, {
  message: 'Passwords do not match',
  path: ['passwordConfirm'],
});

export type RegisterInput = z.infer<typeof RegisterSchema>;

// Utility function to validate and return typed data
export const validateData = async <T>(
  schema: z.ZodSchema,
  data: unknown
): Promise<{ success: true; data: T } | { success: false; errors: z.ZodError }> => {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data as T };
  }
  return { success: false, errors: result.error };
};
