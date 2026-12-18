// Асинхронный mock-API. Каждая функция принимает AbortSignal:
// при abort() промис отклоняется с AbortError, и ответ не попадает в UI.
import { MOCK_ADS } from './mockData.js';
import { matchesQuery } from '../utils/filters.js';

const BASE_DELAY = Number(import.meta.env.VITE_API_DELAY ?? 500) || 0;
const ERROR_RATE = Number(import.meta.env.VITE_MOCK_ERROR_RATE ?? 0) || 0;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function createAbortError() {
  return new DOMException('Запрос отменён', 'AbortError');
}

export function isAbortError(error) {
  return error?.name === 'AbortError';
}

// Задержка «сети» со случайным разбросом: более ранний запрос может
// прийти позже нового — именно поэтому нужен AbortController.
function networkDelay(signal) {
  const ms = BASE_DELAY + Math.round(Math.random() * 400);
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(createAbortError());
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function maybeFail() {
  if (Math.random() < ERROR_RATE) {
    throw new ApiError('Сервер временно недоступен. Попробуйте ещё раз.', 503);
  }
}

// GET /ads?q=... — лента с поиском по заголовку, описанию и городу
export async function fetchAds({ query = '' } = {}, signal) {
  await networkDelay(signal);
  maybeFail();
  return structuredClone(MOCK_ADS.filter((ad) => matchesQuery(ad, query)));
}

// GET /ads/:id — карточка объявления + похожие из той же категории
export async function fetchAdById(id, signal) {
  await networkDelay(signal);
  maybeFail();
  const ad = MOCK_ADS.find((item) => item.id === id);
  if (!ad) {
    throw new ApiError('Объявление не найдено', 404);
  }
  const related = MOCK_ADS.filter((item) => item.category === ad.category && item.id !== ad.id)
    .slice(0, 3)
    .map(({ id: relatedId, title, price, image }) => ({ id: relatedId, title, price, image }));
  return { ad: structuredClone(ad), related };
}
