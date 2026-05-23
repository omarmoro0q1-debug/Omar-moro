/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Index file - Export all hooks
 */

export { useFetch } from './useFetch';
export type { UseFetchOptions } from './useFetch';

export { useApi } from './useApi';
export type { UseApiOptions } from './useApi';

export { useForm } from './useForm';
export type { UseFormOptions } from './useForm';

// Re-export common React hooks with naming convention
export { useCallback, useEffect, useRef, useState, useReducer, useContext } from 'react';
