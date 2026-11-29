import { Badge, Button, DemoNotice } from '../../components';
import { ORDER_STATUSES } from '../../services/orderService';
import { OrderLines, OrderTotals } from './OrderLines';
import styles from './OrderSuccess.module.css';

// Ecrã final: animação de sucesso, número do pedido, produtos, total e estado demonstrativo.
export function OrderSuccess({ order, onOrders, onContinue }) {
  return (
    <div className={styles.root}>
      <div className={styles.hero}>
        <svg className={styles.check} viewBox="0 0 120 120" aria-hidden="true">
          <circle className={styles.ripple} cx="60" cy="60" r="44" />
          <circle className={styles.disc} cx="60" cy="60" r="44" />
          <path className={styles.tick} d="M40 62 L55 77 L82 46" fill="none" />
        </svg>
        <h1 className={styles.title}>Pedido simulado com sucesso</h1>
        <p className={styles.sub}>Isto foi uma simulação: não foi cobrado nenhum valor.</p>
      </div>

      <section className={styles.card}>
        <p className={styles.label}>Número do pedido</p>
        <p className={styles.number} data-selectable>
          {order.number}
        </p>
        <Badge tone="neutral">{ORDER_STATUSES[order.status] ?? order.status}</Badge>
      </section>

      <section className={styles.card}>
        <OrderLines items={order.items} />
        <div className={styles.divider} />
        <OrderTotals subtotal={order.subtotal} discount={order.discount} delivery={order.delivery} total={order.total} />
      </section>

      <DemoNotice />

      <div className={styles.actions}>
        <Button size="lg" fullWidth onClick={onContinue}>
          Continuar a explorar
        </Button>
        <Button size="lg" fullWidth variant="soft" onClick={onOrders}>
          Ver os meus pedidos
        </Button>
      </div>
    </div>
  );
}
