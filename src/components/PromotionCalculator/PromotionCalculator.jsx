import { useMemo } from 'react';
import { calculatePromotion } from '../../utils/calculations.js';
import { formatMoney } from '../../utils/formatters.js';
import { MAX_PROMOTION_DAYS, MIN_PROMOTION_DAYS, PROMOTION_OPTIONS } from '../../utils/constants.js';
import styles from './PromotionCalculator.module.css';

/**
 * Интерактивный калькулятор продвижения.
 * value — promotionOptions { highlight, top, vip, days }, onChange(nextOptions).
 */
export default function PromotionCalculator({ value, onChange, daysError, onDaysBlur }) {
  // PromotionCalc пересчитывается только при изменении опций
  const calc = useMemo(() => calculatePromotion(value), [value]);

  const toggleOption = (key) => onChange({ ...value, [key]: !value[key] });
  const handleDays = (event) => onChange({ ...value, days: event.target.value });

  return (
    <fieldset className={styles.calculator}>
      <legend className={styles.legend}>Продвижение объявления</legend>
      <p className={styles.hint} id="promo-hint">
        Скидка 10% при выборе двух опций и 15% — при выборе всех трёх.
      </p>

      <div className={styles.options}>
        {PROMOTION_OPTIONS.map((option) => (
          <label key={option.key} className={`${styles.option} ${value[option.key] ? styles.checked : ''}`}>
            <input
              type="checkbox"
              checked={Boolean(value[option.key])}
              onChange={() => toggleOption(option.key)}
              aria-describedby="promo-hint"
            />
            <span className={styles.optionName}>{option.label}</span>
            <span className={styles.optionPrice}>{formatMoney(option.pricePerDay)} / день</span>
          </label>
        ))}
      </div>

      <div className={styles.days}>
        <label htmlFor="promo-days" className={styles.daysLabel}>
          Срок продвижения, дней
        </label>
        <input
          id="promo-days"
          type="number"
          min={MIN_PROMOTION_DAYS}
          max={MAX_PROMOTION_DAYS}
          step="1"
          className={styles.daysInput}
          value={value.days}
          onChange={handleDays}
          onBlur={onDaysBlur}
          aria-invalid={Boolean(daysError)}
          aria-describedby={daysError ? 'promo-days-error' : undefined}
        />
        <input
          type="range"
          min={MIN_PROMOTION_DAYS}
          max={MAX_PROMOTION_DAYS}
          value={calc.days}
          onChange={handleDays}
          className={styles.slider}
          aria-label="Срок продвижения, ползунок"
        />
      </div>
      {daysError && (
        <p id="promo-days-error" className={styles.error} role="alert">
          {daysError}
        </p>
      )}

      <dl className={styles.summary} aria-live="polite">
        <div className={styles.line}>
          <dt>Базовое размещение</dt>
          <dd>{formatMoney(calc.basePrice)}</dd>
        </div>
        <div className={styles.line}>
          <dt>
            Опции ({calc.selectedCount} × {calc.days} дн.)
          </dt>
          <dd>{formatMoney(calc.optionsTotal)}</dd>
        </div>
        <div className={`${styles.line} ${calc.discountPercent ? styles.discount : ''}`}>
          <dt>Пакетная скидка {calc.discountPercent}%</dt>
          <dd>−{formatMoney(calc.discountAmount)}</dd>
        </div>
        <div className={`${styles.line} ${styles.total}`}>
          <dt>Итого к оплате</dt>
          <dd>{formatMoney(calc.finalTotal)}</dd>
        </div>
      </dl>
    </fieldset>
  );
}
