import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc } from 'firebase/firestore';
import { initFirebase } from '../firebase';
import * as demo from '../data/demoCatalog';

const toMillis = (value) => (value?.toMillis ? value.toMillis() : value ? Date.parse(value) || 0 : 0);

// Notificações gerais (promoções, novidades, avisos): coleção "notifications" (leitura pública).
export async function fetchBroadcastNotifications() {
  const firebase = initFirebase();
  let list;
  if (!firebase) {
    list = demo.notifications;
  } else {
    const snapshot = await getDocs(collection(firebase.db, 'notifications'));
    list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return list.map((n) => ({ ...n, createdAtMs: toMillis(n.createdAt) }));
}

// Estado de leitura: um documento por utilizador, notificationReads/{uid} = { readIds: [...] }
export async function fetchRemoteReads(uid) {
  const firebase = initFirebase();
  if (!firebase) return [];
  const snapshot = await getDoc(doc(firebase.db, 'notificationReads', uid));
  return snapshot.exists() ? (snapshot.data().readIds ?? []) : [];
}

export async function saveRemoteReads(uid, readIds) {
  const firebase = initFirebase();
  if (!firebase) return;
  await setDoc(doc(firebase.db, 'notificationReads', uid), { readIds: readIds.slice(-300), updatedAt: serverTimestamp() });
}
