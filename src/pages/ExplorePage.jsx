import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader, CategoryCard, EmptyState, ProductGrid, ProductGridSkeleton, SearchBar, SectionHeader, Button } from '../components';
import { Screen } from '../navigation/Screen';
import { useCatalog } from '../contexts/CatalogContext';
import { useExplore } from '../contexts/ExploreContext';
import { useProductActions } from '../hooks/useProductActions';
import { SORT_OPTIONS, filterProducts } from '../utils/catalogFilters';
import { FilterSheet } from './explore/FilterSheet';
import styles from './ExplorePage.module.css';

export default function ExplorePage() {
  const catalog = useCatalog();
  const explore = useExplore();
  const actions = useProductActions();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const chipsRef = useRef(null);

  const { query, filters } = explore;
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(
    () => filterProducts(catalog.products, { query: deferredQuery, ...filters }),
    [catalog.products, deferredQuery, filters],
  );

  const filtersActive = filters.onlyPromo || filters.minPrice != null || filters.maxPrice != null || filters.sort !== 'relevance';
  const anyActive = Boolean(query.trim()) || filtersActive || Boolean(filters.categoryId);
  const sortLabel = SORT_OPTIONS.find((o) => o.id === filters.sort)?.label;
  // Mantém a categoria escolhida visível na fila de chips
  useEffect(() => {
    chipsRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [filters.categoryId, catalog.status]);

  const setCategory = (categoryId) => explore.setFilters({ ...filters, categoryId });

  return (
    <Screen header={<AppHeader title="Explorar" />}>
      <SearchBar
        value={query}
        onChange={explore.setQuery}
        placeholder="Pesquisar produtos"
        onFilterPress={() => setFiltersOpen(true)}
        filterActive={filtersActive}
        focusSignal={explore.focusNonce}
      />

      {catalog.status === 'ready' && catalog.categories.length > 0 && (
        <div ref={chipsRef} className={styles.chips} role="group" aria-label="Categorias">
          <CategoryCard category={{ id: 'all', name: 'Todas' }} active={!filters.categoryId} onPress={() => setCategory(null)} />
          {catalog.categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={{ id: category.id, name: category.name }}
              active={filters.categoryId === category.id}
              onPress={() => setCategory(filters.categoryId === category.id ? null : category.id)}
            />
          ))}
        </div>
      )}

      {catalog.status === 'ready' && !anyActive && catalog.categories.length > 0 && (
        <>
          <SectionHeader title="Categorias" />
          <div className={styles.tiles}>
            {catalog.categories.map((category) => (
              <CategoryCard key={category.id} category={category} variant="tile" onPress={() => setCategory(category.id)} />
            ))}
          </div>
        </>
      )}

      {catalog.status === 'loading' && <div className={styles.results}><ProductGridSkeleton count={6} /></div>}

      {catalog.status === 'error' && (
        <EmptyState kind="error" title="Não foi possível carregar os produtos" description={catalog.error} actionLabel="Tentar novamente" onAction={catalog.refresh} />
      )}

      {catalog.status === 'ready' && (
        <>
          <div className={styles.summary}>
            <p>
              <strong>{results.length}</strong> {results.length === 1 ? 'produto' : 'produtos'}
              {filtersActive && filters.sort !== 'relevance' ? ` · ${sortLabel}` : ''}
            </p>
            {anyActive && (
              <button type="button" className={styles.clear} onClick={explore.reset}>
                Limpar tudo
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <ProductGrid products={results} isFavorite={actions.isFavorite} onPress={actions.openProduct} onToggleFavorite={actions.toggleFavorite} />
          ) : (
            <EmptyState
              kind="search"
              title="Sem resultados"
              description={query.trim() ? `Não encontrámos nada para "${query.trim()}" com estes filtros.` : 'Nenhum produto corresponde aos filtros escolhidos.'}
              actionLabel="Limpar filtros"
              onAction={explore.reset}
            />
          )}
        </>
      )}

      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} filters={filters} onApply={(next) => explore.setFilters(next)} />
    </Screen>
  );
}
