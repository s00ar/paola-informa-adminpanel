import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', exact: true },
  { to: '/news', label: 'Noticias' },
  { to: '/notifications', label: 'Notificaciones' },
  { to: '/events', label: 'Eventos' },
  { to: '/users', label: 'Usuarios' },
  { to: '/settings', label: 'Configuración' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">Admin Portal</div>
      <nav className="sidebar__nav">
        {navItems.map(({ to, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              ['sidebar__link', isActive ? 'sidebar__link--active' : '']
                .filter(Boolean)
                .join(' ')
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
