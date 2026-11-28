import { useEffect, useState } from 'react';
import { BadgeCheck, Check, Heart, ShoppingBag } from 'lucide-react';
import {
  AppHeader, Badge, Button, ColorPicker, EmptyState, IconButton, ProductGallery, QuantityStepper, RatingStars, SizePicker,
} from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useCart } from '../contexts/CartContext';
import { useCatalog } from '../contexts/CatalogContext';
import { useToast } from '../contexts/ToastContext';
import { useProductActions } from '../hooks/useProductActions';
import { fetchReviews } from '../services/catalogService';
import { haptics } from '../services/haptics';
import { discountPercent, formatKz } from '../utils/format';
import { effectivePrice } from '../utils/catalogFilters';
import styles from './ProductPage.module.css';

const formatDate = (ms) => (ms ? new Date(ms).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export default function ProductPage({ params }) {
  const navigation = useNavigation();
  const cart = useCart();
  const toast = useToast();
  const catalog = useCatalog();
  const actions = useProductActions();
  const product = catalog.getProduct(params.id);

  const [size, setSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  const [colorIndex, setColorIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchReviews(params.id)
      .then((list) => alive && setReviews(list))
      .catch(() => alive && setReviews([]));
    return () => {
      alive = false;
    };
  }, [params.id]);

  const cartButton = <IconButton icon={ShoppingBag} label="Carrinho" badge={cart.count} onClick={() => navigation.setTab('cart')} />;

  if (!product) {
    return (
      <Screen header={<AppHeader back title="Detalhes" trailing={cartButton} />}>
        <EmptyState kind="generic" title="Produto indisponível" description="Este produto já não está à venda ou o link está incorreto." actionLabel="Voltar" onAction={navigation.pop} />
      </Screen>
    );
  }

  const { variants } = product;
  const percent = discountPercent(product.price, product.salePrice);
  const unit = effectivePrice(product);
  const soldOut = product.stock === 0;
  const lowStock = !soldOut && product.stock <= 5;
  const favorite = actions.isFavorite(product.id);
  const color = variants.colors[colorIndex];
  const needsSize = variants.sizes.length > 0;

  const addToCart = () => {
    if (needsSize && !size) {
      setSizeError(true);
      haptics.error();
      toast.error('Escolhe um tamanho primeiro');
      return;
    }
    cart.addItem(product.id, { size, color: color?.name ?? null, quantity, max: product.stock });
    haptics.success();
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const footer = (
    <div className={styles.footer}>
      <div className={styles.total}>
        <span>Preço total</span>
        <strong>{formatKz(unit * quantity)}</strong>
      </div>
      <Button
        className={styles.add}
        icon={justAdded ? Check : ShoppingBag}
        disabled={soldOut}
        onClick={addToCart}
      >
        {soldOut ? 'Esgotado' : justAdded ? 'Adicionado' : 'Adicionar ao carrinho'}
      </Button>
    </div>
  );

  return (
    <Screen header={<AppHeader back title="Detalhes" trailing={cartButton} />} footer={footer}>
      <ProductGallery images={product.images} alt={product.name} activeIndex={product.images[colorIndex] ? colorIndex : undefined} />

      <div className={styles.titleRow}>
        <div className={styles.titleText}>
          <p className={styles.category}>{product.categoryName}</p>
          <h1 className={styles.name}>{product.name}</h1>
        </div>
        <IconButton
          key={favorite ? 'on' : 'off'}
          icon={Heart}
          label={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          variant="surface"
          className={favorite ? styles.fav : undefined}
          aria-pressed={favorite}
          onClick={() => actions.toggleFavorite(product)}
        />
      </div>

      <div className={styles.priceRow}>
        <span className={styles.price}>{formatKz(unit)}</span>
        {percent > 0 && (
          <>
            <span className={styles.old}>{formatKz(product.price)}</span>
            <Badge>-{percent}%</Badge>
          </>
        )}
      </div>

      <div className={styles.meta}>
        <RatingStars value={product.rating} count={product.reviewCount} showValue size={15} />
        {soldOut ? <Badge tone="danger">Esgotado</Badge> : lowStock ? <Badge tone="danger">Restam {product.stock}</Badge> : <Badge tone="neutral">Em stock</Badge>}
      </div>

      <div className={styles.store}>
        <span className={styles.storeLogo} aria-hidden="true">
          {product.store?.name?.[0] ?? 'L'}
        </span>
        <div className={styles.storeText}>
          <p className={styles.storeName}>
            {product.store?.name ?? 'Loja'}
            {product.store?.verified && <BadgeCheck size={16} strokeWidth={2.2} className={styles.verified} aria-label="Loja verificada" />}
          </p>
          <p className={styles.storeInfo}>{product.store?.location ?? 'Loja oficial'}</p>
        </div>
      </div>

      {needsSize && (
        <section className={styles.block}>
          <h2 className={styles.label}>Tamanho{sizeError && <span className={styles.errorText}> · escolhe um tamanho</span>}</h2>
          <SizePicker
            options={variants.sizes}
            value={size}
            invalid={sizeError}
            onChange={(value) => {
              setSize(value);
              setSizeError(false);
            }}
          />
        </section>
      )}

      {variants.colors.length > 0 && (
        <section className={styles.block}>
          <h2 className={styles.label}>
            Cor <span className={styles.muted}>· {color?.name}</span>
          </h2>
          <ColorPicker options={variants.colors} value={colorIndex} onChange={setColorIndex} />
        </section>
      )}

      <section className={styles.block}>
        <div className={styles.qtyRow}>
          <h2 className={styles.label}>Quantidade</h2>
          <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, product.stock)} />
        </div>
      </section>

      <section className={styles.block}>
        <h2 className={styles.label}>Descrição</h2>
        <p className={styles.description} data-selectable>
          {product.description}
        </p>
      </section>

      <section className={styles.block}>
        <h2 className={styles.label}>Avaliações</h2>
        <div className={styles.summary}>
          <span className={styles.avg}>{product.rating.toFixed(1).replace('.', ',')}</span>
          <div>
            <RatingStars value={product.rating} size={16} />
            <p className={styles.count}>
              {product.reviewCount} {product.reviewCount === 1 ? 'avaliação' : 'avaliações'}
            </p>
          </div>
        </div>
        {reviews === null && <p className={styles.muted}>A carregar avaliações…</p>}
        {reviews?.length === 0 && <p className={styles.muted}>Ainda não há avaliações.</p>}
        <ul className={styles.reviews}>
          {(reviews ?? []).slice(0, 3).map((review) => (
            <li key={review.id} className={styles.review}>
              <div className={styles.reviewHead}>
                <strong>{review.userName}</strong>
                <span className={styles.muted}>{formatDate(review.createdAtMs)}</span>
              </div>
              <RatingStars value={review.rating} size={13} />
              <p className={styles.reviewText} data-selectable>
                {review.comment}
              </p>
              {review.demo && <span className={styles.demo}>Avaliação de demonstração</span>}
            </li>
          ))}
        </ul>
      </section>
    </Screen>
  );
}
