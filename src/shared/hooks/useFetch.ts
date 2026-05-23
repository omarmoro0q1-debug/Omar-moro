/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * useFetch Hook - Advanced data fetching with error handling, retries, and caching
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { API_BASE_URL, API_TIMEOUT, API_RETRY_ATTEMPTS, API_RETRY_DELAY, ERROR_MESSAGES } from '../constants';
import { ApiResponse } from '../types';
import { retryAsync, parseErrorResponse } from '../utils';

export interface UseFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  skip?: boolean;
  dependencies?: any[];
  timeout?: number;
  retries?: number;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  cache?: boolean;
  cacheKey?: string;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const REQUEST_CACHE = new Map<string, CacheEntry<any>>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useFetch<T = any>(
  url: string | null,
  options: UseFetchOptions = {}
) {
  const {
    method = 'GET',
    headers = {},
    body,
    skip = false,
    timeout = API_TIMEOUT,
    retries = API_RETRY_ATTEMPTS,
    onSuccess,
    onError,
    cache = true,
    cacheKey = url || '',
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!skip && !!url);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!url || skip) return;

    // Check cache first
    if (cache && method === 'GET') {
      const cached = REQUEST_CACHE.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        if (isMountedRef.current) {
          setData(cached.data);
          setLoading(false);
          setError(null);
        }
        return;
      }
    }

    abortControllerRef.current = new AbortController();
    const timeoutId = setTimeout(() => abortControllerRef.current?.abort(), timeout);

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    try {
      const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;

      const response = await retryAsync(
        async () => {
          const res = await fetch(fullUrl, {
            method,
            headers: {
              'Content-Type': 'application/json',
              ...headers,
            },
            body: body ? JSON.stringify(body) : undefined,
            signal: abortControllerRef.current?.signal,
          });

          if (!res.ok) {
            const errorData = await res.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP ${res.status}: ${res.statusText}`);
          }

          return res.json();
        },
        retries,
        API_RETRY_DELAY
      );

      if (isMountedRef.current) {
        // Handle both ApiResponse and direct data
        const responseData = response.data !== undefined ? response.data : response;
        setData(responseData);
        setError(null);
        onSuccess?.(responseData);

        // Cache successful GET responses
        if (cache && method === 'GET') {
          REQUEST_CACHE.set(cacheKey, {
            data: responseData,
            timestamp: Date.now(),
          });
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        // Request was aborted, don't set error
        return;
      }

      const errorMessage = parseErrorResponse(err);
      if (isMountedRef.current) {
        setError(errorMessage);
        setData(null);
        onError?.(errorMessage);
      }
    } finally {
      clearTimeout(timeoutId);
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [url, method, headers, body, skip, timeout, retries, cache, cacheKey, onSuccess, onError]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchData();

    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, options.dependencies || [url]);

  const refetch = useCallback(async () => {
    // Clear cache on manual refetch
    if (cache) {
      REQUEST_CACHE.delete(cacheKey);
    }
    await fetchData();
  }, [fetchData, cache, cacheKey]);

  const clearCache = useCallback(() => {
    REQUEST_CACHE.delete(cacheKey);
  }, [cacheKey]);

  return {
    data,
    loading,
    error,
    refetch,
    clearCache,
    isError: !!error,
    isSuccess: !loading && !error && data !== null,
  };
}
