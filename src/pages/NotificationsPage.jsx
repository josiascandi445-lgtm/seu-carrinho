import { Info, Package, Sparkles, Tag } from 'lucide-react';
import { AppHeader, EmptyState } from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useNotifications } from '../contexts/NotificationsContext';
import { useProductActions } from '../hooks/useProductActions';
import { haptics } from '../services/haptics';
import { cx } from '../utils/cx';
import { timeAgo } from '../utils/time';
import styles from './NotificationsPage.module.css';

const ICONS = { promo: Tag, news: Sparkles, update: Info, order: Package };

export default function NotificationsPage() {
  const navigation = useNavigation();
  const { items, unread, markRead, markAllRead } = useNotifications();
  const actions = useProductActions();

  const open = (item) => {
    markRead(item.id);
    if (item.type === 'order' && item.orderId) navigation.push('orderDetail', { id: item.orderId });
    else if (item.type === 'promo') {
      navigation.popToRoot();
      actions.openExplore({ onlyPromo: true });
    }
  };

  const trailing =
    unread > 0 ? (
      <button type="button" className={styles.markAll} onClick={() => { haptics.tap(); markAllRead(); }}>
        Marcar lidas
      </button>
    ) : undefined;

  return (
    <Screen header={<AppHeader back title="Notificações" subtitle={unread > 0 ? `${unread} por ler` : undefined} trailing={trailing} />}>
      {items.length === 0 ? (
        <EmptyState kind="notifications" title="Sem notificações" description="Promoções, novidades e o estado dos teus pedidos aparecem aqui." />
      ) : (
        <ul className={styles.list}>
          {items.map((item) => {
            const Icon = ICONS[item.type] ?? Info;
            return (
              <li key={item.id}>
                <button type="button" className={cx(styles.row, !item.read && styles.unread)} onClick={() => open(item)}>
                  <span className={styles.icon}>
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className={styles.text}>
                    <span className={styles.title}>{item.title}</span>
                    <span className={styles.body}>{item.body}</span>
                    <span className={styles.time}>{timeAgo(item.createdAtMs)}</span>
                  </span>
                  {!item.read && <span className={styles.dot} aria-label="Por ler" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Screen>
  );
}
