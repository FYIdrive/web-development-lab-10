import { useAdsContext } from '../../context/useAdsContext.js';
import styles from './FavoriteButton.module.css';

export default function FavoriteButton({ ad, withText = false }) {
  const { favoriteIds, toggleFavorite } = useAdsContext();
  const isFavorite = favoriteIds.has(ad.id);
  const label = isFavorite ? 'Убрать из избранного' : 'В избранное';

  return (
    <button
      type="button"
      className={`${styles.button} ${isFavorite ? styles.on : ''} ${withText ? styles.wide : ''}`}
      aria-pressed={isFavorite}
      aria-label={withText ? undefined : `${label}: ${ad.title}`}
      title={label}
      onClick={() => toggleFavorite(ad)}
    >
      <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
      {withText && <span>{label}</span>}
    </button>
  );
}
