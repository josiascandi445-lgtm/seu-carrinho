import { useCallback, useEffect, useRef, useState } from 'react';
import { friendlyError } from '../../services/authService';

// Carrega dados assíncronos: { data, status: 'loading'|'ready'|'error', error, reload }
export function useAsync(load, deps = []) {
  const [state, setState] = useState({ data: null, status: 'loading', error: '' });
  const loadRef = useRef(load);
  loadRef.current = load;

  const run = useCallback(async () => {
    setState((s) => ({ ...s, status: s.data ? 'ready' : 'loading', error: '' }));
    try {
      const data = await loadRef.current();
      setState({ data, status: 'ready', error: '' });
    } catch (error) {
      setState((s) => ({ ...s, status: 'error', error: friendlyError(error) }));
    }
  }, []);

  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { ...state, reload: run, setData: (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })) };
}
