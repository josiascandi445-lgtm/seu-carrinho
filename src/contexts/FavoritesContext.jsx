import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { fetchRemoteFavorites, saveRemoteFavorites } from '../services/favoritesService';
import { getItem, setItem } from '../services/storage';

// Favoritos: guardados no dispositivo (por utilizador ou "guest") e, com sessão iniciada, sincronizados
// num único documento favorites/{uid}. Ao entrar, os favoritos do visitante juntam-se aos da conta.
const FavoritesContext = createContext(null);
const localKey = (owner) => `sc:favorites:${owner}`;

const readLocal = async (owner) => {
  try {
    const parsed = JSON.parse((await getItem(localKey(owner))) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function FavoritesProvider({ children }) {
  const auth = useAuth();
  const uid = auth.status === 'signedIn' ? auth.user.uid : null;
  const owner = uid ?? 'guest';

  const [ids, setIds] = useState([]);
  const idsRef = useRef([]);
  const ownerRef = useRef(owner);
  const ready = useRef(false);
  const syncTimer = useRef(0);

  useEffect(() => {
    let cancelled = false;
    ownerRef.current = owner;
    ready.current = false;
    (async () => {
      let merged = await readLocal(owner);
      if (uid) {
        merged = [...merged, ...(await readLocal('guest'))];
        try {
          merged = [...merged, ...(await fetchRemoteFavorites(uid))];
        } catch {
          /* offline: usa os locais */
        }
      }
      if (cancelled) return;
      const unique = [...new Set(merged)];
      idsRef.current = unique;
      setIds(unique);
      ready.current = true;
      setItem(localKey(owner), JSON.stringify(unique));
    })();
    return () => {
      cancelled = true;
    };
  }, [owner, uid]);

  const persist = useCallback(
    (next) => {
      setItem(localKey(ownerRef.current), JSON.stringify(next));
      if (!uid) return;
      window.clearTimeout(syncTimer.current);
      syncTimer.current = window.setTimeout(() => saveRemoteFavorites(uid, next).catch(() => {}), 800);
    },
    [uid],
  );

  const toggle = useCallback(
    (productId) => {
      if (!ready.current) return false;
      const current = idsRef.current;
      const exists = current.includes(productId);
      const next = exists ? current.filter((id) => id !== productId) : [productId, ...current];
      idsRef.current = next;
      setIds(next);
      persist(next);
      return !exists;
    },
    [persist],
  );

  const value = useMemo(() => ({ ids, isFavorite: (id) => ids.includes(id), toggle }), [ids, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites deve ser usado dentro de <FavoritesProvider>');
  return context;
}
