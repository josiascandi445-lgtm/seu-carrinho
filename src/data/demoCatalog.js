// Catálogo de DEMONSTRAÇÃO (dados fictícios). É usado:
//  1. pelo script de seed (scripts/seed/seed.mjs), que o grava no Firestore sem duplicar (ids fixos);
//  2. pela app como alternativa quando o Firebase ainda não está configurado.
// Imagens: ilustrações em public/demo (geradas por scripts/assets/generate-demo-images.mjs).
// Todos os documentos têm demo: true para poderem ser removidos quando a loja passar a usar dados reais.

export const stores = {
  oficial: { id: 'oficial', name: 'Bug Store Oficial', verified: true, location: 'Luanda, Angola' },
  casa: { id: 'casa', name: 'Casa & Estilo', verified: true, location: 'Luanda, Angola' },
};

export const categories = [
  { id: 'eletronicos', name: 'Eletrónicos', color: '#7b97f2', image: 'demo/cutouts/p01.webp', order: 1 },
  { id: 'moda-masculina', name: 'Moda masculina', color: '#f2c14e', image: 'demo/cutouts/p04.webp', order: 2 },
  { id: 'moda-feminina', name: 'Moda feminina', color: '#ee9ca7', image: 'demo/cutouts/p07.webp', order: 3 },
  { id: 'calcados', name: 'Calçados', color: '#8fd3b6', image: 'demo/cutouts/p10.webp', order: 4 },
  { id: 'acessorios', name: 'Acessórios', color: '#e9a07a', image: 'demo/cutouts/p13.webp', order: 5 },
  { id: 'casa', name: 'Casa e decoração', color: '#c3d86a', image: 'demo/cutouts/p16.webp', order: 6 },
].map((c) => ({ ...c, demo: true }));

const ROUPA = ['S', 'M', 'L', 'XL'];
const CALCADO = ['39', '40', '41', '42', '43'];

