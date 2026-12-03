import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { checkIsAdmin } from './services/adminService';

// Sabe se o utilizador atual é administrador (existe admins/{uid}). Isto só serve para MOSTRAR ou esconder o painel:
// quem manda são as regras do Firestore, que recusam qualquer operação administrativa a quem não é admin.
const AdminContext = createContext({ isAdmin: false, status: 'idle' });

export function AdminProvider({ children }) {
  const auth = useAuth();
  const uid = auth.status === 'signedIn' ? auth.user.uid : null;
  const [state, setState] = useState({ isAdmin: false, status: 'idle' });

  useEffect(() => {
    let alive = true;
    if (!uid) {
      setState({ isAdmin: false, status: 'idle' });
      return undefined;
    }
    setState({ isAdmin: false, status: 'checking' });
    checkIsAdmin(uid)
      .then((isAdmin) => alive && setState({ isAdmin, status: 'ready' }))
      .catch(() => alive && setState({ isAdmin: false, status: 'ready' }));
    return () => {
      alive = false;
    };
  }, [uid]);

  const value = useMemo(() => state, [state]);
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export const useAdmin = () => useContext(AdminContext);
