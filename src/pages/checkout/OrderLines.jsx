import { ProductImage } from '../../components';
import { formatKz } from '../../utils/format';
import styles from './OrderLines.module.css';

// Linhas de produtos (usado no checkout, no sucesso e no detalhe do pedido).
// items: { name, image, size, color, quantity, unitPrice }
export function OrderLines({ items }) {
  return (
    <ul className={styles.list}>
      {items.map((item, index) => (
        <li key={`${item.productId}-${index}`} className={styles.line}>
          <div className={styles.thumb}>
            <ProductImage src={item.image} alt="" />
          </div>
          <div className={styles.text}>
            <p className={styles.name}>{item.name}</p>
            <p className={styles.variant}>
              {[item.size ? `Tamanho ${item.size}` : null, item.color, `${item.quantity} ${item.quantity === 1 ? 'unidade' : 'unidades'}`].filter(Boolean).join(' · ')}
            </p>
          </div>
          <span className={styles.price}>{formatKz(item.unitPrice * item.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}

// Subtotal, descontos, entrega e total
export function OrderTotals({ subtotal, discount, delivery, total }) {
  return (
    <div className={styles.totals}>
      <div className={styles.row}>
        <span>Subtotal</span>
        <span>{formatKz(subtotal)}</span>
      </div>
      <div className={styles.row}>
        <span>Descontos demonstrativos</span>
        <span className={styles.discount}>{discount > 0 ? `-${formatKz(discount)}` : formatKz(0)}</span>
      </div>
      {delivery && (
        <div className={styles.row}>
          <span>{delivery.label}</span>
          <span>{delivery.fee > 0 ? formatKz(delivery.fee) : 'Grátis'}</span>
        </div>
      )}
      <div className={`${styles.row} ${styles.total}`}>
        <span>Total</span>
        <span>{formatKz(total)}</span>
      </div>
    </div>
  );
}
