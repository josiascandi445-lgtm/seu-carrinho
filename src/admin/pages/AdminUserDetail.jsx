import { useEffect, useState } from 'react';
import { AppHeader, Avatar, Badge, Button, EmptyState, LoadingScreen, RatingStars, Switch, TextArea } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useNavigation } from '../../navigation/NavigationContext';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { friendlyError } from '../../services/authService';
import { haptics } from '../../services/haptics';
import { ORDER_STATUSES } from '../../services/orderService';
import { formatKz } from '../../utils/format';
import { formatDateTime } from '../../utils/time';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { checkIsAdmin, fetchUserById, fetchUserOrders, fetchUserReviews, fetchUserStatus, setUserStatus } from '../services/adminService';
import styles from '../admin.module.css';
import local from './AdminUserDetail.module.css';

async function loadUser(id) {
  const [user, status, orders, reviews, isAdmin] = await Promise.all([
    fetchUserById(id),
    fetchUserStatus(id).catch(() => null),
    fetchUserOrders(id).catch(() => []),
    fetchUserReviews(id).catch(() => []),
    checkIsAdmin(id).catch(() => false),
  ]);
  return { user, status, orders, reviews, isAdmin };
}

function Detail({ id }) {
  const navigation = useNavigation();
  const auth = useAuth();
  const toast = useToast();
  const data = useAsync(() => loadUser(id), [id]);
  const [disabled, setDisabled] = useState(false);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data.data) {
      setDisabled(data.data.status?.disabled === true);
      setNote(data.data.status?.note ?? '');
    }
  }, [data.data]);

  const header = <AppHeader back title={data.data?.user?.displayName ?? 'Utilizador'} />;
  if (data.status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (data.status === 'error' || !data.data?.user) {
    return <Screen header={header}><EmptyState kind="generic" title="Utilizador não encontrado" description={data.error} actionLabel="Voltar" onAction={navigation.pop} /></Screen>;
  }

  const { user, orders, reviews, isAdmin } = data.data;
  const isSelf = auth.user?.uid === user.id;
  const changed = disabled !== (data.data.status?.disabled === true) || note.trim() !== (data.data.status?.note ?? '');

  const save = async () => {
    setSaving(true);
    try {
      await setUserStatus(user.id, { disabled, note });
      haptics.success();
      toast.success(disabled ? 'Conta suspensa' : 'Conta ativa');
      await data.reload();
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  const copyUid = async () => {
    try {
      await navigator.clipboard.writeText(user.id);
      toast.success('UID copiado');
    } catch {
      toast.info('Toca e mantém no UID para copiar');
    }
  };

  return (
    <Screen header={header}>
      <section className={`${styles.card} ${local.top}`}>
        <Avatar name={user.displayName} size={72} />
        <h2 className={local.name}>{user.displayName}</h2>
        <p className={styles.note} data-selectable>{user.email}</p>
        <div className={local.badges}>
          <Badge tone={disabled ? 'danger' : 'lime'}>{disabled ? 'Conta suspensa' : 'Conta ativa'}</Badge>
          <Badge tone={isAdmin ? 'ink' : 'neutral'}>{isAdmin ? 'Administrador' : 'Cliente'}</Badge>
        </div>
        <p className={styles.note}>Registo: {formatDateTime(user.createdAtMs)}</p>
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Estado da conta</h2>
        <p className={styles.note}>Uma conta suspensa não consegue criar pedidos nem avaliações. Pode continuar a ver a loja.</p>
        <Switch label="Suspender conta" checked={disabled} onChange={setDisabled} />
        <TextArea label="Nota interna (opcional)" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />
        {isSelf && <p className={styles.note}>Não podes suspender a tua própria conta.</p>}
        <Button onClick={save} loading={saving} disabled={!changed || isSelf || (isAdmin && disabled)}>Guardar estado</Button>
        {isAdmin && <p className={styles.note}>Para suspender um administrador, retira primeiro a permissão na consola.</p>}
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Permissões</h2>
        <p className={styles.note}>
          As permissões de administrador só se alteram na consola do Firebase (coleção <strong>admins</strong>, ID = UID). A app não o permite, de propósito.
        </p>
        <p className={local.uid} data-selectable>{user.id}</p>
        <Button variant="soft" size="sm" onClick={copyUid}>Copiar UID</Button>
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Histórico de pedidos ({orders.length})</h2>
        {orders.length === 0 ? <p className={styles.note}>Ainda sem pedidos.</p> : (
          <ul className={styles.list}>
            {orders.map((o) => (
              <li key={o.id}>
                <button type="button" className={local.item} onClick={() => navigation.push('adminOrderDetail', { id: o.id })}>
                  <span><strong>{o.number}</strong><br /><span className={styles.note}>{formatDateTime(o.createdAtMs)} · {ORDER_STATUSES[o.status] ?? o.status}</span></span>
                  <span className={local.total}>{formatKz(o.total)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.heading}>Atividade: avaliações ({reviews.length})</h2>
        {reviews.length === 0 ? <p className={styles.note}>Ainda sem avaliações.</p> : (
          <ul className={styles.list}>
            {reviews.map((r) => (
              <li key={r.id} className={local.review}>
                <RatingStars value={r.rating} size={13} />
                <p data-selectable>{r.comment}</p>
                <span className={styles.note}>{formatDateTime(r.createdAtMs)}{r.status === 'hidden' ? ' · oculta' : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className={styles.note} style={{ textAlign: 'center', margin: '4px 16px 0' }}>Telefone, morada e foto do utilizador são privados e não estão acessíveis ao painel.</p>
    </Screen>
  );
}

export default function AdminUserDetail({ params }) {
  return (
    <AdminGuard title="Utilizador">
      <Detail id={params.id} key={params.id} />
    </AdminGuard>
  );
}
