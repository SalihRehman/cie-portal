import Icon from './Icon.jsx';
import { useTheme } from '../contexts/ThemeContext.jsx';

const MENU = 'M4 6h16M4 12h16M4 18h16';
const SUN = 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4';
const MOON = 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z';

export default function Navbar({ onToggleSidebar, onOpenDrawer, drawerOpen, collapsed }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';

  return (
    <header className="navbar">
      <button type="button" className="icon-btn navbar__desktop-toggle" onClick={onToggleSidebar} aria-controls="sidebar" aria-expanded={!collapsed} aria-label="Toggle sidebar">
        <Icon d={MENU} />
      </button>
      <button type="button" className="icon-btn navbar__mobile-toggle" onClick={onOpenDrawer} aria-controls="sidebar" aria-expanded={drawerOpen} aria-label="Open navigation">
        <Icon d={MENU} />
      </button>
      <span className="navbar__title">Content Intelligence Engine</span>
      <div className="navbar__actions">
        <button type="button" className="icon-btn" onClick={toggle} aria-pressed={dark} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
          <Icon d={dark ? SUN : MOON} />
        </button>
      </div>
    </header>
  );
}