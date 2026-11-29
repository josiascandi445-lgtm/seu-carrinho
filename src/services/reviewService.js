import { collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { requireFirebase, initFirebase } from '../firebase';
import * as demo from '../data/demoCatalog';

// Avaliações: reviews/{userId}_{productId}. O id determinístico garante UMA avaliação por utilizador e produto
// (a regra do Firestore exige este id). O utilizador pode editá-la ou removê-la, mas não criar outra.
const toMillis = (value) => (value?.toMillis ? value.toMillis() : value ? Date.parse(value) || 0 : 0);
const normalize = (id, data) => ({ id, ...data, createdAtMs: toMillis(data.createdAt) });

export const reviewId = (userId, productId) => `${userId}_${productId}`;

export function summarize(reviews) {
  if (!reviews.length) return { rating: 0, count: 0 };
  const sum = reviews.reduce((total, r) => total + r.rating, 0);
  return { rating: Math.round((sum / reviews.length) * 10) / 10, count: reviews.length };
}

export async function fetchReviews(productId) {
  const firebase = initFirebase();
  let list;
  if (!firebase) {
    list = demo.reviews.filter((r) => r.productId === productId).map((r) => normalize(r.id, r));
  } else {
    const snapshot = await getDocs(
      query(collection(firebase.db, 'reviews'), where('productId', '==', productId), where('status', '==', 'visible')),
    );
    list = snapshot.docs.map((d) => normalize(d.id, d.data()));
  }
  return list.sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export async function fetchMyReview(userId, productId) {
  const { db } = requireFirebase();
  const snapshot = await getDoc(doc(db, 'reviews', reviewId(userId, productId)));
  return snapshot.exists() ? normalize(snapshot.id, snapshot.data()) : null;
}

// existing: avaliação anterior do mesmo utilizador (então atualiza), ou null (cria)
export async function saveReview({ userId, userName, productId, rating, comment, photoDataUrl, existing }) {
  const { db } = requireFirebase();
  const ref = doc(db, 'reviews', reviewId(userId, productId));
  const common = { rating, comment: comment.trim(), photoDataUrl: photoDataUrl ?? '', updatedAt: serverTimestamp() };
  if (existing) {
    await updateDoc(ref, common);
  } else {
    await setDoc(ref, { productId, userId, userName, ...common, status: 'visible', demo: false, createdAt: serverTimestamp() });
  }
  const snapshot = await getDoc(ref);
  return normalize(snapshot.id, snapshot.data());
}

export async function deleteReview(userId, productId) {
  const { db } = requireFirebase();
  await deleteDoc(doc(db, 'reviews', reviewId(userId, productId)));
}
