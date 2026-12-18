import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdsContext } from './AdsContext.js';
import { STORAGE_KEYS, clearStorage, loadArray, saveJson } from './storage.js';

function createId() {
  const random = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `own-${random}`;
}

// Нормализуем данные формы в сущность Ad
function toAd(values) {
  return {
    title: values.title.trim(),
    category: values.category,
    price: Number(values.price),
    status: values.status,
    city: values.city.trim(),
    image: values.image.trim(),
    description: values.description.trim(),
    promotionOptions: { ...values.promotionOptions, days: Number(values.promotionOptions.days) },
  };
}

// В избранном храним «снимок» объявления, чтобы показывать его без запроса к API
function toFavoriteSnapshot(ad) {
  const { id, title, category, price, status, city, image, description, isOwn, promotionOptions, createdAt } = ad;
  return { id, title, category, price, status, city, image, description, isOwn, promotionOptions, createdAt };
}

export function AdsProvider({ children }) {
  // Ленивая инициализация: localStorage читается один раз, при первом рендере
  const [ownAds, setOwnAds] = useState(() => loadArray(STORAGE_KEYS.ownAds));
  const [favorites, setFavorites] = useState(() => loadArray(STORAGE_KEYS.favorites));

  // Синхронизация состояния с localStorage
  useEffect(() => saveJson(STORAGE_KEYS.ownAds, ownAds), [ownAds]);
  useEffect(() => saveJson(STORAGE_KEYS.favorites, favorites), [favorites]);

  const createAd = useCallback((values) => {
    const ad = { ...toAd(values), id: createId(), isOwn: true, createdAt: new Date().toISOString() };
    setOwnAds((prev) => [ad, ...prev]);
    return ad;
  }, []);

  const updateAd = useCallback((id, values) => {
    const patch = toAd(values);
    setOwnAds((prev) => prev.map((ad) => (ad.id === id ? { ...ad, ...patch } : ad)));
    setFavorites((prev) => prev.map((ad) => (ad.id === id ? { ...ad, ...patch } : ad)));
  }, []);

  const changeStatus = useCallback((id, status) => {
    setOwnAds((prev) => prev.map((ad) => (ad.id === id ? { ...ad, status } : ad)));
    setFavorites((prev) => prev.map((ad) => (ad.id === id ? { ...ad, status } : ad)));
  }, []);

  const deleteAd = useCallback((id) => {
    setOwnAds((prev) => prev.filter((ad) => ad.id !== id));
    setFavorites((prev) => prev.filter((ad) => ad.id !== id));
  }, []);

  const toggleFavorite = useCallback((ad) => {
    setFavorites((prev) =>
      prev.some((item) => item.id === ad.id)
        ? prev.filter((item) => item.id !== ad.id)
        : [toFavoriteSnapshot(ad), ...prev],
    );
  }, []);

  const resetAll = useCallback(() => {
    clearStorage();
    setOwnAds([]);
    setFavorites([]);
  }, []);

  const favoriteIds = useMemo(() => new Set(favorites.map((ad) => ad.id)), [favorites]);

  const value = useMemo(
    () => ({
      ownAds,
      favorites,
      favoriteIds,
      createAd,
      updateAd,
      changeStatus,
      deleteAd,
      toggleFavorite,
      resetAll,
    }),
    [ownAds, favorites, favoriteIds, createAd, updateAd, changeStatus, deleteAd, toggleFavorite, resetAll],
  );

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
}
