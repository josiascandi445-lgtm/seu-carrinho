import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../../utils/cx';
import styles from './Select.module.css';

// Lista de escolha nativa (abre o seletor do telemóvel). options: [{ value, label }]
export function Select({ label, value, onChange, options, error, placeholder, disabled, className }) {
  const id = useId();
  return (
    <div className={cx(styles.field, className)}>
      {label && <label className={styles.label} htmlFor={id}>{label}</label>}
      <div className={cx(styles.control, error && styles.invalid)}>
        <select id={id} className={styles.select} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={18} strokeWidth={2} className={styles.chevron} aria-hidden="true" />
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </div>
  );
}
