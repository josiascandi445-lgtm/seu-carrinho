import {
  collection, deleteDoc, doc, getCountFromServer, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { requireFirebase } from '../../firebase';

// Operações do painel administrativo. A SEGURANÇA não está aqui: está nas regras do Firestore (isAdmin()).
// Se um utilizador sem permissão chamasse estas funções, o Firestore recusaria tudo.
const toMs = (value) => (value?.toMillis ? value.toMillis() : value ? Date.parse(value) || 0 : 0);
const norm = (snapshot) => {
  const data = snapshot.data();
  return { id: snapshot.id, ...data, createdAtMs: toMs(data.createdAt), updatedAtMs: toMs(data.updatedAt) };
};
const list = (snapshot) => snapshot.docs.map(norm);
const db = () => requireFirebase().db;

// ---------- Permissões ----------
export async function checkIsAdmin(uid) {
  const snapshot = await getDoc(doc(db(), 'admins', uid));
  return snapshot.exists();
}

export async function fetchAdminIds() {
  return (await getDocs(collection(db(), 'admins'))).docs.map((d) => d.id);
}

// ---------- Dashboard ----------
export async function fetchCounts() {
  const count = (name) => getCountFromServer(collection(db(), name)).then((r) => r.data().count);
  const [products, users, orders, reviews] = await Promise.all([count('products'), count('userDirectory'), count('orders'), count('reviews')]);
  return { products, users, orders, reviews };
}

export async function fetchTopViews(n = 5) {
  const snapshot = await getDocs(query(collection(db(), 'productViews'), orderBy('count', 'desc'), limit(n)));
  return snapshot.docs.map((d) => ({ productId: d.id, count: d.data().count }));
}

export async function fetchRecentOrders(n = 100) {
  return list(await getDocs(query(collection(db(), 'orders'), orderBy('createdAt', 'desc'), limit(n))));
}

export async function fetchRecentReviews(n = 100) {
  return list(await getDocs(query(collection(db(), 'reviews'), orderBy('createdAt', 'desc'), limit(n))));
}

// ---------- Produtos ----------
export async function fetchAllProducts() {
  return list(await getDocs(collection(db(), 'products'))).sort((a, b) => b.createdAtMs - a.createdAtMs);
}

// data: campos editáveis (name, description, categoryId, categoryName, price, salePrice, stock, images, variants, store, featured, published)
export async function saveProduct(id, data) {
  const database = db();
  if (id) {
    await updateDoc(doc(database, 'products', id), { ...data, updatedAt: serverTimestamp() });
    return id;
  }
  const ref = doc(collection(database, 'products'));
  await setDoc(ref, { ...data, rating: 0, reviewCount: 0, popularity: 0, demo: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return ref.id;
}

export const setProductPublished = (id, published) => updateDoc(doc(db(), 'products', id), { published, updatedAt: serverTimestamp() });
export const deleteProduct = (id) => deleteDoc(doc(db(), 'products', id));

// Recalcula média e quantidade a partir das avaliações visíveis (o cliente não tem permissão para o fazer)
export async function recountProductRating(productId) {
  const snapshot = await getDocs(query(collection(db(), 'reviews'), where('productId', '==', productId), where('status', '==', 'visible')));
  const ratings = snapshot.docs.map((d) => d.data().rating);
  const count = ratings.length;
  const rating = count ? Math.round((ratings.reduce((a, b) => a + b, 0) / count) * 10) / 10 : 0;
  await updateDoc(doc(db(), 'products', productId), { rating, reviewCount: count, updatedAt: serverTimestamp() });
  return { rating, count };
}

// ---------- Categorias ----------
export async function fetchCategories() {
  return list(await getDocs(collection(db(), 'categories'))).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export async function saveCategory(id, data) {
  const database = db();
  const payload = { name: data.name, color: data.color, image: data.image, order: data.order };
  if (id) {
    await updateDoc(doc(database, 'categories', id), payload);
    // O nome da categoria também está guardado em cada produto: mantém tudo coerente
    const products = await getDocs(query(collection(database, 'products'), where('categoryId', '==', id)));
    const stale = products.docs.filter((d) => d.data().categoryName !== data.name);
    for (let i = 0; i < stale.length; i += 400) {
      const batch = writeBatch(database);
      stale.slice(i, i + 400).forEach((d) => batch.update(d.ref, { categoryName: data.name, updatedAt: serverTimestamp() }));
      await batch.commit();
    }
    return id;
  }
  await setDoc(doc(database, 'categories', data.slug), payload);
  return data.slug;
}

export const deleteCategory = (id) => deleteDoc(doc(db(), 'categories', id));

// Troca a ordem de duas categorias
export async function swapCategoryOrder(a, b) {
  const database = db();
  const batch = writeBatch(database);
  batch.update(doc(database, 'categories', a.id), { order: b.order });
  batch.update(doc(database, 'categories', b.id), { order: a.order });
  await batch.commit();
}

// ---------- Pedidos ----------
export const updateOrderStatus = (id, status) => updateDoc(doc(db(), 'orders', id), { status, updatedAt: serverTimestamp() });

export async function fetchUserOrders(uid) {
  return list(await getDocs(query(collection(db(), 'orders'), where('userId', '==', uid)))).sort((a, b) => b.createdAtMs - a.createdAtMs);
}

// ---------- Avaliações ----------
export const setReviewStatus = (id, status) => updateDoc(doc(db(), 'reviews', id), { status, updatedAt: serverTimestamp() });
export const deleteReviewAsAdmin = (id) => deleteDoc(doc(db(), 'reviews', id));

export async function fetchUserReviews(uid) {
  return list(await getDocs(query(collection(db(), 'reviews'), where('userId', '==', uid)))).sort((a, b) => b.createdAtMs - a.createdAtMs);
}

// ---------- Utilizadores (diretório mínimo: sem telefone, morada nem foto) ----------
export async function fetchUsers(n = 200) {
  return list(await getDocs(query(collection(db(), 'userDirectory'), orderBy('createdAt', 'desc'), limit(n))));
}

export async function fetchUserStatuses() {
  const snapshot = await getDocs(collection(db(), 'userStatus'));
  return Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data()]));
}

export const setUserStatus = (uid, { disabled, note }) =>
  setDoc(doc(db(), 'userStatus', uid), { disabled, note: note.trim(), updatedAt: serverTimestamp() });

// ---------- Leituras individuais ----------
export async function fetchProductById(id) {
  const snapshot = await getDoc(doc(db(), 'products', id));
  return snapshot.exists() ? norm(snapshot) : null;
}

export async function fetchOrderById(id) {
  const snapshot = await getDoc(doc(db(), 'orders', id));
  return snapshot.exists() ? norm(snapshot) : null;
}

export async function fetchUserById(uid) {
  const snapshot = await getDoc(doc(db(), 'userDirectory', uid));
  return snapshot.exists() ? norm(snapshot) : null;
}

export async function fetchUserStatus(uid) {
  const snapshot = await getDoc(doc(db(), 'userStatus', uid));
  return snapshot.exists() ? snapshot.data() : null;
}
