import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { AppHeader, Badge, Button, EmptyState, LoadingScreen, ProductImage, SearchBar } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useNavigation } from '../../navigation/NavigationContext';
import { assetUrl } from '../../utils/assets';
import { cx } from '../../utils/cx';
import { formatKz } from '../../utils/format';
import { normalizeText } from '../../utils/text';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { useReloadOnFocus } from '../hooks/useReloadOnFocus';
import { fetchAllProducts } from '../services/adminService';
import styles from '../admin.module.css';

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'published', label: 'Publicados' },
  { id: 'draft', label: 'Rascunhos' },
  { id: 'out', label: 'Sem stock' },
];

function ProductsList() {
  const navigation = useNavigation();
  const products = useAsync(fetchAllProducts, []);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  useReloadOnFocus(products.reload);

  const visible = useMemo(() => {
    const q = normalizeText(query);
    return (products.data ?? []).filter((p) => {
      if (filter === 'published' && !p.published) return false;
      if (filter === 'draft' && p.published) return false;
      if (filter === 'out' && p.stock > 0) return false;
      return !q || normalizeText(`${p.name} ${p.categoryName}`).includes(q);
    });
  }, [products.data, query, filter]);

  const header = <AppHeader back title="Produtos" subtitle={products.data ? `${products.data.length} no total` : undefined} />;
  const add = () => navigation.push('adminProductEdit', { id: null });

  if (products.status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (products.status === 'error') {
    return <Screen header={header}><EmptyState kind="error" title="Não foi possível carregar" description={products.error} actionLabel="Tentar novamente" onAction={products.reload} /></Screen>;
  }

  return (
    <Screen header={header}>
      <SearchBar value={query} onChange={setQuery} placeholder="Pesquisar produtos" />
      <div className={styles.chips}>
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className={cx(styles.chip, filter === f.id && styles.chipOn)} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <ul className={styles.list} style={{ marginTop: 12 }}>
        {visible.map((p) => (
          <li key={p.id}>
            <button type="button" className={styles.row} onClick={() => navigation.push('adminProductEdit', { id: p.id })}>
              <div className={styles.thumb}><ProductImage src={assetUrl(p.images?.[0])} alt="" /></div>
              <div className={styles.rowText}>
                <span className={styles.rowTitle}>{p.name}</span>
                <span className={styles.rowMeta}>{formatKz(p.salePrice && p.salePrice < p.price ? p.salePrice : p.price)} · {p.stock} em stock</span>
                <span className={styles.rowMeta}>{p.categoryName}</span>
              </div>
              <Badge tone={p.published ? 'lime' : 'neutral'}>{p.published ? 'Publicado' : 'Rascunho'}</Badge>
            </button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <EmptyState kind="search" title="Sem produtos" description="Nenhum produto corresponde à pesquisa ou ao filtro." />}
      <div style={{ height: 70 }} />
      <Button className={styles.fab} icon={Plus} onClick={add}>Novo produto</Button>
    </Screen>
  );
}

export default function AdminProducts() {
  return (
    <AdminGuard title="Produtos">
      <ProductsList />
    </AdminGuard>
  );
}
