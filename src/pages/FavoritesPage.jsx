import { AppHeader, EmptyState, ProductGrid } from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useCatalog } from '../contexts/CatalogContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useProductActions } from '../hooks/useProductActions';

export default function FavoritesPage() {
  const navigation = useNavigation();
  const catalog = useCatalog();
  const favorites = useFavorites();
  const actions = useProductActions();

  const products = favorites.ids.map((id) => catalog.getProduct(id)).filter(Boolean);

  return (
    <Screen header={<AppHeader title="Favoritos" subtitle={products.length ? `${products.length} ${products.length === 1 ? 'produto' : 'produtos'}` : undefined} />}>
      {products.length === 0 ? (
        <EmptyState
          kind="favorites"
          title="Ainda não tens favoritos"
          description="Toca no coração de um produto para o guardares aqui."
          actionLabel="Explorar produtos"
          onAction={() => navigation.setTab('explore')}
        />
      ) : (
        <ProductGrid products={products} isFavorite={actions.isFavorite} onPress={actions.openProduct} onToggleFavorite={actions.toggleFavorite} />
      )}
    </Screen>
  );
}
