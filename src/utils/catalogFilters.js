import { normalizeText } from './text';

export const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevância' },
  { id: 'newest', label: 'Mais recentes' },
  { id: 'popular', label: 'Mais populares' },
  { id: 'price-asc', label: 'Preço: do mais baixo' },
  { id: 'price-desc', label: 'Preço: do mais alto' },
];

export const effectivePrice = (product) => (product.salePrice && product.salePrice < product.price ? product.salePrice : product.price);
export const isOnSale = (product) => Boolean(product.salePrice && product.salePrice < product.price);

function relevanceScore(product, terms) {
  const name = normalizeText(product.name);
  const extra = normalizeText(`${product.categoryName} ${product.description}`);
  let score = 0;
  for (const term of terms) {
    if (name.startsWith(term)) score += 4;
    else if (name.includes(term)) score += 3;
    else if (extra.includes(term)) score += 1;
    else return -1; // todos os termos têm de aparecer
  }
  return score;
}

// Aplica pesquisa, categoria, promoção, intervalo de preço e ordenação. Tudo no cliente: o catálogo é carregado uma só vez.
export function filterProducts(products, { query = '', categoryId = null, onlyPromo = false, minPrice = null, maxPrice = null, sort = 'relevance' } = {}) {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  let list = products.map((product) => ({ product, score: terms.length ? relevanceScore(product, terms) : 0 })).filter((entry) => entry.score >= 0);

  if (categoryId) list = list.filter(({ product }) => product.categoryId === categoryId);
  if (onlyPromo) list = list.filter(({ product }) => isOnSale(product));
  if (minPrice != null) list = list.filter(({ product }) => effectivePrice(product) >= minPrice);
  if (maxPrice != null) list = list.filter(({ product }) => effectivePrice(product) <= maxPrice);

  const by = {
    relevance: (a, b) => b.score - a.score || b.product.popularity - a.product.popularity,
    newest: (a, b) => b.product.createdAtMs - a.product.createdAtMs,
    popular: (a, b) => b.product.popularity - a.product.popularity,
    'price-asc': (a, b) => effectivePrice(a.product) - effectivePrice(b.product),
    'price-desc': (a, b) => effectivePrice(b.product) - effectivePrice(a.product),
  };
  return list.sort(by[sort] ?? by.relevance).map(({ product }) => product);
}
