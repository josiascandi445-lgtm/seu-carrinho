import { useEffect, useMemo, useRef, useState } from 'react';
import { CircleAlert, Store, Truck, Zap } from 'lucide-react';
import { AppHeader, Button, DemoNotice, EmptyState, Switch } from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCatalog } from '../contexts/CatalogContext';
import { useOrders } from '../contexts/OrdersContext';
import { registerBackHandler } from '../services/backButton';
import { friendlyError } from '../services/authService';
import { haptics } from '../services/haptics';
import { LOCAL_OWNER, createOrder } from '../services/orderService';
import { effectivePrice } from '../utils/catalogFilters';
import { cx } from '../utils/cx';
import { formatKz } from '../utils/format';
import { AddressForm } from './checkout/AddressForm';
import { OrderLines, OrderTotals } from './checkout/OrderLines';
import { OrderSuccess } from './checkout/OrderSuccess';
import { Stepper } from './checkout/Stepper';
import styles from './CheckoutPage.module.css';
import form from './auth/authForm.module.css';

const STEPS = ['Resumo', 'Morada', 'Entrega', 'Confirmar'];

// Opções de entrega FICTÍCIAS
const DELIVERY_OPTIONS = [
  { id: 'standard', label: 'Entrega standard', note: '3 a 5 dias úteis', fee: 1500, icon: Truck },
  { id: 'express', label: 'Entrega expresso', note: 'Em 24 horas', fee: 3500, icon: Zap },
  { id: 'pickup', label: 'Levantar na loja', note: 'Disponível em 2 horas · Luanda', fee: 0, icon: Store },
];

