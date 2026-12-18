import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAdsContext } from '../../context/useAdsContext.js';
import SummaryPanel from '../SummaryPanel/SummaryPanel.jsx';
import styles from './Layout.module.css';

const navClass = ({ isActive }) => (isActive ? `${styles.navLink} ${styles.active}` : styles.navLink);

export default function Layout() {
  const { favorites } = useAdsContext();
  const { pathname } = useLocation();

  // При смене страницы прокручиваем к началу
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.logo} aria-label="Рядом — на главную">
            <span className={styles.logoMark} aria-hidden="true">Р</span>
            <span>Рядом</span>
          </Link>
          <nav aria-label="Основная навигация">
            <ul className={styles.navList}>
              <li>
                <NavLink to="/" end className={navClass}>
                  Лента
                </NavLink>
              </li>
              <li>
                <NavLink to="/create" className={navClass}>
                  Подать объявление
                </NavLink>
              </li>
              <li>
                <NavLink to="/favorites" className={navClass}>
                  Избранное
                  {favorites.length > 0 && (
                    <span className={styles.counter} aria-label={`${favorites.length} в избранном`}>
                      {favorites.length}
                    </span>
                  )}
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main className={styles.main} id="main">
        <Outlet />
      </main>

      <aside className={styles.sidebar} aria-label="Сводка">
        <SummaryPanel />
      </aside>

      <footer className={styles.footer}>
        <p>© 2026 «Рядом» — учебная доска объявлений. Лабораторная работа №10, вариант 3.</p>
      </footer>
    </div>
  );
}
