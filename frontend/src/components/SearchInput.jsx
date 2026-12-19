import { useEffect, useRef, useState } from 'react';
import Icon from '../layouts/Icon.jsx';
import { useDebounce } from '../hooks/useDebounce.js';

export default function SearchInput({ onSearch, placeholder = 'Search…', label = 'Search', delay = 300 }) {
  const [value, setValue] = useState('');
  const debounced = useDebounce(value, delay);
  const cb = useRef(onSearch);

  useEffect(() => {
    cb.current = onSearch;
  });
  useEffect(() => {
    cb.current(debounced.trim());
  }, [debounced]);

  return (
    <div className="search" role="search">
      <Icon d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3" size={18} />
      <input type="search" className="search__input" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => setValue(e.target.value)} />
      {value && (
        <button type="button" className="search__clear" onClick={() => setValue('')} aria-label="Clear search">
          <Icon d="M6 6l12 12M18 6L6 18" size={16} />
        </button>
      )}
    </div>
  );
}