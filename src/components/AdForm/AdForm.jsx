import { useMemo, useRef, useState } from 'react';
import PromotionCalculator from '../PromotionCalculator/PromotionCalculator.jsx';
import AdImage from '../AdImage/AdImage.jsx';
import { CATEGORIES, STATUSES } from '../../utils/constants.js';
import { EMPTY_AD } from '../../utils/formDefaults.js';
import {
  DESCRIPTION_SOFT_LIMIT,
  TITLE_MAX,
  isValidUrl,
  validateAdForm,
} from '../../utils/validators.js';
import styles from './AdForm.module.css';

// Порядок полей — для фокуса на первой ошибке после отправки
const FIELD_ORDER = ['title', 'category', 'price', 'city', 'status', 'image', 'description', 'days'];
const FIELD_IDS = {
  title: 'ad-title',
  category: 'ad-category',
  price: 'ad-price',
  city: 'ad-city',
  status: 'ad-status',
  image: 'ad-image',
  description: 'ad-description',
  days: 'promo-days',
};

export default function AdForm({ initialValues = EMPTY_AD, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);

  // Ошибки — производные от values, поэтому считаются, а не хранятся
  const errors = useMemo(() => validateAdForm(values), [values]);
  const showError = (name) => (touched[name] || submitted ? errors[name] : '');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handlePromotionChange = (promotionOptions) => {
    setValues((prev) => ({ ...prev, promotionOptions }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);
    if (firstInvalid) {
      formRef.current?.querySelector(`#${FIELD_IDS[firstInvalid]}`)?.focus();
      return;
    }
    onSubmit(values);
  };

  // Общие a11y-атрибуты для поля: aria-invalid + связь с подсказкой и ошибкой
  const a11y = (name, hintId) => {
    const error = showError(name);
    const describedBy = [hintId, error ? `${FIELD_IDS[name]}-error` : null].filter(Boolean).join(' ');
    return {
      id: FIELD_IDS[name],
      name,
      'aria-invalid': Boolean(error),
      'aria-describedby': describedBy || undefined,
      onBlur: handleBlur,
      onChange: handleChange,
    };
  };

  const errorText = (name) => {
    const error = showError(name);
    return error ? (
      <p id={`${FIELD_IDS[name]}-error`} className={styles.error} role="alert">
        {error}
      </p>
    ) : null;
  };

  const descriptionLength = values.description.length;
  const overLimit = descriptionLength > DESCRIPTION_SOFT_LIMIT;
  const nearLimit = !overLimit && descriptionLength >= DESCRIPTION_SOFT_LIMIT * 0.9;
  const imagePreview = isValidUrl(values.image.trim()) ? values.image.trim() : '';
  const errorCount = Object.keys(errors).length;

  return (
    <form ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
      {submitted && errorCount > 0 && (
        <p className={styles.summaryError} role="alert">
          Проверьте форму: {errorCount} {errorCount === 1 ? 'поле заполнено' : 'поля заполнены'} с ошибками.
        </p>
      )}

      <div className={styles.grid}>
        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="ad-title" className={styles.label}>
            Заголовок <span aria-hidden="true">*</span>
          </label>
          <input
            {...a11y('title', 'ad-title-hint')}
            type="text"
            className={styles.input}
            value={values.title}
            maxLength={TITLE_MAX + 20}
            required
            placeholder="Что продаёте или предлагаете?"
          />
          <span id="ad-title-hint" className={styles.hint}>
            От 5 до {TITLE_MAX} символов
          </span>
          {errorText('title')}
        </div>

        <div className={styles.field}>
          <label htmlFor="ad-category" className={styles.label}>
            Категория <span aria-hidden="true">*</span>
          </label>
          <select {...a11y('category')} className={styles.input} value={values.category} required>
            <option value="">— выберите —</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errorText('category')}
        </div>

        <div className={styles.field}>
          <label htmlFor="ad-price" className={styles.label}>
            Цена, ₽ <span aria-hidden="true">*</span>
          </label>
          <input
            {...a11y('price', 'ad-price-hint')}
            type="number"
            min="0"
            inputMode="numeric"
            className={styles.input}
            value={values.price}
            required
          />
          <span id="ad-price-hint" className={styles.hint}>
            0 — отдам бесплатно
          </span>
          {errorText('price')}
        </div>

        <div className={styles.field}>
          <label htmlFor="ad-city" className={styles.label}>
            Город <span aria-hidden="true">*</span>
          </label>
          <input
            {...a11y('city')}
            type="text"
            className={styles.input}
            value={values.city}
            autoComplete="address-level2"
            required
          />
          {errorText('city')}
        </div>

        <div className={styles.field}>
          <label htmlFor="ad-status" className={styles.label}>
            Статус
          </label>
          <select {...a11y('status')} className={styles.input} value={values.status}>
            {Object.entries(STATUSES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {errorText('status')}
        </div>

        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="ad-image" className={styles.label}>
            Ссылка на фото
          </label>
          <div className={styles.imageRow}>
            <AdImage src={imagePreview} alt="Предпросмотр фото" className={styles.preview} />
            <div className={styles.imageInput}>
              <input
                {...a11y('image', 'ad-image-hint')}
                type="url"
                className={styles.input}
                value={values.image}
                placeholder="https://..."
              />
              <span id="ad-image-hint" className={styles.hint}>
                Необязательно. Без фото или при битой ссылке покажем заглушку.
              </span>
              {errorText('image')}
            </div>
          </div>
        </div>

        <div className={`${styles.field} ${styles.wide}`}>
          <label htmlFor="ad-description" className={styles.label}>
            Описание объявления <span aria-hidden="true">*</span>
          </label>
          <textarea
            {...a11y('description', 'ad-description-counter')}
            rows={6}
            className={`${styles.input} ${styles.textarea} ${overLimit ? styles.overLimit : ''}`}
            value={values.description}
            required
            placeholder="Состояние, комплектация, условия встречи…"
          />
          {/* Мягкий лимит: ввод не обрезается, но показываем предупреждение */}
          <div className={styles.counterRow}>
            <span
              id="ad-description-counter"
              className={`${styles.counter} ${nearLimit ? styles.counterNear : ''} ${overLimit ? styles.counterOver : ''}`}
              aria-live="polite"
            >
              {descriptionLength} / {DESCRIPTION_SOFT_LIMIT}
              {overLimit && ` — превышение на ${descriptionLength - DESCRIPTION_SOFT_LIMIT}`}
            </span>
          </div>
          {errorText('description')}
        </div>
      </div>

      <PromotionCalculator
        value={values.promotionOptions}
        onChange={handlePromotionChange}
        daysError={showError('days')}
        onDaysBlur={() => setTouched((prev) => ({ ...prev, days: true }))}
      />

      <div className={styles.buttons}>
        <button type="submit" className={styles.submit}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className={styles.cancel} onClick={onCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
