import { useCallback, useEffect, useState } from 'react';
import { fetchAdById, isAbortError } from '../api/client.js';

const EMPTY = { key: null, status: 'idle', ad: null, related: [], error: '', notFound: false };

/**
 * Загрузка одного объявления по id. Если id = null — запрос не нужен
 * (объявление собственное и уже лежит в контексте), статус остаётся «idle».
 */
export function useAdDetails(id) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(EMPTY);
  const requestKey = id ? `${id}#${reloadKey}` : null;

  useEffect(() => {
    if (!id) return undefined;
    const controller = new AbortController();

    fetchAdById(id, controller.signal)
      .then(({ ad, related }) => setResult({ ...EMPTY, key: requestKey, status: 'success', ad, related }))
      .catch((error) => {
        if (isAbortError(error)) return;
        setResult({
          ...EMPTY,
          key: requestKey,
          status: 'error',
          error: error.message,
          notFound: error.status === 404,
        });
      });

    // переход на другое объявление отменяет загрузку предыдущего
    return () => controller.abort();
  }, [id, requestKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  if (!id) return { ...EMPTY, retry };
  if (result.key !== requestKey) return { ...EMPTY, status: 'loading', retry };
  return { ...result, retry };
}
