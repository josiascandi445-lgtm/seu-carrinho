import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AppHeader, Button, CartItem, EmptyState, LoadingScreen, Modal } from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCatalog } from '../contexts/CatalogContext';
import { useToast } from '../contexts/ToastContext';
import { effectivePrice } from '../utils/catalogFilters';
import { formatKz } from '../utils/format';
import styles from './CartPage.module.css';

export default function CartPage() {
  const navigation = useNavigation();
  const cart = useCart();
  const catalog = useCatalog();
  const toast = useToast();
  const auth = useAuth();
  const [loginPrompt, setLoginPrompt] = useState(false);

  // Junta cada linha do carrinho ao produto atual do catálogo (preços e stock sempre atualizados)
  const lines = cart.items.map((line) => ({ line, product: catalog.getProduct(line.productId) }));
  const active = lines.filter(({ product }) => product && product.stock > 0);
  const unavailable = lines.filter(({ product }) => !product || product.stock === 0);

  const subtotal = active.reduce((sum, { line, product }) => sum + product.price * Math.min(line.quantity, product.stock), 0);
  const total = active.reduce((sum, { line, product }) => sum + effectivePrice(product) * Math.min(line.quantity, product.stock), 0);
  const discount = subtotal - total;

  const remove = (key) => {
    cart.removeItem(key);
    toast.show('Produto removido do carrinho', { duration: 1800 });
  };

  // Visitantes precisam de conta para registar pedidos (exceto no modo de demonstração local, sem Firebase)
  const goCheckout = () => {
    if (auth.status === 'signedIn' || auth.status === 'unconfigured') navigation.push('checkout');
    else setLoginPrompt(true);
  };

  const toItem = ({ line, product }) => {
    const colorIndex = product.variants.colors.findIndex((c) => c.name === line.color);
    return {
      id: line.key,
      productId: product.id,
      name: product.name,
      image: product.images[colorIndex >= 0 ? colorIndex : 0] ?? product.images[0],
      variantLabel: [line.size ? `Tamanho ${line.size}` : null, line.color].filter(Boolean).join(' · '),
      price: product.price,
      salePrice: product.salePrice,
      quantity: Math.min(line.quantity, product.stock),
      maxQuantity: product.stock,
    };
  };

  if (!cart.loaded || catalog.status === 'loading') {
    return <Screen header={<AppHeader title="Carrinho" />}><LoadingScreen inline /></Screen>;
  }

  if (cart.items.length === 0) {
    return (
      <Screen header={<AppHeader title="Carrinho" />}>
        <EmptyState
          kind="cart"
          title="O teu carrinho está vazio"
          description="Adiciona produtos para os veres aqui."
          actionLabel="Explorar produtos"
          onAction={() => navigation.setTab('explore')}
        />
      </Screen>
    );
  }

  return (
    <Screen header={<AppHeader title="Carrinho" subtitle={`${cart.count} ${cart.count === 1 ? 'produto' : 'produtos'}`} />}>
      <div className={styles.list}>
        {active.map((entry) => (
          <CartItem
            key={entry.line.key}
            item={toItem(entry)}
            onQuantityChange={(item, quantity) => cart.setQuantity(item.id, quantity)}
            onRemove={(item) => remove(item.id)}
            onPress={(item) => navigation.push('product', { id: item.productId })}
          />
        ))}
        {unavailable.map(({ line, product }) => (
          <div className={styles.gone} key={line.key}>
            <div>
              <p className={styles.goneName}>{product?.name ?? 'Produto indisponível'}</p>
              <p className={styles.goneNote}>{product ? 'Esgotado de momento' : 'Já não está à venda'}</p>
            </div>
            <button type="button" className={styles.goneRemove} aria-label="Remover do carrinho" onClick={() => remove(line.key)}>
              <Trash2 size={18} strokeWidth={1.8} />
            </button>
          </div>
        ))}
      </div>

      {active.length > 0 && (
        <section className={styles.summary} aria-label="Resumo">
          <div className={styles.row}>
            <span>Subtotal</span>
            <span>{formatKz(subtotal)}</span>
          </div>
          <div className={styles.row}>
            <span>Descontos demonstrativos</span>
            <span className={styles.discount}>{discount > 0 ? `-${formatKz(discount)}` : formatKz(0)}</span>
          </div>
          <div className={`${styles.row} ${styles.total}`}>
            <span>Total</span>
            <span>{formatKz(total)}</span>
          </div>
        </section>
      )}

      <Button fullWidth size="lg" disabled={active.length === 0} className={styles.checkout} onClick={goCheckout}>
        Finalizar compra
      </Button>
      <p className={styles.note}>Checkout demonstrativo: nenhum pagamento real é processado.</p>

      <Modal open={loginPrompt} onClose={() => setLoginPrompt(false)} title="Inicia sessão para finalizar" variant="dialog">
        <p className={styles.promptText}>Precisas de uma conta para registar o teu pedido demonstrativo. O teu carrinho fica guardado.</p>
        <div className={styles.promptActions}>
          <Button size="sm" variant="soft" onClick={() => setLoginPrompt(false)}>Agora não</Button>
          <Button size="sm" onClick={() => { setLoginPrompt(false); auth.leaveGuest(); }}>Entrar ou criar conta</Button>
        </div>
      </Modal>
    </Screen>
  );
}
