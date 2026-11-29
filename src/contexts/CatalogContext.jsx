import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCatalog } from '../services/catalogService';
import { friendlyError } from '../services/authService';
import { isOnSale } from '../utils/catalogFilters';

// status: 'loading' | 'ready' | 'error'
const CatalogContext = createContext(null);

const discountOf = (p) => (isOnSale(p) ? 1 - p.salePrice / p.price : 0);

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', categories: [], products: [], banners: [], source: '', error: '' });

  const load = useCallback(async () => {
    setState((s) => (s.products.length ? s : { ...s, status: 'loading', error: '' }));
    try {
      const catalog = await fetchCatalog();
      setState({ status: 'ready', error: '', ...catalog });
    } catch (error) {
      setState((s) => (s.products.length ? s : { ...s, status: 'error', error: friendlyError(error) }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Atualiza a média/quantidade de avaliações de um produto nesta sessão (os cartões refletem a nova avaliação)
  const applyReviewStats = useCallback((productId, { rating, count }) => {
    setState((s) => ({
      ...s,
      products: s.products.map((p) => (p.id === productId ? { ...p, rating, reviewCount: count } : p)),
    }));
  }, []);

  const value = useMemo(() => {
    const byId = new Map(state.products.map((p) => [p.id, p]));
    const sections = {
      promo: state.products.filter(isOnSale).sort((a, b) => discountOf(b) - discountOf(a)),
      popular: [...state.products].sort((a, b) => b.popularity - a.popularity).slice(0, 8),
      newest: [...state.products].sort((a, b) => b.createdAtMs - a.createdAtMs).slice(0, 8),
      recommended: [...state.products].sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating).slice(0, 6),
    };
    return { ...state, sections, getProduct: (id) => byId.get(id), refresh: load, applyReviewStats };
  }, [state, load, applyReviewStats]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog deve ser usado dentro de <CatalogProvider>');
  return context;
}
