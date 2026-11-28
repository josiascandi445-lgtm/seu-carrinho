import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Estado da pesquisa/filtros do separador Explorar. Fica aqui para a Home poder abrir o Explorar já filtrado.
const ExploreContext = createContext(null);

const emptyFilters = { categoryId: null, onlyPromo: false, minPrice: null, maxPrice: null, sort: 'relevance' };

export function ExploreProvider({ children }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [focusNonce, setFocusNonce] = useState(0);

  const apply = useCallback(({ query: nextQuery = '', focus = false, ...next } = {}) => {
    setQuery(nextQuery);
    setFilters({ ...emptyFilters, ...next });
    if (focus) setFocusNonce((n) => n + 1);
  }, []);

  const reset = useCallback(() => {
    setQuery('');
    setFilters(emptyFilters);
  }, []);

  const value = useMemo(
    () => ({ query, setQuery, filters, setFilters, focusNonce, apply, reset }),
    [query, filters, focusNonce, apply, reset],
  );
  return <ExploreContext.Provider value={value}>{children}</ExploreContext.Provider>;
}

export function useExplore() {
  const context = useContext(ExploreContext);
  if (!context) throw new Error('useExplore deve ser usado dentro de <ExploreProvider>');
  return context;
}
