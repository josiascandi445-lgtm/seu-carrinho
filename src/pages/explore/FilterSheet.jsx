import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Button, FormField, Modal, Switch } from '../../components';
import { SORT_OPTIONS } from '../../utils/catalogFilters';
import { cx } from '../../utils/cx';
import styles from './FilterSheet.module.css';

const digitsToNumber = (value) => {
  const digits = String(value).replace(/\D/g, '');
  return digits ? Number(digits) : null;
};

// Folha de filtros: ordenação, intervalo de preço (Kz) e "apenas em promoção". Só aplica ao tocar em "Aplicar".
export function FilterSheet({ open, onClose, filters, onApply }) {
  const [draft, setDraft] = useState(filters);
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraft(filters);
    setMin(filters.minPrice != null ? String(filters.minPrice) : '');
    setMax(filters.maxPrice != null ? String(filters.maxPrice) : '');
  }, [open, filters]);

  const minValue = digitsToNumber(min);
  const maxValue = digitsToNumber(max);
  const rangeError = minValue != null && maxValue != null && minValue > maxValue ? 'O mínimo tem de ser menor que o máximo.' : '';

  const apply = () => {
    if (rangeError) return;
    onApply({ ...draft, minPrice: minValue, maxPrice: maxValue });
    onClose();
  };

  const clear = () => {
    setDraft({ ...draft, sort: 'relevance', onlyPromo: false });
    setMin('');
    setMax('');
  };

  return (
    <Modal open={open} onClose={onClose} title="Filtros">
      <div className={styles.body}>
        <section>
          <h3 className={styles.label}>Ordenar por</h3>
          <div className={styles.sorts} role="radiogroup" aria-label="Ordenar por">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={draft.sort === option.id}
                className={cx(styles.sort, draft.sort === option.id && styles.sortOn)}
                onClick={() => setDraft({ ...draft, sort: option.id })}
              >
                <span>{option.label}</span>
                {draft.sort === option.id && <Check size={18} strokeWidth={2.4} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className={styles.label}>Preço (Kz)</h3>
          <div className={styles.range}>
            <FormField type="text" inputMode="numeric" placeholder="Mínimo" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Preço mínimo" />
            <FormField type="text" inputMode="numeric" placeholder="Máximo" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Preço máximo" error={rangeError} />
          </div>
        </section>

        <Switch label="Apenas em promoção" checked={draft.onlyPromo} onChange={(onlyPromo) => setDraft({ ...draft, onlyPromo })} />

        <div className={styles.actions}>
          <Button variant="soft" onClick={clear}>
            Limpar
          </Button>
          <Button onClick={apply} disabled={Boolean(rangeError)}>
            Aplicar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
