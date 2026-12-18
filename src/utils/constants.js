// Справочники приложения: категории, статусы, опции продвижения

export const CATEGORIES = [
  'Электроника',
  'Транспорт',
  'Недвижимость',
  'Дом и сад',
  'Одежда и обувь',
  'Хобби и отдых',
  'Животные',
  'Услуги',
];

export const STATUSES = {
  active: 'Активно',
  reserved: 'В резерве',
  archived: 'Архив',
};

export const STATUS_KEYS = Object.keys(STATUSES);

// Цены опций продвижения указаны за 1 день
export const PROMOTION_OPTIONS = [
  { key: 'highlight', label: 'Выделение цветом', pricePerDay: 29 },
  { key: 'top', label: 'Поднятие в топ', pricePerDay: 49 },
  { key: 'vip', label: 'VIP-бейдж', pricePerDay: 79 },
];

export const BASE_PLACEMENT_PRICE = 99;
export const MIN_PROMOTION_DAYS = 1;
export const MAX_PROMOTION_DAYS = 30;

export const DEFAULT_PROMOTION = {
  highlight: false,
  top: false,
  vip: false,
  days: 7,
};
