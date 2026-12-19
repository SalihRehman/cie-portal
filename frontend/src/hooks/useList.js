import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

export function useList(path, { size = 20, sort: initialSort, filters: initialFilters = {} }) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(initialSort);
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ rows: [], total: 0, loading: true, error: null });

  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path, { params: { page, size, q, sort: sort.key, dir: sort.dir, ...filters } })
      .then((d) => live && setState({ rows: d.data, total: d.total, loading: false, error: null }))
      .catch((error) => live && setState((s) => ({ ...s, loading: false, error })));
    return () => {
      live = false;
    };
  }, [path, page, size, q, sort, filters, tick]);

  const search = useCallback((v) => {
    setQ(v);
    setPage(1);
  }, []);
  const setFilter = useCallback((name, value) => {
    setFilters((f) => ({ ...f, [name]: value }));
    setPage(1);
  }, []);
  const toggleSort = useCallback((key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  }, []);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  return { ...state, page, size, sort, filters, setPage, search, setFilter, toggleSort, reload };
}