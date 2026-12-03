import { useMemo, useState } from 'react';
import { AppHeader, Badge, Button, EmptyState, LoadingScreen, Modal, RatingStars } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useCatalog } from '../../contexts/CatalogContext';
import { useToast } from '../../contexts/ToastContext';
import { friendlyError } from '../../services/authService';
import { cx } from '../../utils/cx';
import { formatDateTime } from '../../utils/time';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { useReloadOnFocus } from '../hooks/useReloadOnFocus';
import { deleteReviewAsAdmin, fetchRecentReviews, recountProductRating, setReviewStatus } from '../services/adminService';
import styles from '../admin.module.css';
import local from './AdminReviews.module.css';

const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'visible', label: 'Visíveis' },
  { id: 'hidden', label: 'Ocultas' },
];

function Reviews() {
  const catalog = useCatalog();
  const toast = useToast();
  const reviews = useAsync(() => fetchRecentReviews(100), []);
  const [filter, setFilter] = useState('all');
  const [removing, setRemoving] = useState(null);
  const [busyId, setBusyId] = useState(null);
  useReloadOnFocus(reviews.reload);

  const visible = useMemo(() => (reviews.data ?? []).filter((r) => filter === 'all' || r.status === filter), [reviews.data, filter]);
  const header = <AppHeader back title="Avaliações" subtitle="Moderação" />;
  const productName = (id) => catalog.getProduct(id)?.name ?? `Produto ${id.slice(0, 6)}`;

  if (reviews.status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (reviews.status === 'error') return <Screen header={header}><EmptyState kind="error" title="Não foi possível carregar" description={reviews.error} actionLabel="Tentar novamente" onAction={reviews.reload} /></Screen>;

  // Depois de moderar, atualiza a média do produto (o cliente não pode fazê-lo)
  const afterChange = async (productId) => {
    try {
      catalog.applyReviewStats(productId, await recountProductRating(productId));
    } catch {
      /* a média pode ser recalculada no editor do produto */
    }
    await reviews.reload();
  };

  const toggle = async (review) => {
    setBusyId(review.id);
    try {
      await setReviewStatus(review.id, review.status === 'visible' ? 'hidden' : 'visible');
      toast.success(review.status === 'visible' ? 'Avaliação ocultada' : 'Avaliação visível outra vez');
      await afterChange(review.productId);
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    const review = removing;
    setBusyId(review.id);
    try {
      await deleteReviewAsAdmin(review.id);
      toast.success('Avaliação removida');
      setRemoving(null);
      await afterChange(review.productId);
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen header={header}>
      <div className={styles.chips} style={{ marginTop: 4 }}>
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className={cx(styles.chip, filter === f.id && styles.chipOn)} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
        ))}
      </div>
      {visible.length === 0 ? (
        <EmptyState kind="notifications" title="Sem avaliações" description="Nenhuma avaliação corresponde ao filtro." />
      ) : (
        <ul className={styles.list} style={{ marginTop: 12 }}>
          {visible.map((r) => (
            <li key={r.id} className={cx(styles.card, local.review, r.status === 'hidden' && local.hidden)} style={{ marginBottom: 0 }}>
              <div className={local.head}>
                <strong>{productName(r.productId)}</strong>
                {r.status === 'hidden' && <Badge tone="danger">Oculta</Badge>}
              </div>
              <div className={local.head}>
                <RatingStars value={r.rating} size={14} />
                <span className={styles.note}>{r.userName} · {formatDateTime(r.createdAtMs)}</span>
              </div>
              <p className={local.text} data-selectable>{r.comment}</p>
              {r.photoDataUrl && <img className={local.photo} src={r.photoDataUrl} alt="Fotografia da avaliação" draggable={false} />}
              {r.demo && <span className={local.demo}>Avaliação de demonstração</span>}
              <div className={local.actions}>
                <Button size="sm" variant="soft" onClick={() => toggle(r)} loading={busyId === r.id}>{r.status === 'visible' ? 'Ocultar' : 'Mostrar'}</Button>
                <Button size="sm" variant="danger" onClick={() => setRemoving(r)} disabled={busyId === r.id}>Remover</Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(removing)} onClose={() => !busyId && setRemoving(null)} title="Remover avaliação?" variant="dialog" dismissible={!busyId}>
        <p className={styles.note}>A avaliação de {removing?.userName} será apagada para sempre. Se só queres escondê-la, usa “Ocultar”.</p>
        <div className={styles.actions}>
          <Button size="sm" variant="soft" onClick={() => setRemoving(null)} disabled={Boolean(busyId)}>Cancelar</Button>
          <Button size="sm" variant="danger" onClick={remove} loading={Boolean(busyId)}>Remover</Button>
        </div>
      </Modal>
    </Screen>
  );
}

export default function AdminReviews() {
  return (
    <AdminGuard title="Avaliações">
      <Reviews />
    </AdminGuard>
  );
}
