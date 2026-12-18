// Форматирование чисел и дат для русской локали

const priceFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  if (number === 0) return 'Бесплатно';
  return priceFormatter.format(number);
}

export function formatMoney(value) {
  const number = Number(value) || 0;
  return number.toLocaleString('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString('ru-RU');
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Склонение: 1 объявление, 2 объявления, 5 объявлений
export function pluralize(count, [one, few, many]) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
