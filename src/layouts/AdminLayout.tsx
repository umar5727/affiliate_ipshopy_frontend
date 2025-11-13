import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const adminNav = [
  { to: '/ip/admin/dashboard', label: 'Overview' },
  { to: '/ip/admin/creators', label: 'Creators & Links' },
  { to: '/ip/admin/commissions', label: 'Commissions' },
  { to: '/ip/admin/payments', label: 'Payments' },
  { to: '/ip/admin/settings', label: 'Settings' },
];

export const AdminLayout = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/ip/admin/login', { replace: true });
  };

  const isAdmin = isAuthenticated && user?.role === 'admin';

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header__inner">
          <div className="admin-header__brand">
            <span className="brand">
              Ipshopy <strong>Affiliate Admin</strong>
            </span>
            <span className="admin-badge">Restricted Access</span>
          </div>

          {isAdmin && (
            <div className="admin-header__controls">
              <nav className="admin-nav">
                {adminNav.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => (isActive ? 'admin-nav__link admin-nav__link--active' : 'admin-nav__link')}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <button className="nav-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="admin-main">
        <div className="admin-container">
          <Outlet />
        </div>
      </main>
      <footer className="admin-footer">
        <p>© {new Date().getFullYear()} Ipshopy Admin Console</p>
      </footer>
    </div>
  );
};

