// Normaliza texto para pesquisa: minúsculas e sem acentos ("Eletrónicos" → "eletronicos")
export function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}
