// Normaliza texto para pesquisa: minúsculas e sem acentos ("Eletrónicos" → "eletronicos")
export function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

// "maria@exemplo.com" -> "ma***@exemplo.com" (para listas de gestão: o email completo só aparece no perfil do utilizador)
export function maskEmail(email) {
  const [name = '', domain = ''] = String(email ?? '').split('@');
  if (!domain) return '';
  return `${name.slice(0, 2)}***@${domain}`;
}
