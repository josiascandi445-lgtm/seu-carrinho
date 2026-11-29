import { lazy } from 'react';
import HomePage from '../pages/HomePage';
import ExplorePage from '../pages/ExplorePage';
import FavoritesPage from '../pages/FavoritesPage';
import CartPage from '../pages/CartPage';
import ProfilePage from '../pages/ProfilePage';

// Registo de ecrãs. tabBar:false esconde a navegação inferior (ex.: detalhes do produto).
// Ecrãs secundários são carregados sob demanda (lazy) para manter o arranque leve.
export const routes = {
  home: { component: HomePage, tabBar: true },
  explore: { component: ExplorePage, tabBar: true },
  favorites: { component: FavoritesPage, tabBar: true },
  cart: { component: CartPage, tabBar: true },
  profile: { component: ProfilePage, tabBar: true },

  product: { component: lazy(() => import('../pages/ProductPage')), tabBar: false },
  checkout: { component: lazy(() => import('../pages/CheckoutPage')), tabBar: false },
  orders: { component: lazy(() => import('../pages/OrdersPage')), tabBar: false },
  orderDetail: { component: lazy(() => import('../pages/OrderDetailPage')), tabBar: false },
  notifications: { component: lazy(() => import('../pages/NotificationsPage')), tabBar: false },
  address: { component: lazy(() => import('../pages/AddressPage')), tabBar: false },
  editProfile: { component: lazy(() => import('../pages/EditProfilePage')), tabBar: false },
};
