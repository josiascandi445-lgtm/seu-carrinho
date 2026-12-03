import styles from './Charts.module.css';

// Barras verticais simples (sem bibliotecas): data = [{ label, value }]
export function BarChart({ data, ariaLabel }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={styles.bars} role="img" aria-label={ariaLabel}>
      {data.map((d) => (
        <div className={styles.col} key={d.label}>
          <span className={styles.num}>{d.value}</span>
          <span className={styles.track}>
            <span className={styles.bar} style={{ height: `${Math.max(4, (d.value / max) * 100)}%`, opacity: d.value ? 1 : 0.35 }} />
          </span>
          <span className={styles.axis}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// Barras horizontais com rótulo: data = [{ label, value }]
export function HBars({ data, empty = 'Sem dados ainda.' }) {
  if (!data.length) return <p className={styles.empty}>{empty}</p>;
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ol className={styles.hbars}>
      {data.map((d) => (
        <li key={d.label} className={styles.hrow}>
          <span className={styles.hlabel}>{d.label}</span>
          <span className={styles.htrack}><span className={styles.hbar} style={{ width: `${(d.value / max) * 100}%` }} /></span>
          <span className={styles.hvalue}>{d.value}</span>
        </li>
      ))}
    </ol>
  );
}
