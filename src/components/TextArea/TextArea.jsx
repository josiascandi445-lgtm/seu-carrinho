import { forwardRef, useId } from 'react';
import { cx } from '../../utils/cx';
import styles from './TextArea.module.css';

// Campo de texto de várias linhas, com rótulo, contador e erro
export const TextArea = forwardRef(function TextArea({ label, error, hint, maxLength, value = '', className, ...rest }, ref) {
  const id = useId();
  return (
    <div className={cx(styles.field, className)}>
      {label && <label className={styles.label} htmlFor={id}>{label}</label>}
      <textarea
        ref={ref}
        id={id}
        className={cx(styles.area, error && styles.invalid)}
        value={value}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        rows={4}
        {...rest}
      />
      <div className={styles.foot}>
        {error ? <p role="alert" className={styles.error}>{error}</p> : <p className={styles.hint}>{hint}</p>}
        {maxLength && <span className={styles.count}>{value.length}/{maxLength}</span>}
      </div>
    </div>
  );
});
