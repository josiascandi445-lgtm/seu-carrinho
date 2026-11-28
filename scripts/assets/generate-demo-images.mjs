// Gera as imagens de demonstração (ilustrações) em public/demo.
// Uso: node scripts/assets/generate-demo-images.mjs   (requer o pacote "sharp", já instalado com @capacitor/assets)
import sharp from 'sharp';
import fs from 'node:fs';
import { shapes } from './shapes.mjs';

const pal = (a, b, c, d = '#14181a') => ({ a, b, c, d });
const TINTS = ['#eef0ea', '#e6edf7', '#f6ebe3', '#f1e7f0', '#e7f2eb', '#f7f0dc'];

// id → forma, duas cores (galeria) e fundos
const ART = {
  p01: ['headphones', pal('#2b2f33', '#464c52', '#a3cf3b'), pal('#e8e4da', '#cfc9ba', '#f2a900', '#8a8577')],
  p02: ['smartwatch', pal('#a3cf3b', '#3a4046', '#a3cf3b', '#1a1d1f'), pal('#4f6fb5', '#8a93a6', '#4f6fb5', '#c9ccd1')],
  p03: ['speaker', pal('#3b5a9d', '#2c4580', '#ffffff', '#1b2644'), pal('#d1453b', '#a8352d', '#ffffff', '#4a1511')],
  p04: ['jacket', pal('#4f6fb5', '#3b5594', '#e8c27a'), pal('#2b2f33', '#1c1f22', '#a3cf3b')],
  p05: ['tshirt', pal('#f1f0ea', '#d4d2c7', '#a3cf3b'), pal('#24282b', '#14171a', '#a3cf3b')],
  p06: ['pants', pal('#c9b48a', '#a99568', '#8d7a52'), pal('#2f3f66', '#222f4e', '#a3cf3b')],
  p07: ['dress', pal('#3f8f6b', '#2e6f52', '#f6e7a5'), pal('#d98c95', '#b8707a', '#ffffff')],
  p08: ['skirt', pal('#2b2f33', '#1c1f22', '#a3cf3b'), pal('#a3cf3b', '#86b02b', '#14181a')],
  p09: ['knit', pal('#eadfc8', '#cdbf9e', '#a3cf3b'), pal('#c8643c', '#a14e2d', '#eadfc8')],
  p10: ['sneaker', pal('#8a8f87', '#6c7168', '#a3cf3b'), pal('#e8e8e2', '#c9c9c0', '#4f6fb5')],
  p11: ['boot', pal('#7a4b2a', '#5c3720', '#d9b27c', '#2a1d12'), pal('#2b2f33', '#1c1f22', '#8a8f87', '#101214')],
  p12: ['sandal', pal('#c9a06a', '#a98550', '#ffffff', '#3a2a1c'), pal('#e07a5f', '#b85f48', '#ffffff', '#2a2a2a')],
  p13: ['handbag', pal('#b5523b', '#8f3f2d', '#e8c27a', '#3a1f17'), pal('#2b2f33', '#1c1f22', '#a3cf3b', '#101214')],
  p14: ['sunglasses', pal('#c9a06a', '#a98550', '#ffffff', '#1c1f22'), pal('#e8e4da', '#cfc9ba', '#ffffff', '#3b5a9d')],
  p15: ['backpack', pal('#2f6f6a', '#245652', '#e8c27a'), pal('#d1453b', '#a8352d', '#f6e7a5')],
  p16: ['lamp', pal('#f1e6c8', '#d9c995', '#f6d06a', '#3a3a3a'), pal('#a3cf3b', '#86b02b', '#f6f1c8', '#2b2f33')],
  p17: ['vase', pal('#d98c5f', '#b56f45', '#f1e6c8'), pal('#6f8fb0', '#53728f', '#f1f0ea')],
  p18: ['cushion', pal('#d9b13f', '#b8942c', '#14181a'), pal('#4f6fb5', '#3b5594', '#f1f0ea')],
};

const svg = (inner, bg, { shadow = true, transform = '' } = {}) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <defs><filter id="b" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="6"/></filter></defs>
  ${bg ? `<rect width="400" height="400" fill="${bg}"/>` : ''}
  ${shadow ? `<ellipse cx="200" cy="346" rx="112" ry="11" fill="#000" opacity="0.13" filter="url(#b)"/>` : ''}
  <g ${transform ? `transform="${transform}"` : ''}>${inner}</g>
</svg>`;

const render = (markup, file, size, alpha = false) =>
  sharp(Buffer.from(markup), { density: 160 }).resize(size, size).webp({ quality: 82, alphaQuality: 90 }).toFile(file);

let i = 0;
for (const [id, [shape, p1, p2]] of Object.entries(ART)) {
  const t = (k) => TINTS[(i + k) % TINTS.length];
  const draw = shapes[shape];
  await render(svg(draw(p1), t(0)), `public/demo/products/${id}-1.webp`, 640);
  await render(svg(draw(p2), t(2)), `public/demo/products/${id}-2.webp`, 640);
  await render(svg(draw(p1), t(4), { shadow: false, transform: 'translate(-130 -140) scale(1.65)' }), `public/demo/products/${id}-3.webp`, 640);
  await render(svg(draw(p1), null), `public/demo/cutouts/${id}.webp`, 520);
  i += 1;
}
console.log(`Geradas ${i * 4} imagens em public/demo`);
