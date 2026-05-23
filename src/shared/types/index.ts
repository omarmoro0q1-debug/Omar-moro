/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Global TypeScript Types
 */

import type { ENTITY_TYPES, PROJECT_TYPES, PHASE_TYPES, UNIT_TYPES, BOOK_TYPES, USER_ROLES } from '../constants';

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T | null;
  error: string | null;
  timestamp: string;
}

export interface ApiPaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  error: string | null;
  timestamp: string;
}

// User & Auth Types
export interface User {
  id: string;
  username: string;
  email: string;
  role: keyof typeof USER_ROLES;
  createdAt: string;
  updatedAt: string;
}

export interface AuthToken {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

// Entity Types
export interface Entity {
  id: string;
  name: string;
  phone?: string;
  national_id?: string;
  entity_code: string;
  type: keyof typeof ENTITY_TYPES;
  status: 'active' | 'inactive';
  trust_level: number;
  createdAt: string;
  updatedAt: string;
}

// Project Types
export interface Project {
  id: string;
  name: string;
  project_type: keyof typeof PROJECT_TYPES;
  status: 'active' | 'inactive' | 'completed';
  location?: string;
  createdAt: string;
  phases?: Phase[];
  units?: Unit[];
  roles?: EntityRole[];
}

// Phase Types
export interface Phase {
  id: string;
  project_id: string;
  name: string;
  phase_type: keyof typeof PHASE_TYPES;
  is_closed: boolean;
  start_date?: string;
  end_date?: string;
  current_cost?: number;
  createdAt: string;
}

// Unit Types
export interface Unit {
  id: string;
  project_id: string;
  unit_code: string;
  unit_type: keyof typeof UNIT_TYPES;
  finishing_level?: string;
  status: 'available' | 'reserved' | 'sold' | 'rented';
  base_price: number;
  sale_price?: number;
  createdAt: string;
}

// Book (Chart of Accounts) Types
export interface Book {
  id: string;
  name: string;
  type: keyof typeof BOOK_TYPES;
  balance: number;
}

// Journal Entry Types
export interface JournalEntry {
  id: string;
  context_type: string;
  description?: string;
  note?: string;
  is_reversed: boolean;
  reversal_of?: string;
  created_by?: string;
  createdAt: string;
  entries?: BookEntry[];
}

export interface BookEntry {
  id: string;
  journal_entry_id: string;
  book_id: string;
  book?: Book;
  amount: number;
  entity_id?: string;
  entity?: Entity;
  project_id?: string;
  project?: Project;
  phase_id?: string;
  phase?: Phase;
  unit_id?: string;
  unit?: Unit;
  createdAt: string;
}

// Entity Role Types
export interface EntityRole {
  id: string;
  entity_id: string;
  entity?: Entity;
  project_id?: string;
  project?: Project;
  role: string;
  context: string;
  createdAt: string;
}

// Dashboard Types
export interface DashboardMetrics {
  entityCount: number;
  projectCount: number;
  totalSystemAssets: number;
  totalLiabilities: number;
  totalRevenue: number;
  chartData: ChartDataPoint[];
  projectChartData: ProjectChartData[];
  projectSummary: ProjectSummary;
  trends?: TrendData;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  fill: string;
}

export interface ProjectChartData {
  name: string;
  Revenue: number;
  Expense: number;
  Value: number;
}

export interface ProjectSummary {
  totalValue: number;
  totalExpenses: number;
  progressPct: number;
}

export interface TrendData {
  Asset: 'up' | 'down';
  Liability: 'up' | 'down';
  Revenue: 'up' | 'down';
  AssetPct: string;
  RevenuePct: string;
}

// Error Types
export interface ErrorDetail {
  field?: string;
  message: string;
}

export interface ValidationError extends Error {
  status: number;
  details: ErrorDetail[];
}

// Audit Log Types
export interface AuditLog {
  id: string;
  timestamp: string;
  user_id?: string;
  action: string;
  entity: string;
  entity_id: string;
  before?: Record<string, any>;
  after?: Record<string, any>;
}

// Form Types
export interface EntityFormData {
  name: string;
  phone?: string;
  national_id?: string;
  entity_code: string;
  type: keyof typeof ENTITY_TYPES;
}

export interface ProjectFormData {
  name: string;
  project_type: keyof typeof PROJECT_TYPES;
  location?: string;
}

export interface PhaseFormData {
  project_id: string;
  name: string;
  phase_type: keyof typeof PHASE_TYPES;
  start_date?: string;
  end_date?: string;
}

export interface UnitFormData {
  project_id: string;
  unit_code: string;
  unit_type: keyof typeof UNIT_TYPES;
  finishing_level?: string;
  base_price: number;
  sale_price?: number;
}

export interface JournalEntryFormData {
  context_type: string;
  description: string;
  note?: string;
  entries: BookEntryInput[];
}

export interface BookEntryInput {
  book_id: string;
  amount: number;
  entity_id?: string;
  project_id?: string;
  phase_id?: string;
  unit_id?: string;
}
