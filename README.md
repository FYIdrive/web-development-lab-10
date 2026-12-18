# «Рядом» — доска объявлений (Вариант 3)

Лабораторная работа №10 «Итоговый проект: разработка SPA-приложения на React», **вариант 3 — Доска объявлений**.

«Рядом» — одностраничное приложение-классифайд. Лента объявлений загружается из асинхронного mock-API в `src/api/` с искусственной задержкой и поддержкой `AbortController`. Пользователь ищет объявления в реальном времени (debounce 300 мс), фильтрует их по категории, статусу и диапазону цены, добавляет понравившиеся в избранное. Можно подавать, редактировать, удалять собственные объявления и менять их статус, а встроенный калькулятор считает стоимость продвижения с пакетной скидкой. Собственные объявления и избранное хранятся в `localStorage` и переживают перезагрузку страницы.

## Технологический стек

| Пакет / инструмент | Версия | Назначение |
| --- | --- | --- |
| react, react-dom | 19.x | Компоненты, хуки `useState`, `useEffect`, `useMemo`, `useCallback`, Context API |
| react-router-dom | 7.x | `BrowserRouter`, `Routes`, `NavLink`, `Outlet`, `useParams`, `useNavigate`, `useLocation`, `useSearchParams` |
| vite, @vitejs/plugin-react | 8.x / 6.x | Dev-сервер, HMR, production-сборка, переменные `VITE_*` |
| oxlint | 1.x | Линтер (`npm run lint`) |
| CSS Modules + CSS-переменные | — | Изоляция стилей компонентов, токены в `:root` |
| JavaScript (ES2023+) | — | Без TypeScript, ES-модули, `async/await` |

## Реализованный функционал

### Карта маршрутов

| Маршрут | Страница | Что умеет |
| --- | --- | --- |
| `/` | `HomePage` | Лента, живой поиск (`useDebounce` + `AbortController`), фильтры по категории, статусу и цене «от/до» с валидацией, средняя цена найденного. Фильтры хранятся в URL (`?q=...&category=...`) |
| `/ad/:id` | `AdDetailsPage` | Карточка объявления (`useParams`), кнопка «Назад» (`useNavigate`) с возвратом к ленте с теми же фильтрами (`useLocation().state.from`), «В избранное», похожие объявления, для своих — смена статуса, правка, удаление |
| `/create` | `CreatePage` | Форма подачи объявления + калькулятор продвижения. С параметром `?edit=<id>` — редактирование своего объявления |
| `/favorites` | `FavoritesPage` | Вкладки «Избранное» / «Мои объявления» (`?tab=own`), управление своими объявлениями |
| `*` | `NotFoundPage` | Страница 404 со ссылкой на главную |

### Ключевые возможности

- **Состояния загрузки:** `idle` → `loading` → `success` / `error` (кнопка «Повторить») / пустой список.
- **Защита от гонки запросов:** у каждого запроса свой `AbortController`, cleanup-функция `useEffect` отменяет устаревший запрос. Mock-API специально отвечает со случайной задержкой, чтобы гонка была реальной.
- **Фильтры:** категория + статус (активно / в резерве / архив) + цена «от/до». Проверяются неотрицательность и `min <= max`; при ошибке выводится сообщение с `role="alert"`, а фильтр по цене не применяется.
- **Калькулятор продвижения (`useMemo`):** выделение цветом, поднятие в топ, VIP-бейдж, срок 1–30 дней; пакетная скидка 10% за 2 опции и 15% за 3. Результат (`PromotionCalc`): `basePrice`, `optionsTotal`, `discountPercent`, `discountAmount`, `finalTotal`. Суммы выводятся через `toLocaleString('ru-RU')`.
- **Форма:** управляемые поля, `noValidate`, проверка по `onBlur` (touched) и `onSubmit`, фокус на первом поле с ошибкой. У описания мягкий лимит 300 символов: счётчик `145 / 300` и предупреждение при превышении. Доступность: `aria-invalid`, `aria-describedby`, `role="alert"`.
- **Избранное и свои объявления:** CRUD через `AdsContext` без prop drilling, сохранение в `localStorage`.
- **SVG-заглушка:** если фото нет или оно не загрузилось (`onError`), показывается векторная заглушка (Data URI).
- **Адаптивность:** каркас на CSS Grid (`grid-template-areas`) перестраивается в одну колонку на ширине < 1024px; карточки на Flexbox — 3/2/1 колонки. Проверено на 1280, 768 и 375px без горизонтальной прокрутки.

