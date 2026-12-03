import { useEffect, useRef } from 'react';
import { useIsFocused } from '../../navigation/ScreenContext';

// Recarrega os dados quando o ecrã volta a ficar visível (ex.: depois de editar um produto)
export function useReloadOnFocus(reload) {
  const focused = useIsFocused();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (focused) reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);
}
