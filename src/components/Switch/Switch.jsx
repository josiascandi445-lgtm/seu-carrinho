import { cx } from '../../utils/cx';
import { haptics } from '../../services/haptics';
import styles from './Switch.module.css';

export function Switch({ checked, onChange, label, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={cx(styles.row, className)}
      onClick={() => {
        haptics.tap();
        onChange(!checked);
      }}
    >
      <span className={styles.label}>{label}</span>
      <span className={cx(styles.track, checked && styles.on)}>
        <span className={styles.thumb} />
      </span>
    </button>
  );
}
