import { Bell, ShoppingBag } from 'lucide-react';
import {
  AppHeader, Button, CategoryCard, EmptyState, IconButton, ProductGrid, ProductGridSkeleton, SearchBar, SectionHeader, Skeleton,
} from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCatalog } from '../contexts/CatalogContext';
import { useNotifications } from '../contexts/NotificationsContext';
import { useProductActions } from '../hooks/useProductActions';
import { BannerCarousel } from './home/BannerCarousel';
import { ProductShelf } from './home/ProductShelf';
import styles from './HomePage.module.css';

export default function HomePage() {
  const navigation = useNavigation();
  const auth = useAuth();
  const cart = useCart();
  const notifications = useNotifications();
  const catalog = useCatalog();
  const actions = useProductActions();

  const firstName = (auth.profile?.displayName ?? '').trim().split(/\s+/)[0];
  const { sections } = catalog;

  const handleBanner = (banner) => {
    const { action } = banner;
    if (action?.type === 'promo') actions.openExplore({ onlyPromo: true });
    else if (action?.type === 'new') actions.openExplore({ sort: 'newest' });
    else if (action?.type === 'category') actions.openExplore({ categoryId: action.categoryId });
    else actions.openExplore({});
  };

  const header = (
    <AppHeader
      leading={
        <div className={styles.hello}>
          <p className={styles.greeting}>{firstName ? `Olá, ${firstName}` : 'Olá'}</p>
          <p className={styles.sub}>O que vamos comprar hoje?</p>
        </div>
      }
      trailing={
        <>
          <IconButton icon={Bell} label={notifications.unread ? `Notificações, ${notifications.unread} por ler` : 'Notificações'} badge={notifications.unread} onClick={() => navigation.push('notifications')} />
          <IconButton icon={ShoppingBag} label="Carrinho" badge={cart.count} onClick={() => navigation.setTab('cart')} />
        </>
      }
    />
  );

  if (catalog.status === 'error') {
    return (
      <Screen header={header}>
        <EmptyState kind="error" title="Não foi possível carregar a loja" description={catalog.error} actionLabel="Tentar novamente" onAction={catalog.refresh} />
      </Screen>
    );
  }

  if (catalog.status === 'loading') {
    return (
      <Screen header={header}>
        <Skeleton height={56} radius={18} />
        <Skeleton height={172} radius={22} style={{ marginTop: 16 }} />
        <div className={styles.chipsSkeleton}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width={132} height={56} radius={16} />
          ))}
        </div>
        <ProductGridSkeleton count={4} />
      </Screen>
    );
  }

  if (!catalog.products.length) {
    return (
      <Screen header={header}>
        <EmptyState kind="generic" title="A loja ainda está vazia" description="Ainda não há produtos publicados. Volta em breve." />
      </Screen>
    );
  }

  const open = actions.openProduct;
  const shared = { isFavorite: actions.isFavorite, onPress: open, onToggleFavorite: actions.toggleFavorite };

  return (
    <Screen header={header}>
      <SearchBar asButton placeholder="O que estás à procura?" onPress={() => actions.openExplore({ focus: true })} />

      {catalog.banners.length > 0 && (
        <div className={styles.banner}>
          <BannerCarousel banners={catalog.banners} onAction={handleBanner} />
        </div>
      )}

      <SectionHeader title="Categorias" onAction={() => actions.openExplore({})} />
      <div className={styles.chips}>
        {catalog.categories.map((category) => (
          <CategoryCard key={category.id} category={category} onPress={() => actions.openExplore({ categoryId: category.id })} />
        ))}
      </div>

      {sections.promo.length > 0 && (
        <>
          <SectionHeader title="Em promoção" onAction={() => actions.openExplore({ onlyPromo: true })} />
          <ProductShelf products={sections.promo.slice(0, 8)} {...shared} />
        </>
      )}

      <SectionHeader title="Populares" onAction={() => actions.openExplore({ sort: 'popular' })} />
      <ProductShelf products={sections.popular} {...shared} />

      <SectionHeader title="Novidades" onAction={() => actions.openExplore({ sort: 'newest' })} />
      <ProductGrid products={sections.newest.slice(0, 4)} {...shared} />

      <SectionHeader title="Recomendados para ti" />
      <ProductGrid products={sections.recommended.slice(0, 4)} {...shared} />

      <div className={styles.more}>
        <Button variant="soft" fullWidth onClick={() => actions.openExplore({})}>
          Ver todos os produtos
        </Button>
      </div>
    </Screen>
  );
}
