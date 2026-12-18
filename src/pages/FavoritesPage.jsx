import { Link, useSearchParams } from 'react-router-dom';
import AdList from '../components/AdList/AdList.jsx';
import OwnAdActions from '../components/OwnAdActions/OwnAdActions.jsx';
import { EmptyState } from '../components/StatusView/StatusView.jsx';
import { useAdsContext } from '../context/useAdsContext.js';
import styles from './Page.module.css';

const TABS = [
  { key: 'favorites', label: 'Избранное' },
  { key: 'own', label: 'Мои объявления' },
];

export default function FavoritesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favorites, ownAds } = useAdsContext();
  const activeTab = searchParams.get('tab') === 'own' ? 'own' : 'favorites';
  const lists = { favorites, own: ownAds };
  const ads = lists[activeTab];

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>Избранное и мои объявления</h1>
      </header>

      <div className={styles.tabs} role="tablist" aria-label="Списки объявлений">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`tab-${tab.key}`}
            aria-selected={activeTab === tab.key}
            aria-controls={`panel-${tab.key}`}
            className={styles.tab}
            onClick={() => setSearchParams(tab.key === 'own' ? { tab: 'own' } : {}, { replace: true })}
          >
            {tab.label}
            <span className={styles.tabCount}>{lists[tab.key].length}</span>
          </button>
        ))}
      </div>

      <section id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {ads.length === 0 ? (
          activeTab === 'favorites' ? (
            <EmptyState title="В избранном пока пусто">
              <p>Нажмите ♡ на карточке, чтобы сохранить объявление.</p>
              <Link to="/" className={styles.primaryLink}>
                Смотреть ленту
              </Link>
            </EmptyState>
          ) : (
            <EmptyState title="У вас пока нет объявлений">
              <Link to="/create" className={styles.primaryLink}>
                Подать первое объявление
              </Link>
            </EmptyState>
          )
        ) : (
          <AdList ads={ads} renderActions={activeTab === 'own' ? (ad) => <OwnAdActions ad={ad} /> : undefined} />
        )}
      </section>
    </div>
  );
}
