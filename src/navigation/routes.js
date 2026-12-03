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
  admin: { component: lazy(() => import('../admin/pages/AdminHome')), tabBar: false },
  adminProducts: { component: lazy(() => import('../admin/pages/AdminProducts')), tabBar: false },
  adminProductEdit: { component: lazy(() => import('../admin/pages/AdminProductEdit')), tabBar: false },
  adminCategories: { component: lazy(() => import('../admin/pages/AdminCategories')), tabBar: false },
  adminOrders: { component: lazy(() => import('../admin/pages/AdminOrders')), tabBar: false },
  adminOrderDetail: { component: lazy(() => import('../admin/pages/AdminOrderDetail')), tabBar: false },
  adminReviews: { component: lazy(() => import('../admin/pages/AdminReviews')), tabBar: false },
  adminUsers: { component: lazy(() => import('../admin/pages/AdminUsers')), tabBar: false },
  adminUserDetail: { component: lazy(() => import('../admin/pages/AdminUserDetail')), tabBar: false },
  editProfile: { component: lazy(() => import('../pages/EditProfilePage')), tabBar: false },
};
