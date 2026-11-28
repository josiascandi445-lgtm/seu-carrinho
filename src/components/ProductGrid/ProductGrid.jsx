import { ProductCard, ProductCardSkeleton } from '../ProductCard/ProductCard';
import styles from './ProductGrid.module.css';

export function ProductGrid({ products, isFavorite, onPress, onToggleFavorite }) {
  return (
    <div className={styles.grid}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isFavorite={isFavorite(product.id)}
          onPress={onPress}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="A carregar produtos">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
