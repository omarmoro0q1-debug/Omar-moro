/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * useApi Hook - Simplified API calls with automatic error handling
 */

import { useState, useCallback } from 'react';
import { API_BASE_URL, ERROR_MESSAGES } from '../constants';
import { ApiResponse } from '../types';
import { parseErrorResponse } from '../utils';

export interface UseApiOptions {
  headers?: Record<string, string>;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

interface ApiCallState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T = any>(options: UseApiOptions = {}) {
  const { headers = {}, onSuccess, onError } = options;
  const [state, setState] = useState<ApiCallState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const call = useCallback(
    async (
      method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
      endpoint: string,
      body?: any
    ): Promise<T | null> => {
      setState({ data: null, loading: true, error: null });

      try {
        const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

        const response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            ...headers,
          },
          body: body ? JSON.stringify(body) : undefined,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }

        const responseData: ApiResponse<T> = await response.json();
        const result = responseData.data || responseData;

        setState({ data: result, loading: false, error: null });
        onSuccess?.(result);

        return result;
      } catch (err) {
        const errorMessage = parseErrorResponse(err);
        setState({ data: null, loading: false, error: errorMessage });
        onError?.(errorMessage);
        return null;
      }
    },
    [headers, onSuccess, onError]
  );

  const get = useCallback((endpoint: string) => call('GET', endpoint), [call]);
  const post = useCallback((endpoint: string, body?: any) => call('POST', endpoint, body), [call]);
  const put = useCallback((endpoint: string, body?: any) => call('PUT', endpoint, body), [call]);
  const del = useCallback((endpoint: string) => call('DELETE', endpoint), [call]);
  const patch = useCallback((endpoint: string, body?: any) => call('PATCH', endpoint, body), [call]);

  return {
    ...state,
    get,
    post,
    put,
    delete: del,
    patch,
    call,
  };
}
