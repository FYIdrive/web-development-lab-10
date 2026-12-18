// Динамические расчёты: калькулятор продвижения и сводка объявлений
import {
  BASE_PLACEMENT_PRICE,
  PROMOTION_OPTIONS,
  MIN_PROMOTION_DAYS,
  MAX_PROMOTION_DAYS,
} from './constants.js';

const round2 = (value) => Math.round(value * 100) / 100;

// Пакетная скидка: 2 опции — 10%, 3 опции — 15%
export function getPackageDiscountPercent(selectedCount) {
  if (selectedCount >= 3) return 15;
  if (selectedCount >= 2) return 10;
  return 0;
}

export function normalizeDays(days) {
  const value = Math.trunc(Number(days));
  if (!Number.isFinite(value)) return MIN_PROMOTION_DAYS;
  return Math.min(Math.max(value, MIN_PROMOTION_DAYS), MAX_PROMOTION_DAYS);
}

/**
 * Возвращает PromotionCalc:
 * { basePrice, optionsTotal, discountPercent, discountAmount, finalTotal, selectedCount, days }
 */
export function calculatePromotion(options = {}) {
  const days = normalizeDays(options.days);
  const selected = PROMOTION_OPTIONS.filter((option) => options[option.key]);
  const optionsTotal = selected.reduce((sum, option) => sum + option.pricePerDay * days, 0);
  const discountPercent = getPackageDiscountPercent(selected.length);
  const discountAmount = round2((optionsTotal * discountPercent) / 100);

  return {
    basePrice: BASE_PLACEMENT_PRICE,
    optionsTotal,
    discountPercent,
    discountAmount,
    finalTotal: round2(BASE_PLACEMENT_PRICE + optionsTotal - discountAmount),
    selectedCount: selected.length,
    days,
  };
}

export function summarizeAds(ads) {
  const byStatus = { active: 0, reserved: 0, archived: 0 };
  let totalPrice = 0;
  for (const ad of ads) {
    byStatus[ad.status] = (byStatus[ad.status] ?? 0) + 1;
    totalPrice += Number(ad.price) || 0;
  }
  return {
    count: ads.length,
    byStatus,
    totalPrice,
    averagePrice: ads.length ? Math.round(totalPrice / ads.length) : 0,
  };
}
