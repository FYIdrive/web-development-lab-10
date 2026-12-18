// Чистые функции валидации: не зависят от React и легко тестируются
import { CATEGORIES, STATUS_KEYS, MIN_PROMOTION_DAYS, MAX_PROMOTION_DAYS } from './constants.js';

export const TITLE_MIN = 5;
export const TITLE_MAX = 80;
export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_SOFT_LIMIT = 300;
export const MAX_PRICE = 100_000_000;

const isEmpty = (value) => String(value ?? '').trim() === '';

export function validateTitle(value) {
  const title = String(value ?? '').trim();
  if (!title) return 'Введите заголовок объявления';
  if (title.length < TITLE_MIN) return `Заголовок должен быть не короче ${TITLE_MIN} символов`;
  if (title.length > TITLE_MAX) return `Заголовок должен быть не длиннее ${TITLE_MAX} символов`;
  return '';
}

export function validateCategory(value) {
  if (isEmpty(value)) return 'Выберите категорию';
  if (!CATEGORIES.includes(value)) return 'Неизвестная категория';
  return '';
}

export function validatePrice(value) {
  if (isEmpty(value)) return 'Укажите цену (0 — отдам бесплатно)';
  const price = Number(value);
  if (!Number.isFinite(price)) return 'Цена должна быть числом';
  if (price < 0) return 'Цена не может быть отрицательной';
  if (price > MAX_PRICE) return 'Слишком большая цена';
  return '';
}

export function validateCity(value) {
  const city = String(value ?? '').trim();
  if (!city) return 'Укажите город';
  if (city.length < 2) return 'Название города слишком короткое';
  if (!/^[\p{L}\s.-]+$/u.test(city)) return 'Город может содержать только буквы, пробел и дефис';
  return '';
}

export function validateStatus(value) {
  return STATUS_KEYS.includes(value) ? '' : 'Выберите статус';
}

export function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateImage(value) {
  if (isEmpty(value)) return ''; // поле необязательное — покажем SVG-заглушку
  return isValidUrl(String(value).trim()) ? '' : 'Введите ссылку вида https://...';
}

export function validateDescription(value) {
  const text = String(value ?? '').trim();
  if (!text) return 'Добавьте описание';
  if (text.length < DESCRIPTION_MIN) return `Опишите подробнее — минимум ${DESCRIPTION_MIN} символов`;
  if (text.length > DESCRIPTION_SOFT_LIMIT) {
    return `Описание длиннее ${DESCRIPTION_SOFT_LIMIT} символов — сократите на ${text.length - DESCRIPTION_SOFT_LIMIT}`;
  }
  return '';
}

export function validatePromotionDays(value) {
  if (isEmpty(value)) return 'Укажите срок продвижения';
  const days = Number(value);
  if (!Number.isInteger(days)) return 'Срок должен быть целым числом дней';
  if (days < MIN_PROMOTION_DAYS || days > MAX_PROMOTION_DAYS) {
    return `Срок — от ${MIN_PROMOTION_DAYS} до ${MAX_PROMOTION_DAYS} дней`;
  }
  return '';
}

const fieldValidators = {
  title: validateTitle,
  category: validateCategory,
  price: validatePrice,
  city: validateCity,
  status: validateStatus,
  image: validateImage,
  description: validateDescription,
};

// Возвращает объект { поле: текст ошибки } только для полей с ошибками
export function validateAdForm(values) {
  const errors = {};
  for (const [field, validate] of Object.entries(fieldValidators)) {
    const message = validate(values[field]);
    if (message) errors[field] = message;
  }
  const daysError = validatePromotionDays(values.promotionOptions?.days);
  if (daysError) errors.days = daysError;
  return errors;
}

// Диапазон цены в фильтре: оба поля необязательны
export function validatePriceRange(min, max) {
  const errors = {};
  const hasMin = !isEmpty(min);
  const hasMax = !isEmpty(max);
  const minValue = Number(min);
  const maxValue = Number(max);

  if (hasMin && (!Number.isFinite(minValue) || minValue < 0)) {
    errors.min = 'Цена «от» должна быть неотрицательным числом';
  }
  if (hasMax && (!Number.isFinite(maxValue) || maxValue < 0)) {
    errors.max = 'Цена «до» должна быть неотрицательным числом';
  }
  if (hasMin && hasMax && !errors.min && !errors.max && minValue > maxValue) {
    errors.range = 'Цена «от» не может быть больше цены «до»';
  }
  return errors;
}
