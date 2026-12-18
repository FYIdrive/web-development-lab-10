import { Link, useLocation } from 'react-router-dom';
import AdImage from '../AdImage/AdImage.jsx';
import StatusBadge from '../StatusBadge/StatusBadge.jsx';
import FavoriteButton from '../FavoriteButton/FavoriteButton.jsx';
import { formatPrice } from '../../utils/formatters.js';
import styles from './AdCard.module.css';

export default function AdCard({ ad, children }) {
  const location = useLocation();
  const promo = ad.promotionOptions ?? {};
  const className = [styles.card, promo.highlight ? styles.highlight : '', promo.vip ? styles.vip : '']
    .filter(Boolean)
    .join(' ');

  return (
    <article className={className}>
      <div className={styles.media}>
        <AdImage src={ad.image} alt={ad.title} className={styles.image} />
        <div className={styles.badges}>
          {promo.vip && <span className={styles.vipBadge}>VIP</span>}
          {promo.top && <span className={styles.topBadge}>Топ</span>}
          {ad.isOwn && <span className={styles.ownBadge}>Моё</span>}
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.meta}>
          <span>{ad.category}</span>
          <StatusBadge status={ad.status} />
        </div>
        <h3 className={styles.title}>
          {/* В state передаём текущий URL с фильтрами, чтобы вернуться к ним */}
          <Link to={`/ad/${ad.id}`} state={{ from: location.pathname + location.search }} className={styles.link}>
            {ad.title}
          </Link>
        </h3>
        <p className={styles.price}>{formatPrice(ad.price)}</p>
        <div className={styles.footer}>
          <span className={styles.city}>{ad.city}</span>
          <FavoriteButton ad={ad} />
        </div>
        {children && <div className={styles.extra}>{children}</div>}
      </div>
    </article>
  );
}
