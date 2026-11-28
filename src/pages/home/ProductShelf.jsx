import { ProductCard } from '../../components';
import styles from './ProductShelf.module.css';

// Fila horizontal de produtos
export function ProductShelf({ products, isFavorite, onPress, onToggleFavorite }) {
  return (
    <div className={styles.shelf}>
      {products.map((product) => (
        <div className={styles.item} key={product.id}>
          <ProductCard product={product} isFavorite={isFavorite(product.id)} onPress={onPress} onToggleFavorite={onToggleFavorite} />
        </div>
      ))}
    </div>
  );
}
