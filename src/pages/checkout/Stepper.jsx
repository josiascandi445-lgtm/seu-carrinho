import { Check } from 'lucide-react';
import { cx } from '../../utils/cx';
import styles from './Stepper.module.css';

// Indicador de passos do checkout
export function Stepper({ steps, current }) {
  return (
    <ol className={styles.stepper} aria-label="Passos da compra">
      {steps.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className={cx(styles.step, done && styles.done, active && styles.active)} aria-current={active ? 'step' : undefined}>
            <span className={styles.dot}>{done ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : index + 1}</span>
            <span className={styles.label}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
