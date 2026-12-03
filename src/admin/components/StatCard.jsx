import styles from './StatCard.module.css';

export function StatCard({ icon: Icon, label, value, onPress }) {
  const content = (
    <>
      <span className={styles.icon}><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
      <span className={styles.value}>{value ?? '–'}</span>
      <span className={styles.label}>{label}</span>
    </>
  );
  return onPress ? (
    <button type="button" className={styles.card} onClick={onPress}>{content}</button>
  ) : (
    <div className={styles.card}>{content}</div>
  );
}