// [nº, nome, categoria, preço (Kz), preço promocional, stock, tamanhos, cores, popularidade, destaque, loja, data, descrição]
const RAW = [
  [1, 'Auscultadores sem fios', 'eletronicos', 38500, 32900, 24, null, [['Preto', '#2b2f33'], ['Areia', '#e8e4da']], 96, true, 'oficial', '2026-10-20', 'Som nítido com cancelamento de ruído e até 30 horas de bateria. Almofadas macias para uso prolongado.'],
  [2, 'Relógio inteligente', 'eletronicos', 45900, null, 12, null, [['Preto', '#1a1d1f'], ['Prata', '#c9ccd1']], 88, true, 'oficial', '2026-11-18', 'Monitoriza passos, sono e notificações. Resistente à água e com ecrã brilhante.'],
  [3, 'Coluna Bluetooth portátil', 'eletronicos', 22900, 19500, 3, null, [['Azul', '#3b5a9d'], ['Vermelho', '#d1453b']], 74, false, 'oficial', '2026-09-30', 'Graves potentes num formato compacto, com alça para levar para todo o lado.'],
  [4, 'Casaco de ganga clássico', 'moda-masculina', 32000, null, 15, ROUPA, [['Ganga', '#4f6fb5'], ['Preto', '#2b2f33']], 81, true, 'oficial', '2026-11-05', 'Corte reto e tecido resistente. Combina com tudo e melhora com o uso.'],
  [5, 'T-shirt básica de algodão', 'moda-masculina', 6500, 5200, 60, ROUPA, [['Branco', '#f1f0ea'], ['Preto', '#24282b']], 93, false, 'oficial', '2026-08-12', 'Algodão macio e respirável, ideal para o dia a dia.'],
  [6, 'Calças chino', 'moda-masculina', 14900, null, 30, ROUPA, [['Bege', '#c9b48a'], ['Azul-marinho', '#2f3f66']], 62, false, 'oficial', '2026-10-02', 'Calças de corte moderno, confortáveis para o trabalho ou para sair.'],
  [7, 'Vestido floral de verão', 'moda-feminina', 19800, 15800, 18, ROUPA, [['Verde', '#3f8f6b'], ['Rosa', '#d98c95']], 90, true, 'casa', '2026-11-12', 'Tecido leve e fluido com estampado delicado. Perfeito para dias quentes.'],
  [8, 'Saia plissada', 'moda-feminina', 12500, null, 22, ROUPA, [['Preto', '#2b2f33'], ['Lima', '#a3cf3b']], 58, false, 'casa', '2026-09-18', 'Plissado elegante que acompanha o movimento. Cintura confortável.'],
  [9, 'Camisola de malha', 'moda-feminina', 17500, null, 0, ROUPA, [['Creme', '#eadfc8'], ['Terracota', '#c8643c']], 49, false, 'casa', '2026-08-28', 'Malha suave e quentinha para os dias mais frescos. Temporariamente esgotada.'],
  [10, 'Sapatilha casual cinzenta', 'calcados', 28900, 23900, 20, CALCADO, [['Cinzento', '#8a8f87'], ['Branco', '#e8e8e2']], 99, true, 'oficial', '2026-11-20', 'Leve, flexível e fácil de combinar. Palmilha acolchoada para o dia inteiro.'],
  [11, 'Bota de couro', 'calcados', 42000, null, 9, CALCADO, [['Castanho', '#7a4b2a'], ['Preto', '#2b2f33']], 55, false, 'oficial', '2026-10-25', 'Couro resistente com sola antiderrapante. Robusta e elegante.'],
  [12, 'Sandália de verão', 'calcados', 9800, 7900, 35, CALCADO, [['Camel', '#c9a06a'], ['Coral', '#e07a5f']], 70, false, 'casa', '2026-09-05', 'Tiras macias e sola flexível para andar o dia todo.'],
  [13, 'Mala de ombro', 'acessorios', 24500, null, 14, null, [['Terracota', '#b5523b'], ['Preto', '#2b2f33']], 84, true, 'casa', '2026-11-08', 'Espaço para o essencial, fecho seguro e alça ajustável.'],
  [14, 'Óculos de sol', 'acessorios', 8900, 6900, 40, null, [['Dourado', '#c9a06a'], ['Azul', '#3b5a9d']], 77, false, 'oficial', '2026-10-10', 'Lentes com proteção UV400 e armação leve.'],
  [15, 'Mochila urbana', 'acessorios', 18900, null, 17, null, [['Verde', '#2f6f6a'], ['Vermelho', '#d1453b']], 66, false, 'oficial', '2026-11-15', 'Compartimento para portátil, bolsos organizadores e costas almofadadas.'],
  [16, 'Candeeiro de mesa', 'casa', 13900, 11900, 11, null, [['Creme', '#f1e6c8'], ['Lima', '#a3cf3b']], 61, false, 'casa', '2026-10-28', 'Luz quente e difusa que cria um ambiente acolhedor.'],
  [17, 'Vaso decorativo', 'casa', 7200, null, 26, null, [['Terracota', '#d98c5f'], ['Azul', '#6f8fb0']], 45, false, 'casa', '2026-09-22', 'Cerâmica com acabamento artesanal. Ótimo para flores secas ou folhagem.'],
  [18, 'Almofada decorativa', 'casa', 4900, null, 48, null, [['Mostarda', '#d9b13f'], ['Azul', '#4f6fb5']], 52, false, 'casa', '2026-11-22', 'Enchimento macio e capa removível. Dá cor a qualquer sala.'],
];

// Avaliações fictícias (determinísticas) — claramente marcadas como demonstração
const NAMES = ['Ana M.', 'Paulo S.', 'Nelson F.', 'Joana C.', 'Mário D.', 'Inês P.', 'Carlos B.', 'Luísa T.', 'Edson R.', 'Marta V.'];
const COMMENTS = {
  5: ['Excelente qualidade, superou as minhas expectativas.', 'Muito bom! Igual às fotos e chegou rápido.', 'Adorei, recomendo a toda a gente.', 'Acabamento muito cuidado. Compra certa.'],
  4: ['Bom produto pelo preço, ficou como esperado.', 'Gostei bastante. Voltarei a comprar.', 'Muito bom, só a embalagem podia ser melhor.'],
  3: ['Razoável. Cumpre, mas esperava um pouco mais.', 'É ok, nada de extraordinário.'],
};
const ratingFor = (r) => (r < 0.55 ? 5 : r < 0.88 ? 4 : 3);

