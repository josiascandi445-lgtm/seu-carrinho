import { ChevronRight } from 'lucide-react';
import { AppHeader, Badge, Button, EmptyState, LoadingScreen } from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useAuth } from '../contexts/AuthContext';
import { useOrders } from '../contexts/OrdersContext';
import { ORDER_STATUSES } from '../services/orderService';
import { formatKz } from '../utils/format';
import { formatDateTime } from '../utils/time';
import styles from './OrdersPage.module.css';

export default function OrdersPage() {
  const navigation = useNavigation();
  const auth = useAuth();
  const { status, orders, error, refresh } = useOrders();
  const header = <AppHeader back title="Histórico de pedidos" />;

  if (auth.status !== 'signedIn' && auth.status !== 'unconfigured') {
    return (
      <Screen header={header}>
        <EmptyState kind="orders" title="Inicia sessão" description="Entra na tua conta para veres os teus pedidos." />
      </Screen>
    );
  }
  if (status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (status === 'error') {
    return (
      <Screen header={header}>
        <EmptyState kind="error" title="Não foi possível carregar os pedidos" description={error} actionLabel="Tentar novamente" onAction={refresh} />
      </Screen>
    );
  }
  if (orders.length === 0) {
    return (
      <Screen header={header}>
        <EmptyState kind="orders" title="Ainda não tens pedidos" description="Os pedidos simulados aparecem aqui." actionLabel="Explorar produtos" onAction={() => { navigation.popToRoot(); navigation.setTab('explore'); }} />
      </Screen>
    );
  }

  return (
    <Screen header={header}>
      <ul className={styles.list}>
        {orders.map((order) => (
          <li key={order.id}>
            <button type="button" className={styles.card} onClick={() => navigation.push('orderDetail', { id: order.id })}>
              <div className={styles.top}>
                <strong className={styles.number}>{order.number}</strong>
                <Badge tone="neutral">{ORDER_STATUSES[order.status] ?? order.status}</Badge>
              </div>
              <p className={styles.meta}>
                {formatDateTime(order.createdAtMs)} · {order.items.reduce((sum, i) => sum + i.quantity, 0)} produtos
              </p>
              <div className={styles.bottom}>
                <span className={styles.total}>{formatKz(order.total)}</span>
                <ChevronRight size={18} strokeWidth={1.9} aria-hidden="true" />
              </div>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="soft" size="sm" className={styles.refresh} onClick={refresh}>
        Atualizar
      </Button>
    </Screen>
  );
}
