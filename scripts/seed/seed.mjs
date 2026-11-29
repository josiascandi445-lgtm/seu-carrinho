// Grava (ou remove) o catálogo de demonstração no Firestore usando o Firebase Admin SDK.
// Idempotente: os documentos têm ids fixos (p01, c-..., r-p01-1, settings/home), por isso correr várias vezes
// não duplica nada. Uso:
//   node scripts/seed/seed.mjs seed          -> grava/atualiza os dados de demonstração
//   node scripts/seed/seed.mjs remove-demo   -> apaga todos os documentos com demo: true
//   node scripts/seed/seed.mjs seed --dry-run -> mostra o que seria feito, sem ligar ao Firebase
// Credenciais: variável GOOGLE_APPLICATION_CREDENTIALS (caminho de um JSON de conta de serviço). Nunca no repositório.
import * as demo from '../../src/data/demoCatalog.js';

const action = process.argv[2] ?? 'seed';
const dryRun = process.argv.includes('--dry-run');

const toDoc = (item, timestamp) => {
  const { id, ...data } = item;
  if (data.createdAt) data.createdAt = timestamp(data.createdAt);
  return [id, data];
};

const plan = {
  categories: demo.categories,
  products: demo.products,
  reviews: demo.reviews,
  notifications: demo.notifications,
};

if (!['seed', 'remove-demo'].includes(action)) {
  console.error(`Ação desconhecida: ${action}. Usa "seed" ou "remove-demo".`);
  process.exit(1);
}

if (dryRun) {
  console.log(`[dry-run] ação: ${action}`);
  for (const [name, list] of Object.entries(plan)) console.log(`  ${name}: ${list.length} documentos`);
  console.log('  settings/home: 1 documento');
  process.exit(0);
}

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Falta GOOGLE_APPLICATION_CREDENTIALS (caminho do JSON da conta de serviço).');
  process.exit(1);
}

const { initializeApp, applicationDefault } = await import('firebase-admin/app');
const { getFirestore, Timestamp } = await import('firebase-admin/firestore');

initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const timestamp = (iso) => Timestamp.fromDate(new Date(iso));

async function commitInChunks(operations) {
  for (let i = 0; i < operations.length; i += 400) {
    const batch = db.batch();
    operations.slice(i, i + 400).forEach((op) => op(batch));
    await batch.commit();
  }
}

if (action === 'seed') {
  const operations = [];
  for (const [name, list] of Object.entries(plan)) {
    for (const item of list) {
      const [id, data] = toDoc(item, timestamp);
      operations.push((batch) => batch.set(db.collection(name).doc(id), data));
    }
  }
  operations.push((batch) => batch.set(db.collection('settings').doc('home'), demo.homeSettings));
  await commitInChunks(operations);
  console.log(`Gravados: ${plan.categories.length} categorias, ${plan.products.length} produtos, ${plan.reviews.length} avaliações e settings/home.`);
} else {
  let removed = 0;
  for (const name of [...Object.keys(plan), 'settings']) {
    const snapshot = await db.collection(name).where('demo', '==', true).get();
    await commitInChunks(snapshot.docs.map((doc) => (batch) => batch.delete(doc.ref)));
    removed += snapshot.size;
    console.log(`${name}: ${snapshot.size} removidos`);
  }
  console.log(`Total removido: ${removed} documentos de demonstração.`);
}
