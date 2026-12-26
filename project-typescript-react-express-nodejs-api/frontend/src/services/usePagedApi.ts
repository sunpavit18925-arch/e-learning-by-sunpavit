'use client';
import { useCallback, useEffect, useState } from 'react';
import type { PageResult } from '../types';
import { apiRequest, getCached } from './api';

const EMPTY: PageResult<never> = { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 };

export function usePagedApi<T>(url: string) {
  const [data, setData] = useState<PageResult<T>>(() => getCached<PageResult<T>>(url) ?? EMPTY);
  const [loading, setLoading] = useState<boolean>(() => getCached<PageResult<T>>(url) === undefined);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  const refresh = useCallback(() => setVersion((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    const cached = getCached<PageResult<T>>(url);
    if (cached !== undefined) {
      // Show cached data instantly while silently refreshing in background.
      setData(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError('');

    apiRequest<PageResult<T>>(url, { signal: controller.signal })
      .then((value) => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch((e) => {
        if (!controller.signal.aborted && cached === undefined) setError((e as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [url, version]);

  return { ...data, loading, error, refresh };
}
