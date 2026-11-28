import { ArrowRight } from 'lucide-react';
import styles from './SectionHeader.module.css';

// Título de secção com ação opcional ("Ver tudo")
export function SectionHeader({ title, actionLabel = 'Ver tudo', onAction }) {
  return (
    <div className={styles.row}>
      <h2 className={styles.title}>{title}</h2>
      {onAction && (
        <button type="button" className={styles.action} onClick={onAction}>
          {actionLabel}
          <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
