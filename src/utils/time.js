// "agora", "há 5 min", "há 3 h", "há 2 dias" ou a data, para datas mais antigas
export function timeAgo(ms, now = Date.now()) {
  if (!ms) return '';
  const diff = Math.max(0, now - ms);
  const minute = 60 * 1000;
  if (diff < minute) return 'agora';
  if (diff < 60 * minute) return `há ${Math.floor(diff / minute)} min`;
  if (diff < 24 * 60 * minute) return `há ${Math.floor(diff / (60 * minute))} h`;
  if (diff < 7 * 24 * 60 * minute) {
    const days = Math.floor(diff / (24 * 60 * minute));
    return `há ${days} ${days === 1 ? 'dia' : 'dias'}`;
  }
  return new Date(ms).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const formatDateTime = (ms) =>
  ms ? new Date(ms).toLocaleString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
