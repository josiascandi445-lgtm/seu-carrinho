import { doc, increment, serverTimestamp, setDoc } from 'firebase/firestore';
import { initFirebase } from '../firebase';

// Conta visualizações de produtos para o painel admin (1 por produto e por sessão, só com sessão iniciada).
// As regras só permitem somar +1 ao contador do produto.
const counted = new Set();

export function recordProductView(productId, signedIn) {
  const firebase = initFirebase();
  if (!firebase || !signedIn || counted.has(productId)) return;
  counted.add(productId);
  setDoc(doc(firebase.db, 'productViews', productId), { count: increment(1), updatedAt: serverTimestamp() }, { merge: true }).catch(() => {
    counted.delete(productId);
  });
}
