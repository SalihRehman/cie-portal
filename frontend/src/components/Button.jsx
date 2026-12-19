export default function Button({ as: Tag = 'button', variant = 'primary', size, block, loading, disabled, className = '', onClick, children, ...rest }) {
  const press = (e) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const x = (e.detail ? e.clientX - r.left : r.width / 2) - d / 2;
    const y = (e.detail ? e.clientY - r.top : r.height / 2) - d / 2;
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.cssText = `width:${d}px;height:${d}px;left:${x}px;top:${y}px`;
    el.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove());
    onClick?.(e);
  };
  const cls = ['btn', `btn--${variant}`, size && `btn--${size}`, block && 'btn--block', className].filter(Boolean).join(' ');
  const native = Tag === 'button' ? { type: 'button', disabled: disabled || loading } : {};

  return (
    <Tag className={cls} onClick={press} aria-busy={loading || undefined} {...native} {...rest}>
      {loading && <span className="btn__spinner" aria-hidden="true" />}
      {children}
    </Tag>
  );
}