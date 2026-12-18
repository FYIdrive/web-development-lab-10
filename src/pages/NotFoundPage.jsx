import { Link, useLocation } from 'react-router-dom';
import styles from './Page.module.css';

export default function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <section className={styles.notFound} aria-labelledby="not-found-title">
      <p className={styles.code} aria-hidden="true">
        404
      </p>
      <h1 id="not-found-title" className={styles.title}>
        Страница не найдена
      </h1>
      <p className={styles.subtitle}>
        Адреса <code>{pathname}</code> на сайте нет.
      </p>
      <Link to="/" className={styles.primaryLink}>
        На главную
      </Link>
    </section>
  );
}
