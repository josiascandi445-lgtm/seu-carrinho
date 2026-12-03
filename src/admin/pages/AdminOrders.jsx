import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { AppHeader, Badge, EmptyState, LoadingScreen } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useNavigation } from '../../navigation/NavigationContext';
import { ORDER_STATUSES } from '../../services/orderService';
import { cx } from '../../utils/cx';
import { formatKz } from '../../utils/format';
import { formatDateTime } from '../../utils/time';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { useReloadOnFocus } from '../hooks/useReloadOnFocus';
import { fetchRecentOrders } from '../services/adminService';
import styles from '../admin.module.css';

const FILTERS = [{ id: 'all', label: 'Todos' }, ...Object.entries(ORDER_STATUSES).map(([id, label]) => ({ id, label }))];

function Orders() {
  const navigation = useNavigation();
  const orders = useAsync(() => fetchRecentOrders(100), []);
  const [filter, setFilter] = useState('all');
  useReloadOnFocus(orders.reload);

  const visible = useMemo(() => (orders.data ?? []).filter((o) => filter === 'all' || o.status === filter), [orders.data, filter]);
  const header = <AppHeader back title="Pedidos" subtitle="Demonstrativos" />;

  if (orders.status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (orders.status === 'error') return <Screen header={header}><EmptyState kind="error" title="Não foi possível carregar" description={orders.error} actionLabel="Tentar novamente" onAction={orders.reload} /></Screen>;

  return (
    <Screen header={header}>
      <div className={styles.chips} style={{ marginTop: 4 }}>
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className={cx(styles.chip, filter === f.id && styles.chipOn)} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
        ))}
      </div>
      {visible.length === 0 ? (
        <EmptyState kind="orders" title="Sem pedidos" description="Os pedidos simulados dos clientes aparecem aqui." />
      ) : (
        <ul className={styles.list} style={{ marginTop: 12 }}>
          {visible.map((o) => (
            <li key={o.id}>
              <button type="button" className={styles.row} onClick={() => navigation.push('adminOrderDetail', { id: o.id })}>
                <div className={styles.rowText}>
                  <span className={styles.rowTitle}>{o.number}</span>
                  <span className={styles.rowMeta}>{o.address?.fullName} · {formatDateTime(o.createdAtMs)}</span>
                  <span className={styles.rowMeta}>{formatKz(o.total)} · {o.items.reduce((sum, i) => sum + i.quantity, 0)} produtos</span>
                </div>
                <Badge tone={o.status === 'cancelado' ? 'danger' : 'neutral'}>{ORDER_STATUSES[o.status] ?? o.status}</Badge>
                <ChevronRight size={18} strokeWidth={1.9} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Screen>
  );
}

export default function AdminOrders() {
  return (
    <AdminGuard title="Pedidos">
      <Orders />
    </AdminGuard>
  );
}
