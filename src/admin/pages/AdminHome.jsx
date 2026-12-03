import { LayoutGrid, Package, Receipt, RefreshCw, Star, Users } from 'lucide-react';
import { AppHeader, EmptyState, IconButton, ListGroup, ListRow, LoadingScreen } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useNavigation } from '../../navigation/NavigationContext';
import { useCatalog } from '../../contexts/CatalogContext';
import { formatKz } from '../../utils/format';
import { timeAgo } from '../../utils/time';
import { AdminGuard } from '../components/AdminGuard';
import { BarChart, HBars } from '../components/Charts';
import { StatCard } from '../components/StatCard';
import { useAsync } from '../hooks/useAsync';
import { useReloadOnFocus } from '../hooks/useReloadOnFocus';
import { fetchCounts, fetchRecentOrders, fetchRecentReviews, fetchTopViews, fetchUsers } from '../services/adminService';
import styles from '../admin.module.css';
import local from './AdminHome.module.css';

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

function ordersPerDay(orders) {
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push({ start: d.getTime(), label: WEEKDAYS[d.getDay()], value: 0 });
  }
  orders.forEach((order) => {
    const slot = [...days].reverse().find((d) => order.createdAtMs >= d.start);
    if (slot) slot.value += 1;
  });
  return days;
}

function Dashboard() {
  const navigation = useNavigation();
  const catalog = useCatalog();
  const counts = useAsync(fetchCounts, []);
  const orders = useAsync(() => fetchRecentOrders(100), []);
  const views = useAsync(() => fetchTopViews(5), []);
  const reviews = useAsync(() => fetchRecentReviews(10), []);
  const users = useAsync(() => fetchUsers(5), []);

  const reloadAll = () => [counts, orders, views, reviews, users].forEach((q) => q.reload());
  useReloadOnFocus(reloadAll);

  const nameOf = (id) => catalog.getProduct(id)?.name ?? `Produto ${id.slice(0, 6)}`;
  const failed = [counts, orders].find((q) => q.status === 'error');

  const activity = [
    ...(orders.data ?? []).slice(0, 10).map((o) => ({ id: `o-${o.id}`, at: o.createdAtMs, text: `Novo pedido ${o.number} · ${formatKz(o.total)}` })),
    ...(reviews.data ?? []).map((r) => ({ id: `r-${r.id}`, at: r.createdAtMs, text: `Avaliação ${r.rating}★ em ${nameOf(r.productId)} (${r.userName})` })),
    ...(users.data ?? []).map((u) => ({ id: `u-${u.id}`, at: u.createdAtMs, text: `Novo utilizador: ${u.displayName}` })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 8);

  return (
    <Screen header={<AppHeader back title="Painel administrativo" trailing={<IconButton icon={RefreshCw} label="Atualizar" onClick={reloadAll} />} />}>
      {failed && <EmptyState kind="error" title="Não foi possível carregar os dados" description={failed.error} actionLabel="Tentar novamente" onAction={reloadAll} />}

      <div className={styles.grid2}>
        <StatCard icon={Package} label="Produtos" value={counts.data?.products} onPress={() => navigation.push('adminProducts')} />
        <StatCard icon={Users} label="Utilizadores" value={counts.data?.users} onPress={() => navigation.push('adminUsers')} />
        <StatCard icon={Receipt} label="Pedidos demonstrativos" value={counts.data?.orders} onPress={() => navigation.push('adminOrders')} />
        <StatCard icon={Star} label="Avaliações" value={counts.data?.reviews} onPress={() => navigation.push('adminReviews')} />
      </div>

      <section className={`${styles.card} ${local.first}`}>
        <h2 className={styles.heading}>Pedidos nos últimos 7 dias</h2>
        {orders.status === 'loading' ? <LoadingScreen inline /> : <BarChart data={ordersPerDay(orders.data ?? [])} ariaLabel="Pedidos por dia" />}
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Produtos mais vistos</h2>
        <HBars data={(views.data ?? []).map((v) => ({ label: nameOf(v.productId), value: v.count }))} empty="Ainda sem visualizações (contam-se as de utilizadores com sessão)." />
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Produtos populares</h2>
        <HBars data={catalog.sections.popular.slice(0, 5).map((p) => ({ label: p.name, value: p.popularity }))} />
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Atividade recente</h2>
        {activity.length === 0 ? (
          <p className={styles.note}>Sem atividade ainda.</p>
        ) : (
          <ul className={styles.list}>
            {activity.map((a) => (
              <li key={a.id} className={local.activity}>
                <span>{a.text}</span>
                <time className={styles.note}>{timeAgo(a.at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ListGroup title="Gestão">
        <ListRow icon={Package} label="Produtos" onPress={() => navigation.push('adminProducts')} />
        <ListRow icon={LayoutGrid} label="Categorias" onPress={() => navigation.push('adminCategories')} />
        <ListRow icon={Receipt} label="Pedidos" onPress={() => navigation.push('adminOrders')} />
        <ListRow icon={Star} label="Avaliações" onPress={() => navigation.push('adminReviews')} />
        <ListRow icon={Users} label="Utilizadores" onPress={() => navigation.push('adminUsers')} />
      </ListGroup>
    </Screen>
  );
}

export default function AdminHome() {
  return (
    <AdminGuard title="Painel administrativo">
      <Dashboard />
    </AdminGuard>
  );
}
