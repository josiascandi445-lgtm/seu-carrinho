import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { initFirebase } from '../firebase';
import * as demo from '../data/demoCatalog';
import { assetUrl } from '../utils/assets';

// Catálogo: coleções categories e products (apenas publicados) e o documento settings/home.
// São 3 leituras por sessão; depois tudo é filtrado no dispositivo. Sem Firebase configurado usa o catálogo de demonstração.
const toMillis = (value) => (value?.toMillis ? value.toMillis() : value ? Date.parse(value) || 0 : 0);

function normalizeProduct(id, data) {
  return {
    ...data,
    id,
    price: Number(data.price) || 0,
    salePrice: data.salePrice ? Number(data.salePrice) : null,
    stock: Number(data.stock) || 0,
    images: (data.images ?? []).map(assetUrl),
    variants: { sizes: data.variants?.sizes ?? [], colors: data.variants?.colors ?? [] },
    rating: Number(data.rating) || 0,
    reviewCount: Number(data.reviewCount) || 0,
    popularity: Number(data.popularity) || 0,
    createdAtMs: toMillis(data.createdAt),
  };
}

const normalizeCategory = (id, data) => ({ ...data, id, image: assetUrl(data.image), order: data.order ?? 99 });
const normalizeBanner = (banner) => ({ ...banner, image: assetUrl(banner.image) });

export async function fetchCatalog() {
  const firebase = initFirebase();
  if (!firebase) {
    return {
      source: 'demo',
      categories: demo.categories.map((c) => normalizeCategory(c.id, c)),
      products: demo.products.map((p) => normalizeProduct(p.id, p)),
      banners: demo.homeSettings.banners.map(normalizeBanner),
    };
  }

  const { db } = firebase;
  const [categorySnap, productSnap, homeSnap] = await Promise.all([
    getDocs(collection(db, 'categories')),
    getDocs(query(collection(db, 'products'), where('published', '==', true))),
    getDoc(doc(db, 'settings', 'home')),
  ]);

  return {
    source: 'firestore',
    categories: categorySnap.docs.map((d) => normalizeCategory(d.id, d.data())).sort((a, b) => a.order - b.order),
    products: productSnap.docs.map((d) => normalizeProduct(d.id, d.data())),
    banners: homeSnap.exists() ? (homeSnap.data().banners ?? []).map(normalizeBanner) : [],
  };
}

export async function fetchReviews(productId) {
  const firebase = initFirebase();
  let list;
  if (!firebase) {
    list = demo.reviews.filter((r) => r.productId === productId);
  } else {
    const snap = await getDocs(query(collection(firebase.db, 'reviews'), where('productId', '==', productId)));
    list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return list.map((r) => ({ ...r, createdAtMs: toMillis(r.createdAt) })).sort((a, b) => b.createdAtMs - a.createdAtMs);
}
