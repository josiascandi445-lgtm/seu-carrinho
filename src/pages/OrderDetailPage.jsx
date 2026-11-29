import { Check } from 'lucide-react';
import { AppHeader, DemoNotice, EmptyState } from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useOrders } from '../contexts/OrdersContext';
import { ORDER_STATUSES } from '../services/orderService';
import { cx } from '../utils/cx';
import { formatDateTime } from '../utils/time';
import { OrderLines, OrderTotals } from './checkout/OrderLines';
import styles from './OrderDetailPage.module.css';

const FLOW = ['recebido', 'em_preparacao', 'enviado', 'entregue'];

export default function OrderDetailPage({ params }) {
  const navigation = useNavigation();
  const { orders } = useOrders();
  const order = orders.find((o) => o.id === params.id);

  if (!order) {
    return (
      <Screen header={<AppHeader back title="Pedido" />}>
        <EmptyState kind="orders" title="Pedido não encontrado" actionLabel="Voltar" onAction={navigation.pop} />
      </Screen>
    );
  }

  const cancelled = order.status === 'cancelado';
  const currentIndex = FLOW.indexOf(order.status);

  return (
    <Screen header={<AppHeader back title={order.number} subtitle={formatDateTime(order.createdAtMs)} />}>
      <section className={styles.card}>
        <h2 className={styles.heading}>Estado (demonstrativo)</h2>
        {cancelled ? (
          <p className={styles.cancelled}>{ORDER_STATUSES.cancelado}</p>
        ) : (
          <ol className={styles.timeline}>
            {FLOW.map((status, index) => (
              <li key={status} className={cx(styles.item, index <= currentIndex && styles.reached, index === currentIndex && styles.current)}>
                <span className={styles.dot}>{index <= currentIndex && <Check size={13} strokeWidth={3} aria-hidden="true" />}</span>
                <span>{ORDER_STATUSES[status]}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Produtos</h2>
        <OrderLines items={order.items} />
        <div className={styles.divider} />
        <OrderTotals subtotal={order.subtotal} discount={order.discount} delivery={order.delivery} total={order.total} />
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Morada (demonstrativa)</h2>
        <p className={styles.address} data-selectable>
          {order.address.fullName}
          <br />
          {order.address.street}, {order.address.city}
          <br />
          {order.address.phone}
          {order.address.notes ? <><br />{order.address.notes}</> : null}
        </p>
      </section>

      <DemoNotice />
    </Screen>
  );
}
