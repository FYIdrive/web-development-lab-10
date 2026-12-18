import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAdsContext } from '../../context/useAdsContext.js';
import { summarizeAds } from '../../utils/calculations.js';
import { formatMoney, formatNumber } from '../../utils/formatters.js';
import { STATUSES } from '../../utils/constants.js';
import styles from './SummaryPanel.module.css';

export default function SummaryPanel() {
  const { ownAds, favorites, resetAll } = useAdsContext();

  // Производные данные считаем в useMemo, а не храним в отдельном state
  const summary = useMemo(() => summarizeAds(ownAds), [ownAds]);

  const handleReset = () => {
    if (window.confirm('Удалить все свои объявления и очистить избранное?')) {
      resetAll();
    }
  };

  return (
    <section className={styles.panel} aria-labelledby="summary-title">
      <h2 id="summary-title" className={styles.title}>
        Моя сводка
      </h2>

      <dl className={styles.stats}>
        <div className={styles.row}>
          <dt>Мои объявления</dt>
          <dd>{formatNumber(summary.count)}</dd>
        </div>
        {Object.entries(STATUSES).map(([key, label]) => (
          <div className={`${styles.row} ${styles.sub}`} key={key}>
            <dt>{label}</dt>
            <dd>{formatNumber(summary.byStatus[key])}</dd>
          </div>
        ))}
        <div className={styles.row}>
          <dt>Сумма моих цен</dt>
          <dd>{formatMoney(summary.totalPrice)}</dd>
        </div>
        <div className={styles.row}>
          <dt>В избранном</dt>
          <dd>{formatNumber(favorites.length)}</dd>
        </div>
      </dl>

      <div className={styles.actions}>
        <Link to="/create" className={styles.primary}>
          + Подать объявление
        </Link>
        <button type="button" className={styles.reset} onClick={handleReset}>
          Сбросить данные
        </button>
      </div>
    </section>
  );
}
