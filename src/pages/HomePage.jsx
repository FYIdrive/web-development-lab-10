import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FilterBar from '../components/FilterBar/FilterBar.jsx';
import AdList from '../components/AdList/AdList.jsx';
import StatusView, { EmptyState } from '../components/StatusView/StatusView.jsx';
import { useAdsContext } from '../context/useAdsContext.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useAdsSearch } from '../hooks/useAdsSearch.js';
import { applyFilters, matchesQuery, sortByPromotion } from '../utils/filters.js';
import { validatePriceRange } from '../utils/validators.js';
import { summarizeAds } from '../utils/calculations.js';
import { formatMoney, formatNumber, pluralize } from '../utils/formatters.js';
import styles from './Page.module.css';

const FILTER_KEYS = ['q', 'category', 'status', 'min', 'max'];

export default function HomePage() {
  // Фильтры живут в URL (?q=...&category=...), поэтому сохраняются
  // при переходе в карточку и обратно, а ссылкой можно поделиться
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(
    () => Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? ''])),
    [searchParams],
  );

  const { ownAds } = useAdsContext();
  const debouncedQuery = useDebounce(filters.q.trim(), 300);
  const { status, data, error, retry } = useAdsSearch(debouncedQuery);

  const rangeErrors = useMemo(() => validatePriceRange(filters.min, filters.max), [filters.min, filters.max]);

  // Собственные объявления из контекста ищем локально по тому же запросу
  const ownMatched = useMemo(
    () => ownAds.filter((ad) => matchesQuery(ad, debouncedQuery)),
    [ownAds, debouncedQuery],
  );

  // Комбинированная фильтрация: категория + статус + диапазон цены
  const visibleAds = useMemo(
    () =>
      sortByPromotion(
        applyFilters(
          [...ownMatched, ...data],
          { category: filters.category, status: filters.status, min: filters.min, max: filters.max },
          rangeErrors,
        ),
      ),
    [ownMatched, data, filters.category, filters.status, filters.min, filters.max, rangeErrors],
  );

  const stats = useMemo(() => summarizeAds(visibleAds), [visibleAds]);

  const handleChange = (name, value) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === '') next.delete(name);
        else next.set(name, value);
        return next;
      },
      { replace: true },
    );
  };

  const handleReset = () => setSearchParams({}, { replace: true });
  const isSearching = filters.q.trim() !== debouncedQuery || status === 'loading';

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Объявления рядом с вами</h1>
          <p className={styles.subtitle}>Покупайте, продавайте и отдавайте вещи в своём городе</p>
        </div>
        <Link to="/create" className={styles.primaryLink}>
          + Подать объявление
        </Link>
      </header>

      <FilterBar
        values={filters}
        onChange={handleChange}
        onReset={handleReset}
        rangeErrors={rangeErrors}
        isSearching={isSearching}
      />

      <section aria-labelledby="results-title" className={styles.page}>
        <div className={styles.resultsBar}>
          <h2 id="results-title" className="visually-hidden">
            Результаты
          </h2>
          <p aria-live="polite">
            {status === 'success' ? (
              <>
                Найдено <strong>{formatNumber(stats.count)}</strong>{' '}
                {pluralize(stats.count, ['объявление', 'объявления', 'объявлений'])}
              </>
            ) : (
              'Ищем объявления…'
            )}
          </p>
          {status === 'success' && stats.count > 0 && (
            <p>
              Средняя цена: <strong>{formatMoney(stats.averagePrice)}</strong>
            </p>
          )}
        </div>

        <StatusView
          status={status}
          error={error}
          onRetry={retry}
          isEmpty={visibleAds.length === 0}
          emptyContent={
            <EmptyState title="Ничего не найдено">
              <p>Попробуйте изменить запрос или сбросить фильтры.</p>
            </EmptyState>
          }
        >
          <AdList ads={visibleAds} />
        </StatusView>
      </section>
    </div>
  );
}
