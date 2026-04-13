import { useState, useCallback, useEffect } from 'react';
import { loadData, saveData } from './store';

export function useStore() {
  const [data, setDataState] = useState(() => loadData());

  const setData = useCallback((updater) => {
    setDataState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveData(next);
      return next;
    });
  }, []);

  // Sync across tabs
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'gps-check-data') {
        setDataState(loadData());
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  return [data, setData];
}
