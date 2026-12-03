import { AppHeader, EmptyState, LoadingScreen } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useAdmin } from '../AdminContext';

// Mostra o conteúdo só a administradores. (A proteção real está nas regras do Firestore.)
export function AdminGuard({ title, children }) {
  const { isAdmin, status } = useAdmin();
  if (status === 'checking' || status === 'idle') {
    return <Screen header={<AppHeader back title={title} />}><LoadingScreen inline /></Screen>;
  }
  if (!isAdmin) {
    return (
      <Screen header={<AppHeader back title={title} />}>
        <EmptyState kind="error" title="Sem permissão" description="Esta área é só para administradores." />
      </Screen>
    );
  }
  return children;
}
