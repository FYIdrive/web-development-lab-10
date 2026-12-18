// Чистые функции поиска и комбинированной фильтрации ленты

export function matchesQuery(ad, query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return true;
  return [ad.title, ad.description, ad.city]
    .filter(Boolean)
    .some((text) => text.toLowerCase().includes(q));
}

/**
 * filters: { category, status, min, max }, rangeErrors — результат validatePriceRange.
 * При некорректном диапазоне цена не фильтруется, остальные фильтры работают.
 */
export function applyFilters(ads, filters, rangeErrors = {}) {
  const { category, status, min, max } = filters;
  const useMin = min !== '' && !rangeErrors.min && !rangeErrors.range;
  const useMax = max !== '' && !rangeErrors.max && !rangeErrors.range;

  return ads.filter((ad) => {
    if (category && ad.category !== category) return false;
    if (status && ad.status !== status) return false;
    if (useMin && ad.price < Number(min)) return false;
    if (useMax && ad.price > Number(max)) return false;
    return true;
  });
}

// Объявления с опцией «Поднятие в топ» идут первыми, затем — более новые
export function sortByPromotion(ads) {
  return [...ads].sort((a, b) => {
    const topDiff = Number(Boolean(b.promotionOptions?.top)) - Number(Boolean(a.promotionOptions?.top));
    if (topDiff !== 0) return topDiff;
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
}
