import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';
import { navItems } from './navItems.js';

export default function Sidebar({ collapsed, open, onClose }) {
  return (
    <>
      <div className={`scrim${open ? ' scrim--visible' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside id="sidebar" className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}${open ? ' sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <span className="logo" aria-hidden="true">C</span>
          <span className="sidebar__label">CIE Portal</span>
        </div>
        <nav aria-label="Main">
          <ul className="sidebar__list">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'} className="sidebar__link" title={collapsed ? item.label : undefined}>
                  <Icon d={item.icon} />
                  <span className="sidebar__label">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}