// Безопасная работа с localStorage: битый JSON не ломает приложение
export const STORAGE_KEYS = {
  ownAds: 'board:own-ads',
  favorites: 'board:favorites',
};

export function loadArray(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn(`Не удалось прочитать «${key}» из localStorage, используем пустой список`, error);
    return [];
  }
}

export function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Не удалось сохранить «${key}» в localStorage`, error);
  }
}

export function clearStorage() {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}
