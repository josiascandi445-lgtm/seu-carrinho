import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { initFirebase, requireFirebase } from '../firebase';
import { getItem, setItem } from './storage';

// Pedidos DEMONSTRATIVOS: orders/{id}. Não existe pagamento; o estado é apenas informativo.
export const ORDER_STATUSES = {
  recebido: 'Recebido (simulação)',
  em_preparacao: 'Em preparação',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

const toMillis = (value) => (value?.toMillis ? value.toMillis() : value ? Date.parse(value) || 0 : 0);
const fromDoc = (snapshot) => ({ id: snapshot.id, ...snapshot.data(), createdAtMs: toMillis(snapshot.data().createdAt) });

// Número legível do pedido: SC-AAMMDD-XXXX
export function makeOrderNumber(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${String(date.getFullYear()).slice(2)}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `SC-${stamp}-${suffix}`;
}

const LOCAL_KEY = 'sc:orders:local';
export const LOCAL_OWNER = 'local';

async function readLocalOrders() {
  try {
    const parsed = JSON.parse((await getItem(LOCAL_KEY)) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function createOrder(userId, { items, subtotal, discount, delivery, total, address }) {
  // Sem Firebase configurado (modo de demonstração local) o pedido fica guardado só neste dispositivo.
  if (!initFirebase()) {
    const order = { id: `local-${Date.now()}`, userId: LOCAL_OWNER, number: makeOrderNumber(), items, subtotal, discount, delivery, total, address, status: 'recebido', demo: true, createdAtMs: Date.now() };
    await setItem(LOCAL_KEY, JSON.stringify([order, ...(await readLocalOrders())]));
    return order;
  }
  const { db } = requireFirebase();
  const ref = doc(collection(db, 'orders'));
  const number = makeOrderNumber();
  await setDoc(ref, {
    userId,
    number,
    items,
    subtotal,
    discount,
    delivery,
    total,
    address,
    status: 'recebido',
    demo: true,
    createdAt: serverTimestamp(),
  });
  const snapshot = await getDoc(ref);
  return fromDoc(snapshot);
}

export async function fetchOrders(userId) {
  if (userId === LOCAL_OWNER) return readLocalOrders();
  const { db } = requireFirebase();
  const snapshot = await getDocs(query(collection(db, 'orders'), where('userId', '==', userId)));
  return snapshot.docs.map(fromDoc).sort((a, b) => b.createdAtMs - a.createdAtMs);
}
