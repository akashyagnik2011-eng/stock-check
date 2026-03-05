// src/hooks/useStockData.js
import { useState, useCallback, useRef } from 'react';

export function useAsync(fn) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const run = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fnRef.current(...args);
      setData(result);
      return result;
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, run };
}

export function useList(fetcher) {
  const { data, loading, error, run } = useAsync(fetcher);
  return { items: data || [], loading, error, load: run };
}
