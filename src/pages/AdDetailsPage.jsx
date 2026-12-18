import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import AdImage from '../components/AdImage/AdImage.jsx';
import StatusBadge from '../components/StatusBadge/StatusBadge.jsx';
import FavoriteButton from '../components/FavoriteButton/FavoriteButton.jsx';
import OwnAdActions from '../components/OwnAdActions/OwnAdActions.jsx';
import StatusView, { EmptyState } from '../components/StatusView/StatusView.jsx';
import { useAdsContext } from '../context/useAdsContext.js';
import { useAdDetails } from '../hooks/useAdDetails.js';
import { formatDate, formatPrice } from '../utils/formatters.js';
import pageStyles from './Page.module.css';
import styles from './AdDetailsPage.module.css';

export default function AdDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { ownAds } = useAdsContext();

  // Откуда пришли (лента с фильтрами, избранное) — передаётся через state ссылки
  const from = location.state?.from;
  const justSaved = location.state?.saved;

  // Своё объявление уже есть в контексте; чужое загружаем из API по id
  const ownAd = ownAds.find((ad) => ad.id === id);
  const remote = useAdDetails(ownAd ? null : id);
  const ad = ownAd ?? remote.ad;
  const status = ownAd ? 'success' : remote.status;

  const handleBack = () => navigate(from ?? '/');
  const backLabel = from?.startsWith('/favorites') ? 'Назад к избранному' : 'Назад к ленте';

  return (
    <div className={pageStyles.page}>
      <button type="button" className={pageStyles.backButton} onClick={handleBack}>
        <span aria-hidden="true">←</span> {backLabel}
      </button>

      {remote.notFound ? (
        <EmptyState title="Объявление не найдено">
          <p>Возможно, его удалили или ссылка содержит ошибку (id: {id}).</p>
          <Link to="/" className={pageStyles.primaryLink}>
            Перейти к ленте
          </Link>
        </EmptyState>
      ) : (
        <StatusView status={status} error={remote.error} onRetry={remote.retry} loadingText="Загружаем объявление…">
          {ad && (
            <>
              {justSaved && (
                <p className={pageStyles.notice} role="status">
                  Объявление сохранено.
                </p>
              )}
              <article className={styles.details}>
                <div className={styles.media}>
                  <AdImage src={ad.image} alt={ad.title} className={styles.image} />
                </div>

                <div className={styles.info}>
                  <div className={styles.badges}>
                    <StatusBadge status={ad.status} />
                    {ad.promotionOptions?.vip && <span className={styles.vip}>VIP</span>}
                    {ad.promotionOptions?.top && <span className={styles.top}>В топе</span>}
                    {ad.isOwn && <span className={styles.own}>Ваше объявление</span>}
                  </div>
                  <h1 className={pageStyles.title}>{ad.title}</h1>
                  <p className={styles.price}>{formatPrice(ad.price)}</p>

                  <dl className={styles.props}>
                    <div>
                      <dt>Категория</dt>
                      <dd>{ad.category}</dd>
                    </div>
                    <div>
                      <dt>Город</dt>
                      <dd>{ad.city}</dd>
                    </div>
                    <div>
                      <dt>Размещено</dt>
                      <dd>{formatDate(ad.createdAt)}</dd>
                    </div>
                  </dl>

                  <FavoriteButton ad={ad} withText />

                  {ad.isOwn && (
                    <section className={styles.ownPanel} aria-labelledby="own-actions-title">
                      <h2 id="own-actions-title" className={styles.sectionTitle}>
                        Управление объявлением
                      </h2>
                      <OwnAdActions
                        ad={ad}
                        onDeleted={() => navigate('/favorites?tab=own', { replace: true })}
                      />
                    </section>
                  )}
                </div>

                <section className={styles.description} aria-labelledby="description-title">
                  <h2 id="description-title" className={styles.sectionTitle}>
                    Описание
                  </h2>
                  <p>{ad.description}</p>
                </section>
              </article>

              {remote.related.length > 0 && (
                <section aria-labelledby="related-title" className={styles.related}>
                  <h2 id="related-title" className={styles.sectionTitle}>
                    Похожие объявления
                  </h2>
                  <ul className={styles.relatedList}>
                    {remote.related.map((item) => (
                      <li key={item.id}>
                        {/* Переход между объявлениями отменяет прошлый запрос (AbortController) */}
                        <Link to={`/ad/${item.id}`} state={{ from }} className={styles.relatedLink}>
                          <AdImage src={item.image} alt={item.title} className={styles.relatedImage} />
                          <span className={styles.relatedTitle}>{item.title}</span>
                          <span className={styles.relatedPrice}>{formatPrice(item.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </StatusView>
      )}
    </div>
  );
}
