import { ShieldAlert } from 'lucide-react';
import { DEMO_NOTICE } from '../../config/app';
import { cx } from '../../utils/cx';
import styles from './DemoNotice.module.css';

// Aviso obrigatório: este aplicativo é uma demonstração, sem pagamentos reais.
export function DemoNotice({ className }) {
  return (
    <aside className={cx(styles.notice, className)} role="note">
      <ShieldAlert size={22} strokeWidth={1.8} className={styles.icon} aria-hidden="true" />
      <p>{DEMO_NOTICE}</p>
    </aside>
  );
}
