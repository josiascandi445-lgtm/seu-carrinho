import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getItem, setItem } from '../services/storage';

// Carrinho guardado no dispositivo (sobrevive ao fecho da app). Guarda só o essencial:
// { key, productId, size, color, quantity }. Preços e nomes vêm sempre do catálogo atual.
const STORAGE_KEY = 'sc:cart:v1';
const CartContext = createContext(null);

const lineKey = (productId, size, color) => [productId, size ?? '', color ?? ''].join('|');

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    getItem(STORAGE_KEY).then((raw) => {
      try {
        const saved = raw ? JSON.parse(raw) : [];
        if (Array.isArray(saved)) setItems(saved.filter((i) => i && i.productId && i.quantity > 0));
      } catch {
        /* dados inválidos: começa vazio */
      }
      hydrated.current = true;
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated.current) setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((productId, { size = null, color = null, quantity = 1, max = 99 } = {}) => {
    const key = lineKey(productId, size, color);
    setItems((current) => {
      const existing = current.find((i) => i.key === key);
      if (existing) return current.map((i) => (i.key === key ? { ...i, quantity: Math.min(max, i.quantity + quantity) } : i));
      return [...current, { key, productId, size, color, quantity: Math.min(max, quantity) }];
    });
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setItems((current) => current.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, quantity) } : i)));
  }, []);

  const removeItem = useCallback((key) => setItems((current) => current.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, loaded, count: items.reduce((sum, i) => sum + i.quantity, 0), addItem, setQuantity, removeItem, clear }),
    [items, loaded, addItem, setQuantity, removeItem, clear],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart deve ser usado dentro de <CartProvider>');
  return context;
}
