/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Centralized constants - NO MORE MAGIC STRINGS
 */

// API & Server Configuration
export const API_BASE_URL = '/api';
export const API_TIMEOUT = 30000; // 30 seconds
export const API_RETRY_ATTEMPTS = 3;
export const API_RETRY_DELAY = 1000; // 1 second

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Entity Types
export const ENTITY_TYPES = {
  PARTNER: 'partner',
  CONTRACTOR: 'contractor',
  SUPPLIER: 'supplier',
  CUSTOMER: 'customer',
  EMPLOYEE: 'employee',
  OTHER: 'other',
} as const;

// Project Types
export const PROJECT_TYPES = {
  FULL_DEVELOPMENT: 'full_dev',
  FINISHING_ONLY: 'finishing_only',
  EXCAVATION: 'excavation',
  JOINT_VENTURE: 'joint_venture',
  OTHER: 'other',
} as const;

// Phase Types
export const PHASE_TYPES = {
  PLANNING: 'planning',
  DESIGN: 'design',
  FOUNDATION: 'foundation',
  STRUCTURE: 'structure',
  FINISHING: 'finishing',
  DELIVERY: 'delivery',
} as const;

// Unit Types
export const UNIT_TYPES = {
  APARTMENT: 'apartment',
  SHOP: 'shop',
  GARAGE: 'garage',
  LAND: 'land',
  OFFICE: 'office',
  WAREHOUSE: 'warehouse',
} as const;

// Book (Account) Types
export const BOOK_TYPES = {
  ASSET: 'Asset',
  LIABILITY: 'Liability',
  EQUITY: 'Equity',
  REVENUE: 'Revenue',
  EXPENSE: 'Expense',
} as const;

// Journal Entry Context Types
export const JOURNAL_CONTEXT_TYPES = {
  INVOICE: 'invoice',
  PAYMENT: 'payment',
  SALE: 'sale',
  MATERIAL: 'material',
  LABOR: 'labor',
  UTILITY: 'utility',
  EQUITY: 'equity',
  TRANSFER: 'transfer',
  ADJUSTMENT: 'adjustment',
  OTHER: 'other',
} as const;

// Entity Roles
export const ENTITY_ROLES = {
  CONTRACTOR: 'contractor',
  PARTNER: 'partner',
  SUPPLIER: 'supplier',
  AUDITOR: 'auditor',
  MANAGER: 'manager',
} as const;

// User Roles (for RBAC)
export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  ACCOUNTANT: 'accountant',
  AUDITOR: 'auditor',
  USER: 'user',
} as const;

// Unit Status
export const UNIT_STATUS = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  SOLD: 'sold',
  RENTED: 'rented',
} as const;

// Phase Status
export const PHASE_STATUS = {
  ACTIVE: 'active',
  CLOSED: 'closed',
  ON_HOLD: 'on_hold',
  COMPLETED: 'completed',
} as const;

// Colors for UI (Tailwind Classes)
export const COLORS = {
  PRIMARY: 'indigo',
  SUCCESS: 'emerald',
  DANGER: 'red',
  WARNING: 'orange',
  NEUTRAL: 'slate',
  INFO: 'blue',
} as const;

export const TAILWIND_COLORS = {
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
  indigo: {
    50: '#eef2ff',
    600: '#4f46e5',
    700: '#4338ca',
  },
  emerald: {
    500: '#10b981',
    600: '#059669',
    700: '#047857',
  },
  red: {
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
  },
  orange: {
    500: '#f59e0b',
    600: '#d97706',
  },
} as const;

// Date Format
export const DATE_FORMAT = 'YYYY-MM-DD';
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';

// Pagination
export const DEFAULT_PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 1000;

// Validation Limits
export const VALIDATION = {
  MIN_NAME_LENGTH: 1,
  MAX_NAME_LENGTH: 255,
  MIN_DESCRIPTION_LENGTH: 0,
  MAX_DESCRIPTION_LENGTH: 5000,
  MIN_AMOUNT: 0.01,
  MAX_AMOUNT: 999999999.99,
  MIN_PHONE_LENGTH: 7,
  MAX_PHONE_LENGTH: 20,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  VALIDATION_FAILED: 'Validation failed',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Forbidden',
  NOT_FOUND: 'Resource not found',
  INTERNAL_ERROR: 'Internal server error',
  TRANSACTION_NOT_BALANCED: 'Transaction not balanced. Sum of debit and credit must be zero.',
  MISSING_IDEMPOTENCY_KEY: 'Missing Idempotency-Key header',
  DUPLICATE_REQUEST: 'Duplicate request (Idempotency Key already processed)',
  INVALID_INPUT: 'Invalid input provided',
  DATABASE_ERROR: 'Database operation failed',
  NETWORK_ERROR: 'Network error occurred',
  TIMEOUT: 'Request timeout',
  RATE_LIMITED: 'API request limit exceeded. Try again later.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  CREATED: 'Successfully created',
  UPDATED: 'Successfully updated',
  DELETED: 'Successfully deleted',
  TRANSACTION_RECORDED: 'Transaction recorded successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
} as const;
