import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AdForm from '../components/AdForm/AdForm.jsx';
import { EmptyState } from '../components/StatusView/StatusView.jsx';
import { useAdsContext } from '../context/useAdsContext.js';
import { DEFAULT_PROMOTION } from '../utils/constants.js';
import { EMPTY_AD } from '../utils/formDefaults.js';
import styles from './Page.module.css';

// Превращаем сущность Ad в значения управляемой формы (числа → строки)
function toFormValues(ad) {
  return {
    title: ad.title,
    category: ad.category,
    price: String(ad.price),
    city: ad.city,
    status: ad.status,
    image: ad.image ?? '',
    description: ad.description,
    promotionOptions: {
      ...DEFAULT_PROMOTION,
      ...ad.promotionOptions,
      days: ad.promotionOptions?.days || DEFAULT_PROMOTION.days,
    },
  };
}

export default function CreatePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { ownAds, createAd, updateAd } = useAdsContext();

  const editId = searchParams.get('edit');
  const editingAd = editId ? ownAds.find((ad) => ad.id === editId) : null;

  if (editId && !editingAd) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Редактирование</h1>
        <EmptyState title="Объявление не найдено">
          <p>Редактировать можно только собственные объявления.</p>
          <Link to="/favorites?tab=own" className={styles.primaryLink}>
            Мои объявления
          </Link>
        </EmptyState>
      </div>
    );
  }

  const handleSubmit = (values) => {
    const id = editingAd ? editingAd.id : createAd(values).id;
    if (editingAd) updateAd(id, values);
    navigate(`/ad/${id}`, { state: { from: '/favorites?tab=own', saved: true } });
  };

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.title}>{editingAd ? 'Редактирование объявления' : 'Новое объявление'}</h1>
        <p className={styles.subtitle}>
          Поля со звёздочкой обязательны. Стоимость продвижения считается автоматически.
        </p>
      </header>

      <AdForm
        key={editingAd?.id ?? 'new'}
        initialValues={editingAd ? toFormValues(editingAd) : EMPTY_AD}
        submitLabel={editingAd ? 'Сохранить изменения' : 'Опубликовать'}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
