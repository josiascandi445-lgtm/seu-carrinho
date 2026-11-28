import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { initFirebase } from '../firebase';

// Documento único por utilizador: favorites/{uid} = { productIds: [...], updatedAt }
export async function fetchRemoteFavorites(uid) {
  const firebase = initFirebase();
  if (!firebase) return [];
  const snapshot = await getDoc(doc(firebase.db, 'favorites', uid));
  return snapshot.exists() ? (snapshot.data().productIds ?? []) : [];
}

export async function saveRemoteFavorites(uid, productIds) {
  const firebase = initFirebase();
  if (!firebase) return;
  await setDoc(doc(firebase.db, 'favorites', uid), { productIds, updatedAt: serverTimestamp() });
}
