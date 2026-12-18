import { useCallback, useEffect, useState } from 'react';
import { fetchAds, isAbortError } from '../api/client.js';

/**
 * Загрузка ленты с поиском. Статусы: idle → loading → success | error.
 * Результат помечается ключом запроса: если ключ не совпадает с текущим,
 * значит ответ ещё не пришёл — статус «loading» вычисляется без лишнего setState.
 */
export function useAdsSearch(query) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, status: 'idle', data: [], error: '' });
  const requestKey = `${query}#${reloadKey}`;

  useEffect(() => {
    const controller = new AbortController();

    fetchAds({ query }, controller.signal)
      .then((data) => setResult({ key: requestKey, status: 'success', data, error: '' }))
      .catch((error) => {
        if (isAbortError(error)) return; // устаревший запрос — ответ игнорируем
        setResult({ key: requestKey, status: 'error', data: [], error: error.message });
      });

    // cleanup: при новом запросе или уходе со страницы отменяем предыдущий
    return () => controller.abort();
  }, [query, requestKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);
  const isCurrent = result.key === requestKey;

  return {
    status: isCurrent ? result.status : 'loading',
    data: isCurrent ? result.data : [],
    error: isCurrent ? result.error : '',
    retry,
  };
}
