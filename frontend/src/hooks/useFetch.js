import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

export function useFetch(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path)
      .then((data) => live && setState({ data, loading: false, error: null }))
      .catch((error) => live && setState({ data: null, loading: false, error }));
    return () => {
      live = false;
    };
  }, [path, tick]);

  const setData = useCallback((data) => setState((s) => ({ ...s, data })), []);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, setData, reload };
}