### Сущности

```js
Ad = { id, title, category, price, status: 'active' | 'reserved' | 'archived',
       city, image, description, isOwn, promotionOptions, createdAt }
promotionOptions = { highlight, top, vip, days }
PromotionCalc = { basePrice, optionsTotal, discountPercent, discountAmount, finalTotal }
```

## Структура проекта

```
src/
├── api/            # mock-API: client.js (fetchAds, fetchAdById с AbortSignal), mockData.js
├── components/     # переиспользуемые UI-компоненты, у каждого свой *.module.css
│   ├── Layout/             # каркас на CSS Grid: header, nav (NavLink), main (Outlet), aside, footer
│   ├── FilterBar/          # поиск и фильтры
│   ├── StatusView/         # Loader, ErrorState (с повтором), EmptyState
│   ├── AdCard/, AdList/    # карточка и Flexbox-сетка карточек
│   ├── AdForm/             # форма подачи/редактирования
│   ├── PromotionCalculator/# калькулятор продвижения
│   └── ...                 # AdImage, StatusBadge, FavoriteButton, OwnAdActions, SummaryPanel
├── context/        # AdsContext (createContext), AdsProvider (CRUD + localStorage),
│                   # useAdsContext (хук с проверкой провайдера), storage.js
├── hooks/          # useDebounce (300 мс), useAdsSearch, useAdDetails
├── pages/          # HomePage, AdDetailsPage, CreatePage, FavoritesPage, NotFoundPage
├── utils/          # validators.js, calculations.js, formatters.js, filters.js, constants.js
├── styles/         # variables.css — CSS-переменные (:root) и базовый reset
├── App.jsx         # конфигурация маршрутов
└── main.jsx        # точка входа: BrowserRouter + AdsProvider
```

## Запуск

```bash
git clone https://github.com/FYIdrive/web-development-lab-10.git
cd web-development-lab-10
npm install
cp .env.example .env    # необязательно: значения по умолчанию уже заданы
npm run dev             # http://localhost:5173
npm run lint            # oxlint: 0 ошибок
npm run build           # сборка в dist/
npm run preview         # просмотр production-сборки
```

### Переменные окружения (`.env`)

| Переменная | По умолчанию | Назначение |
| --- | --- | --- |
| `VITE_API_DELAY` | `500` | Базовая задержка ответа mock-API, мс (плюс случайные 0–400 мс) |
| `VITE_MOCK_ERROR_RATE` | `0` | Доля запросов с ошибкой (например, `0.3`), чтобы показать состояние ошибки и кнопку «Повторить» |

## Источник данных и ограничения

- Внешний API не используется: данные отдаёт **async mock-API** (`src/api/client.js`) из набора в `src/api/mockData.js` — 18 объявлений. Ключ API не нужен.
- Фотографии берутся с `picsum.photos`. Без интернета, а также у объявлений без фото или с битой ссылкой (например, «Наушники Sony») показывается SVG-заглушка.
- Чужие объявления из mock-API доступны только для чтения. Создавать, редактировать, удалять и менять статус можно только своих объявлений.
- Данные пользователя хранятся в `localStorage` под ключами `board:own-ads` и `board:favorites`. Если JSON в хранилище повреждён, приложение стартует с пустым списком.
- **Сброс данных:** кнопка «Сбросить данные» в боковой панели «Моя сводка» или в консоли браузера:
  ```js
  localStorage.removeItem('board:own-ads');
  localStorage.removeItem('board:favorites');
  ```