function makeReviews(n) {
  let seed = n * 9301 + 49297;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const count = 3 + Math.floor(rand() * 4); // 3–6
  return Array.from({ length: count }, (_, k) => {
    const rating = ratingFor(rand());
    const pool = COMMENTS[rating];
    const day = String(1 + Math.floor(rand() * 27)).padStart(2, '0');
    return {
      id: `r-p${String(n).padStart(2, '0')}-${k + 1}`,
      productId: `p${String(n).padStart(2, '0')}`,
      userName: NAMES[Math.floor(rand() * NAMES.length)],
      rating,
      comment: pool[Math.floor(rand() * pool.length)],
      createdAt: `2026-11-${day}T10:00:00.000Z`,
      status: 'visible',
      demo: true,
    };
  });
}

export const reviews = RAW.flatMap((row) => makeReviews(row[0]));

export const products = RAW.map(([n, name, categoryId, price, salePrice, stock, sizes, colors, popularity, featured, storeId, date, description]) => {
  const id = `p${String(n).padStart(2, '0')}`;
  const own = reviews.filter((r) => r.productId === id);
  const rating = Math.round((own.reduce((sum, r) => sum + r.rating, 0) / own.length) * 10) / 10;
  const category = categories.find((c) => c.id === categoryId);
  const store = stores[storeId];
  return {
    id,
    name,
    description,
    categoryId,
    categoryName: category.name,
    price,
    salePrice: salePrice ?? null,
    stock,
    images: [1, 2, 3].map((k) => `demo/products/${id}-${k}.webp`),
    variants: {
      sizes: sizes ?? [],
      colors: colors.map(([colorName, hex]) => ({ name: colorName, hex })),
    },
    rating,
    reviewCount: own.length,
    popularity,
    featured,
    published: true,
    store: { id: store.id, name: store.name, verified: store.verified, location: store.location },
    createdAt: `${date}T09:00:00.000Z`,
    demo: true,
  };
});

export const homeSettings = {
  banners: [
    { id: 'b1', variant: 'lime', badge: 'Oferta limitada', title: 'Primeira compra? Aproveita uma oferta especial', cta: 'Ver promoções', action: { type: 'promo' }, image: 'demo/cutouts/p10.webp' },
    { id: 'b2', variant: 'ink', badge: 'Novidades', title: 'Chegou o que há de mais recente', cta: 'Ver novidades', action: { type: 'new' }, image: 'demo/cutouts/p02.webp' },
    { id: 'b3', variant: 'soft', badge: 'Moda feminina', title: 'Looks leves para qualquer dia', cta: 'Explorar', action: { type: 'category', categoryId: 'moda-feminina' }, image: 'demo/cutouts/p07.webp' },
  ],
  demo: true,
};

// Notificações gerais (promoções, novidades e avisos). As atualizações de pedidos são geradas a partir dos pedidos do utilizador.
export const notifications = [
  { id: 'n1', type: 'promo', title: 'Promoções de fim de ano', body: 'Descontos em produtos selecionados. Aproveita enquanto há stock.', createdAt: '2026-11-26T09:00:00.000Z' },
  { id: 'n2', type: 'news', title: 'Novidades da semana', body: 'Chegaram novidades de moda feminina e de casa. Vê o que há de novo.', createdAt: '2026-11-24T09:00:00.000Z' },
  { id: 'n3', type: 'update', title: 'Isto é uma demonstração', body: 'Os pedidos são simulações: não há pagamentos nem entregas reais.', createdAt: '2026-11-22T09:00:00.000Z' },
  { id: 'n4', type: 'promo', title: 'Primeira compra', body: 'Experimenta o checkout demonstrativo e acompanha o estado do teu pedido.', createdAt: '2026-11-20T09:00:00.000Z' },
  { id: 'n5', type: 'news', title: 'Coluna Bluetooth quase esgotada', body: 'Restam poucas unidades da coluna portátil. Garante a tua.', createdAt: '2026-11-18T09:00:00.000Z' },
].map((n) => ({ ...n, demo: true }));
