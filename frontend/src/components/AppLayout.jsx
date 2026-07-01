import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_LABEL = {
  ADMIN: 'System Administrator',
  USER: 'Normal User',
  STORE_OWNER: 'Store Owner',
};

const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/', label: 'Overview', icon: '◆' },
    { to: '/admin/stores', label: 'Stores', icon: '▣' },
    { to: '/admin/users', label: 'Users', icon: '◎' },
  ],
  USER: [
    { to: '/', label: 'Browse stores', icon: '◆' },
  ],
  STORE_OWNER: [
    { to: '/', label: 'Dashboard', icon: '◆' },
  ],
};

const COMMON_NAV = [{ to: '/account', label: 'Account & password', icon: '⚙' }];

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navItems = NAV_BY_ROLE[user?.role] || [];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">
          <span className="brand-glyph">SR</span>
          StoreRatings
        </div>

        <div className="nav-section-label">Workspace</div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span>{item.icon}</span> {item.label}
          </NavLink>
        ))}

        <div className="nav-section-label">Account</div>
        {COMMON_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span>{item.icon}</span> {item.label}
          </NavLink>
        ))}

        <div className="sidebar-foot">
          <div className="user-chip">
            <div className="avatar">{initials(user?.name)}</div>
            <div className="meta">
              <div className="name">{user?.name}</div>
              <div className="role">{ROLE_LABEL[user?.role]}</div>
            </div>
          </div>
          <button
            className="nav-link logout-link"
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            onClick={logout}
          >
            ↩ Log out
          </button>
        </div>
      </aside>

      <main className="main-area">{children}</main>
    </div>
  );
};

export default AppLayout;
