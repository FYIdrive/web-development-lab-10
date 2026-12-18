import AdCard from '../AdCard/AdCard.jsx';
import styles from './AdList.module.css';

export default function AdList({ ads, renderActions }) {
  return (
    <ul className={styles.list}>
      {ads.map((ad) => (
        // Стабильный ключ — id объявления, а не индекс массива
        <li key={ad.id} className={styles.item}>
          <AdCard ad={ad}>{renderActions?.(ad)}</AdCard>
        </li>
      ))}
    </ul>
  );
}
