import { CATEGORIES, STATUSES } from '../../utils/constants.js';
import styles from './FilterBar.module.css';

/**
 * Панель поиска и фильтров. Полностью управляемая: значения приходят из
 * родителя (HomePage хранит их в URL), наружу уходит onChange(name, value).
 */
export default function FilterBar({ values, onChange, onReset, rangeErrors, isSearching }) {
  const handleChange = (event) => onChange(event.target.name, event.target.value);
  const minInvalid = Boolean(rangeErrors.min || rangeErrors.range);
  const maxInvalid = Boolean(rangeErrors.max || rangeErrors.range);
  const rangeMessage = rangeErrors.min || rangeErrors.max || rangeErrors.range;
  const hasFilters = Object.values(values).some((value) => value !== '');

  return (
    <section className={styles.panel} aria-labelledby="filters-title">
      <h2 id="filters-title" className="visually-hidden">
        Поиск и фильтры
      </h2>

      <div className={styles.search}>
        <label htmlFor="search" className={styles.label}>
          Поиск
        </label>
        <div className={styles.searchField}>
          <input
            id="search"
            name="q"
            type="search"
            className={styles.input}
            placeholder="Например: велосипед, Омск, ноутбук"
            value={values.q}
            onChange={handleChange}
            autoComplete="off"
            aria-describedby="search-hint"
          />
          {isSearching && <span className={styles.searching} aria-hidden="true" />}
        </div>
        <span id="search-hint" className={styles.hint}>
          Ищем по заголовку, описанию и городу
        </span>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="category" className={styles.label}>
            Категория
          </label>
          <select id="category" name="category" className={styles.input} value={values.category} onChange={handleChange}>
            <option value="">Все категории</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="status" className={styles.label}>
            Статус
          </label>
          <select id="status" name="status" className={styles.input} value={values.status} onChange={handleChange}>
            <option value="">Любой</option>
            {Object.entries(STATUSES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <fieldset className={styles.range}>
          <legend className={styles.label}>Цена, ₽</legend>
          <div className={styles.rangeInputs}>
            <label htmlFor="price-min" className="visually-hidden">
              Цена от
            </label>
            <input
              id="price-min"
              name="min"
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="от"
              className={styles.input}
              value={values.min}
              onChange={handleChange}
              aria-invalid={minInvalid}
              aria-describedby={minInvalid ? 'price-range-error' : undefined}
            />
            <span aria-hidden="true">—</span>
            <label htmlFor="price-max" className="visually-hidden">
              Цена до
            </label>
            <input
              id="price-max"
              name="max"
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="до"
              className={styles.input}
              value={values.max}
              onChange={handleChange}
              aria-invalid={maxInvalid}
              aria-describedby={maxInvalid ? 'price-range-error' : undefined}
            />
          </div>
        </fieldset>

        <button type="button" className={styles.reset} onClick={onReset} disabled={!hasFilters}>
          Сбросить
        </button>
      </div>

      {rangeMessage && (
        <p id="price-range-error" className={styles.error} role="alert">
          {rangeMessage}. Фильтр по цене временно не применяется.
        </p>
      )}
    </section>
  );
}
