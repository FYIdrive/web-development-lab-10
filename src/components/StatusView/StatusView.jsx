import styles from './StatusView.module.css';

export function Loader({ text = 'Загружаем объявления…' }) {
  return (
    <div className={styles.box} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <p>{text}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className={`${styles.box} ${styles.error}`} role="alert">
      <p className={styles.title}>Не удалось загрузить данные</p>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className={styles.button} onClick={onRetry}>
          Повторить
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = 'Ничего не найдено', children }) {
  return (
    <div className={styles.box}>
      <p className={styles.title}>{title}</p>
      {children}
    </div>
  );
}

/**
 * Универсальный переключатель состояний загрузки.
 * status: 'idle' | 'loading' | 'error' | 'success'; при success и пустом списке — EmptyState.
 */
export default function StatusView({ status, error, onRetry, isEmpty, emptyContent, loadingText, children }) {
  if (status === 'idle' || status === 'loading') return <Loader text={loadingText} />;
  if (status === 'error') return <ErrorState message={error} onRetry={onRetry} />;
  if (isEmpty) return emptyContent ?? <EmptyState />;
  return children;
}