// Checkout exclusivamente DEMONSTRATIVO: nunca pede cartão, CVV, PIN nem dados bancários.
export default function CheckoutPage() {
  const navigation = useNavigation();
  const auth = useAuth();
  const cart = useCart();
  const catalog = useCatalog();
  const orders = useOrders();

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState(null);
  const [saveAddress, setSaveAddress] = useState(true);
  const [deliveryId, setDeliveryId] = useState('standard');
  const [accepted, setAccepted] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  const signedIn = auth.status === 'signedIn';

  // Linhas do carrinho com dados atuais do catálogo (só produtos com stock)
  const items = useMemo(
    () =>
      cart.items
        .map((line) => {
          const product = catalog.getProduct(line.productId);
          if (!product || product.stock <= 0) return null;
          const colorIndex = product.variants.colors.findIndex((c) => c.name === line.color);
          return {
            productId: product.id,
            name: product.name,
            image: product.images[colorIndex >= 0 ? colorIndex : 0] ?? product.images[0] ?? '',
            size: line.size ?? '',
            color: line.color ?? '',
            quantity: Math.min(line.quantity, product.stock),
            unitPrice: effectivePrice(product),
            price: product.price,
          };
        })
        .filter(Boolean),
    [cart.items, catalog],
  );

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const goods = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const discount = subtotal - goods;
  const delivery = DELIVERY_OPTIONS.find((o) => o.id === deliveryId);
  const total = goods + delivery.fee;

  // Botão voltar do Android: recua um passo; no primeiro passo (ou concluído) sai do checkout
  const stateRef = useRef({ step, order });
  stateRef.current = { step, order };
  useEffect(
    () =>
      registerBackHandler(() => {
        const { step: current, order: done } = stateRef.current;
        if (done || current === 0) return false;
        setStep(current - 1);
        return true;
      }),
    [],
  );

  // Ao mudar de passo (ou concluir), volta ao topo do ecrã
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('sc:scroll-top'));
  }, [step, order]);

  const initialAddress = address ?? auth.profile?.address ?? { fullName: auth.profile?.displayName ?? '', phone: auth.profile?.phone ?? '' };

  const goBack = () => (step > 0 ? setStep(step - 1) : navigation.pop());

  const submitAddress = async (value) => {
    setAddress(value);
    if (signedIn && saveAddress) {
      try {
        await auth.saveAddress(value);
      } catch {
        /* guardar a morada é opcional: não bloqueia a compra */
      }
    }
    setStep(2);
  };

  const placeOrder = async () => {
    setPlacing(true);
    setError('');
    try {
      const owner = signedIn ? auth.user.uid : LOCAL_OWNER;
      const created = await createOrder(owner, {
        items,
        subtotal,
        discount,
        delivery: { id: delivery.id, label: delivery.label, fee: delivery.fee },
        total,
        address,
      });
      orders.addOrder(created);
      cart.clear();
      haptics.success();
      setOrder(created);
    } catch (e) {
      setError(friendlyError(e));
      haptics.error();
    } finally {
      setPlacing(false);
    }
  };

  if (order) {
    return (
      <Screen header={<AppHeader title="Pedido concluído" />}>
        <OrderSuccess
          order={order}
          onOrders={() => navigation.push('orders')}
          onContinue={() => {
            navigation.popToRoot();
            navigation.setTab('explore');
          }}
        />
      </Screen>
    );
  }

  if (auth.suspended) {
    return (
      <Screen header={<AppHeader back title="Finalizar compra" />}>
        <EmptyState kind="error" title="Conta suspensa" description="A tua conta está suspensa e não pode criar pedidos. Contacta o suporte." actionLabel="Voltar" onAction={navigation.pop} />
      </Screen>
    );
  }

  if (items.length === 0) {
    return (
      <Screen header={<AppHeader back title="Finalizar compra" />}>
        <EmptyState kind="cart" title="Não há nada para finalizar" description="Adiciona produtos ao carrinho para continuares." actionLabel="Voltar" onAction={navigation.pop} />
      </Screen>
    );
  }

  return (
    <Screen header={<AppHeader back onBack={goBack} title="Finalizar compra" />}>
      <Stepper steps={STEPS} current={step} />

      {step === 0 && (
        <section className={styles.step} key="s0">
          <h2 className={styles.heading}>Resumo da compra</h2>
          <div className={styles.card}>
            <OrderLines items={items} />
            <div className={styles.divider} />
            <OrderTotals subtotal={subtotal} discount={discount} total={goods} />
          </div>
          <Button size="lg" fullWidth onClick={() => setStep(1)}>
            Continuar
          </Button>
        </section>
      )}

      {step === 1 && (
        <section className={styles.step} key="s1">
          <h2 className={styles.heading}>Morada demonstrativa</h2>
          <p className={styles.hint}>Podes usar dados fictícios. Esta morada não é usada para nenhuma entrega real.</p>
          <AddressForm initial={initialAddress} submitLabel="Continuar" onSubmit={submitAddress}>
            {signedIn && <Switch label="Guardar para próximas compras" checked={saveAddress} onChange={setSaveAddress} />}
          </AddressForm>
        </section>
      )}

      {step === 2 && (
        <section className={styles.step} key="s2">
          <h2 className={styles.heading}>Opção de entrega</h2>
          <p className={styles.hint}>Opções fictícias, apenas para a demonstração.</p>
          <div className={styles.options} role="radiogroup" aria-label="Opção de entrega">
            {DELIVERY_OPTIONS.map(({ id, label, note, fee, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={deliveryId === id}
                className={cx(styles.option, deliveryId === id && styles.optionOn)}
                onClick={() => {
                  haptics.tap();
                  setDeliveryId(id);
                }}
              >
                <span className={styles.optionIcon}><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
                <span className={styles.optionText}>
                  <strong>{label}</strong>
                  <small>{note}</small>
                </span>
                <span className={styles.optionFee}>{fee > 0 ? formatKz(fee) : 'Grátis'}</span>
              </button>
            ))}
          </div>
          <Button size="lg" fullWidth onClick={() => setStep(3)}>
            Continuar
          </Button>
        </section>
      )}

      {step === 3 && (
        <section className={styles.step} key="s3">
          <h2 className={styles.heading}>Resumo final</h2>
          <div className={styles.card}>
            <OrderLines items={items} />
            <div className={styles.divider} />
            <OrderTotals subtotal={subtotal} discount={discount} delivery={{ label: delivery.label, fee: delivery.fee }} total={total} />
          </div>
          <div className={styles.card}>
            <p className={styles.cardTitle}>Morada (demonstrativa)</p>
            <p className={styles.address}>
              {address.fullName}
              <br />
              {address.street}, {address.city}
              <br />
              {address.phone}
              {address.notes ? <><br />{address.notes}</> : null}
            </p>
          </div>

          <DemoNotice />
          <div className={styles.accept}>
            <Switch label="Compreendo que é uma simulação" checked={accepted} onChange={setAccepted} />
          </div>

          {error && (
            <p className={`${form.banner} ${form.error}`} role="alert">
              <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
          <Button size="lg" fullWidth loading={placing} disabled={!accepted} onClick={placeOrder}>
            Confirmar simulação
          </Button>
        </section>
      )}
    </Screen>
  );
}
