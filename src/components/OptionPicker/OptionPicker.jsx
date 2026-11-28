import { Check } from 'lucide-react';
import { cx } from '../../utils/cx';
import { haptics } from '../../services/haptics';
import styles from './OptionPicker.module.css';

// Escolha de tamanho: quadrados, o selecionado em verde-lima (como na referência).
export function SizePicker({ options, value, onChange, invalid = false }) {
  return (
    <div className={cx(styles.sizes, invalid && styles.invalid)} role="radiogroup" aria-label="Tamanho">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          className={cx(styles.size, value === option && styles.selected)}
          onClick={() => {
            haptics.tap();
            onChange(option);
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

// Escolha de cor por amostras circulares. value = índice.
export function ColorPicker({ options, value, onChange }) {
  return (
    <div className={styles.colors} role="radiogroup" aria-label="Cor">
      {options.map((option, index) => (
        <button
          key={option.name}
          type="button"
          role="radio"
          aria-checked={value === index}
          aria-label={option.name}
          className={cx(styles.swatch, value === index && styles.swatchSelected)}
          onClick={() => {
            haptics.tap();
            onChange(index);
          }}
        >
          <span className={styles.dot} style={{ background: option.hex }}>
            {value === index && <Check size={16} strokeWidth={3} color="#fff" style={{ mixBlendMode: 'difference' }} />}
          </span>
        </button>
      ))}
    </div>
  );
}
