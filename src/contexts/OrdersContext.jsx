import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { friendlyError } from '../services/authService';
import { isFirebaseConfigured } from '../firebase';
import { LOCAL_OWNER, fetchOrders } from '../services/orderService';

// Pedidos demonstrativos do utilizador com sessão iniciada. status: 'idle' | 'loading' | 'ready' | 'error'
const OrdersContext = createContext(null);

export function OrdersProvider({ children }) {
  const auth = useAuth();
  // Sem Firebase configurado, os pedidos ficam guardados só neste dispositivo (modo de demonstração local)
  const uid = auth.status === 'signedIn' ? auth.user.uid : isFirebaseConfigured ? null : LOCAL_OWNER;
  const [state, setState] = useState({ status: 'idle', orders: [], error: '' });

  const load = useCallback(async () => {
    if (!uid) {
      setState({ status: 'idle', orders: [], error: '' });
      return;
    }
    setState((s) => ({ ...s, status: s.orders.length ? 'ready' : 'loading', error: '' }));
    try {
      setState({ status: 'ready', orders: await fetchOrders(uid), error: '' });
    } catch (error) {
      setState((s) => ({ ...s, status: 'error', error: friendlyError(error) }));
    }
  }, [uid]);

  useEffect(() => {
    load();
  }, [load]);

  const addOrder = useCallback((order) => setState((s) => ({ ...s, status: 'ready', orders: [order, ...s.orders] })), []);

  const value = useMemo(() => ({ ...state, refresh: load, addOrder }), [state, load, addOrder]);
  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const context = useContext(OrdersContext);
  if (!context) throw new Error('useOrders deve ser usado dentro de <OrdersProvider>');
  return context;
}
