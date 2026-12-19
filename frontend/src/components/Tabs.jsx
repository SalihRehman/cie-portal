import { useId, useState } from 'react';

export default function Tabs({ tabs, initial }) {
  const [active, setActive] = useState(initial || tabs[0].id);
  const base = useId();

  const onKey = (e) => {
    const i = tabs.findIndex((t) => t.id === active);
    let n;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    else return;
    e.preventDefault();
    setActive(tabs[n].id);
    document.getElementById(`${base}-tab-${tabs[n].id}`)?.focus();
  };

  return (
    <div className="tabs">
      <div role="tablist" className="tabs__list" onKeyDown={onKey}>
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`${base}-tab-${t.id}`}
            type="button"
            role="tab"
            className="tabs__tab"
            aria-selected={t.id === active}
            aria-controls={`${base}-panel-${t.id}`}
            tabIndex={t.id === active ? 0 : -1}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map(
        (t) =>
          t.id === active && (
            <div key={t.id} id={`${base}-panel-${t.id}`} role="tabpanel" aria-labelledby={`${base}-tab-${t.id}`} tabIndex={0} className="tabs__panel">
              {t.content}
            </div>
          )
      )}
    </div>
  );
}