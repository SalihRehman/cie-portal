export const navItems = [
  { to: '/', label: 'Home', icon: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z' },
  { to: '/dashboard', label: 'Dashboard', auth: true, icon: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z' },
  { to: '/quality-model', label: 'Quality Model', icon: 'M12 2l9 5v10l-9 5-9-5V7z' },
  { to: '/gates', label: 'Gates', auth: true, icon: 'M4 21V4h2v17zM8 5h12l-3 4 3 4H8z' },
  { to: '/defects', label: 'Defects', auth: true, icon: 'M12 3l10 18H2zM12 10v5M12 18v.01' },
  { to: '/state-machine', label: 'State Machine', auth: true, icon: 'M5 5h5v5H5zM14 14h5v5h-5zM10 7.5h4a2 2 0 0 1 2 2V14' },
  { to: '/tests', label: 'Tests', auth: true, icon: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3' },
  { to: '/improvements', label: 'Improvements', auth: true, icon: 'M3 17l6-6 4 4 8-8M15 7h6v6' },
  { to: '/about', label: 'About', icon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7.5v.01' },
  { to: '/admin/users', label: 'Admin', roles: ['admin'], icon: 'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM4 21a8 8 0 0 1 16 0' },
];