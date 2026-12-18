import { useNavigate } from 'react-router-dom';
import { useAdsContext } from '../../context/useAdsContext.js';
import { STATUSES } from '../../utils/constants.js';
import styles from './OwnAdActions.module.css';

// Управление собственным объявлением: смена статуса, правка, удаление
export default function OwnAdActions({ ad, onDeleted }) {
  const { changeStatus, deleteAd } = useAdsContext();
  const navigate = useNavigate();
  const selectId = `status-${ad.id}`;

  const handleDelete = () => {
    if (window.confirm(`Удалить объявление «${ad.title}»?`)) {
      deleteAd(ad.id);
      onDeleted?.();
    }
  };

  return (
    <div className={styles.actions}>
      <label htmlFor={selectId} className={styles.label}>
        Статус
      </label>
      <select
        id={selectId}
        className={styles.select}
        value={ad.status}
        onChange={(event) => changeStatus(ad.id, event.target.value)}
      >
        {Object.entries(STATUSES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <div className={styles.buttons}>
        <button type="button" className={styles.edit} onClick={() => navigate(`/create?edit=${ad.id}`)}>
          Изменить
        </button>
        <button type="button" className={styles.delete} onClick={handleDelete}>
          Удалить
        </button>
      </div>
    </div>
  );
}
