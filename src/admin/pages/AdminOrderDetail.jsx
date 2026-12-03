import { useState } from 'react';
import { Check } from 'lucide-react';
import { AppHeader, Button, DemoNotice, EmptyState, LoadingScreen } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useNavigation } from '../../navigation/NavigationContext';
import { useToast } from '../../contexts/ToastContext';
import { friendlyError } from '../../services/authService';
import { haptics } from '../../services/haptics';
import { ORDER_STATUSES } from '../../services/orderService';
import { cx } from '../../utils/cx';
import { formatDateTime } from '../../utils/time';
import { OrderLines, OrderTotals } from '../../pages/checkout/OrderLines';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { fetchOrderById, updateOrderStatus } from '../services/adminService';
import styles from '../admin.module.css';
import local from './AdminOrderDetail.module.css';

function Detail({ id }) {
  const navigation = useNavigation();
  const toast = useToast();
  const order = useAsync(() => fetchOrderById(id), [id]);
  const [saving, setSaving] = useState(null);
  const header = <AppHeader back title={order.data?.number ?? 'Pedido'} subtitle={order.data ? formatDateTime(order.data.createdAtMs) : undefined} />;

  if (order.status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (order.status === 'error' || !order.data) {
    return <Screen header={header}><EmptyState kind="orders" title="Pedido não encontrado" description={order.error} actionLabel="Voltar" onAction={navigation.pop} /></Screen>;
  }

  const o = order.data;

  const change = async (status) => {
    if (status === o.status || saving) return;
    setSaving(status);
    try {
      await updateOrderStatus(o.id, status);
      haptics.success();
      toast.success(`Estado: ${ORDER_STATUSES[status]}`);
      await order.reload();
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setSaving(null);
    }
  };

  return (
    <Screen header={header}>
      <section className={styles.card}>
        <h2 className={styles.heading}>Estado (demonstrativo)</h2>
        <div className={local.statuses} role="radiogroup" aria-label="Estado do pedido">
          {Object.entries(ORDER_STATUSES).map(([status, label]) => (
            <button
              key={status}
              type="button"
              role="radio"
              aria-checked={o.status === status}
              disabled={Boolean(saving)}
              className={cx(local.status, o.status === status && local.on, status === 'cancelado' && local.cancel)}
              onClick={() => change(status)}
            >
              <span>{label}</span>
              {o.status === status && <Check size={18} strokeWidth={2.4} aria-hidden="true" />}
              {saving === status && <span className={local.spin} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <p className={styles.note}>O cliente vê a mudança de estado no seu histórico e nas notificações.</p>
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Produtos</h2>
        <OrderLines items={o.items} />
        <OrderTotals subtotal={o.subtotal} discount={o.discount} delivery={o.delivery} total={o.total} />
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Entrega (demonstrativa)</h2>
        <p className={local.address} data-selectable>
          {o.address.fullName}<br />{o.address.street}, {o.address.city}<br />{o.address.phone}
          {o.address.notes ? <><br />{o.address.notes}</> : null}
        </p>
        <p className={styles.note}>Estes dados só são usados para tratar este pedido. Não os partilhes.</p>
      </section>

      <Button variant="soft" onClick={() => navigation.push('adminUserDetail', { id: o.userId })}>Ver cliente</Button>
      <div style={{ height: 16 }} />
      <DemoNotice />
    </Screen>
  );
}

export default function AdminOrderDetail({ params }) {
  return (
    <AdminGuard title="Pedido">
      <Detail id={params.id} />
    </AdminGuard>
  );
}
