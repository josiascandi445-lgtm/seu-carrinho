import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { useOrders } from './OrdersContext';
import { fetchBroadcastNotifications, fetchRemoteReads, saveRemoteReads } from '../services/notificationService';
import { ORDER_STATUSES } from '../services/orderService';
import { getItem, setItem } from '../services/storage';

// Junta as notificações gerais (promoções, novidades, avisos) com as atualizações dos pedidos do utilizador.
// O estado de leitura fica no dispositivo e, com sessão iniciada, em notificationReads/{uid}.
const NotificationsContext = createContext(null);
const readsKey = (owner) => `sc:reads:${owner}`;

export function NotificationsProvider({ children }) {
  const auth = useAuth();
  const { orders } = useOrders();
  const uid = auth.status === 'signedIn' ? auth.user.uid : null;
  const owner = uid ?? 'guest';

  const [broadcast, setBroadcast] = useState([]);
  const [readIds, setReadIds] = useState([]);
  const readRef = useRef([]);
  const syncTimer = useRef(0);

  useEffect(() => {
    let alive = true;
    fetchBroadcastNotifications()
      .then((list) => alive && setBroadcast(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      let ids = [];
      try {
        ids = JSON.parse((await getItem(readsKey(owner))) || '[]');
      } catch {
        ids = [];
      }
      if (uid) {
        try {
          ids = [...ids, ...(await fetchRemoteReads(uid))];
        } catch {
          /* offline */
        }
      }
      if (!alive) return;
      const unique = [...new Set(ids)];
      readRef.current = unique;
      setReadIds(unique);
    })();
    return () => {
      alive = false;
    };
  }, [owner, uid]);

  const items = useMemo(() => {
    const fromOrders = orders.map((order) => ({
      id: `order-${order.id}-${order.status}`,
      type: 'order',
      title: `Pedido ${order.number}`,
      body: `Estado: ${ORDER_STATUSES[order.status] ?? order.status}. Pedido demonstrativo, sem pagamento real.`,
      createdAtMs: order.createdAtMs,
      orderId: order.id,
    }));
    return [...fromOrders, ...broadcast].sort((a, b) => b.createdAtMs - a.createdAtMs).map((n) => ({ ...n, read: readIds.includes(n.id) }));
  }, [orders, broadcast, readIds]);

  const persist = useCallback(
    (next) => {
      readRef.current = next;
      setReadIds(next);
      setItem(readsKey(owner), JSON.stringify(next));
      if (!uid) return;
      window.clearTimeout(syncTimer.current);
      syncTimer.current = window.setTimeout(() => saveRemoteReads(uid, next).catch(() => {}), 800);
    },
    [owner, uid],
  );

  const markRead = useCallback((id) => {
    if (!readRef.current.includes(id)) persist([...readRef.current, id]);
  }, [persist]);

  const markAllRead = useCallback(() => persist([...new Set([...readRef.current, ...items.map((n) => n.id)])]), [persist, items]);

  const value = useMemo(
    () => ({ items, unread: items.filter((n) => !n.read).length, markRead, markAllRead }),
    [items, markRead, markAllRead],
  );
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error('useNotifications deve ser usado dentro de <NotificationsProvider>');
  return context;
}
