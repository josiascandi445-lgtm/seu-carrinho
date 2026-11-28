import { useCallback } from 'react';
import { useNavigation } from '../navigation/NavigationContext';
import { useExplore } from '../contexts/ExploreContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useToast } from '../contexts/ToastContext';

// Ações comuns às listas de produtos (abrir detalhes, favoritar) e atalhos para o Explorar.
export function useProductActions() {
  const navigation = useNavigation();
  const favorites = useFavorites();
  const explore = useExplore();
  const toast = useToast();

  const openProduct = useCallback((product) => navigation.push('product', { id: product.id }), [navigation]);

  const toggleFavorite = useCallback(
    (product) => {
      const added = favorites.toggle(product.id);
      toast.show(added ? 'Adicionado aos favoritos' : 'Removido dos favoritos', { type: 'info', duration: 1600 });
    },
    [favorites, toast],
  );

  const openExplore = useCallback(
    (options) => {
      explore.apply(options);
      navigation.setTab('explore');
    },
    [explore, navigation],
  );

  return { openProduct, toggleFavorite, isFavorite: favorites.isFavorite, openExplore };
}
