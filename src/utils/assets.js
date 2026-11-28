// Resolve caminhos de imagens incluídos na app (ex.: "demo/products/p01-1.webp") e deixa URLs externas intactas.
export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return `${import.meta.env.BASE_URL ?? '/'}${path.replace(/^\//, '')}`;
}
