import { useMemo, useState } from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { AppHeader, Avatar, Badge, EmptyState, LoadingScreen, SearchBar } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useNavigation } from '../../navigation/NavigationContext';
import { cx } from '../../utils/cx';
import { maskEmail, normalizeText } from '../../utils/text';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { useReloadOnFocus } from '../hooks/useReloadOnFocus';
import { fetchAdminIds, fetchUserStatuses, fetchUsers } from '../services/adminService';
import styles from '../admin.module.css';

async function loadAll() {
  const [users, statuses, adminIds] = await Promise.all([fetchUsers(200), fetchUserStatuses().catch(() => ({})), fetchAdminIds().catch(() => [])]);
  return { users, statuses, adminIds };
}

function Users() {
  const navigation = useNavigation();
  const data = useAsync(loadAll, []);
  const [tab, setTab] = useState('users');
  const [query, setQuery] = useState('');
  useReloadOnFocus(data.reload);

  const visible = useMemo(() => {
    const q = normalizeText(query);
    return (data.data?.users ?? []).filter((u) => !q || normalizeText(`${u.displayName} ${u.email}`).includes(q));
  }, [data.data, query]);

  const header = <AppHeader back title="Utilizadores" subtitle={data.data ? `${data.data.users.length} registados` : undefined} />;
  if (data.status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (data.status === 'error') return <Screen header={header}><EmptyState kind="error" title="Não foi possível carregar" description={data.error} actionLabel="Tentar novamente" onAction={data.reload} /></Screen>;

  const { statuses, adminIds, users } = data.data;
  const nameOf = (uid) => users.find((u) => u.id === uid)?.displayName;

  return (
    <Screen header={header}>
      <div className={styles.chips} style={{ marginTop: 0 }}>
        <button type="button" className={cx(styles.chip, tab === 'users' && styles.chipOn)} aria-pressed={tab === 'users'} onClick={() => setTab('users')}>Utilizadores</button>
        <button type="button" className={cx(styles.chip, tab === 'admins' && styles.chipOn)} aria-pressed={tab === 'admins'} onClick={() => setTab('admins')}>Administradores</button>
      </div>

      {tab === 'users' ? (
        <>
          <div style={{ marginTop: 12 }}><SearchBar value={query} onChange={setQuery} placeholder="Pesquisar por nome ou email" /></div>
          <p className={styles.note} style={{ margin: '10px 4px 12px' }}>Mostra só nome e email. Telefone, morada e foto são privados e não aparecem aqui.</p>
          {visible.length === 0 ? (
            <EmptyState kind="search" title="Sem utilizadores" description="Nenhum utilizador corresponde à pesquisa." />
          ) : (
            <ul className={styles.list}>
              {visible.map((u) => (
                <li key={u.id}>
                  <button type="button" className={styles.row} onClick={() => navigation.push('adminUserDetail', { id: u.id })}>
                    <Avatar name={u.displayName} size={44} />
                    <div className={styles.rowText}>
                      <span className={styles.rowTitle}>{u.displayName}</span>
                      <span className={styles.rowMeta}>{maskEmail(u.email)}</span>
                    </div>
                    {statuses[u.id]?.disabled && <Badge tone="danger">Suspensa</Badge>}
                    {adminIds.includes(u.id) && <Badge tone="ink">Admin</Badge>}
                    <ChevronRight size={18} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <>
          <section className={styles.card} style={{ marginTop: 12 }}>
            <h2 className={styles.heading}>Como gerir administradores</h2>
            <p className={styles.note}>
              Por segurança, ninguém — nem um administrador — consegue conceder ou retirar permissões pela app. Isso faz-se só na consola do Firebase:
              Firestore → coleção <strong>admins</strong> → criar (ou apagar) um documento cujo ID é o UID do utilizador. Vê o passo a passo em docs/ADMIN.md.
            </p>
          </section>
          <ul className={styles.list}>
            {adminIds.map((uid) => (
              <li key={uid} className={styles.row}>
                <span className={styles.thumb} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-soft)' }}><ShieldCheck size={22} strokeWidth={1.8} aria-hidden="true" /></span>
                <div className={styles.rowText}>
                  <span className={styles.rowTitle}>{nameOf(uid) ?? 'Administrador'}</span>
                  <span className={styles.rowMeta} data-selectable>{uid}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Screen>
  );
}

export default function AdminUsers() {
  return (
    <AdminGuard title="Utilizadores">
      <Users />
    </AdminGuard>
  );
}
