import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { to: '/home', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/links', label: 'Links' },
  { to: '/payments', label: 'Payments' },
];

export const AppLayout = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="container app-header__inner">
          <span className="brand">
            Ipshopy <strong>Affiliates</strong>
          </span>
          <nav className="primary-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? 'nav-item nav-item--active' : 'nav-item')}
              >
                {item.label}
              </NavLink>
            ))}
            {isAuthenticated && user && (
              <div className="nav-user">
                <span className="nav-user-name">{user.name}</span>
                <button className="nav-logout" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <nav className="mobile-tabbar">
        <div className="mobile-tabbar__list">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive: navActive }) =>
                  navActive || isActive ? 'mobile-tabbar__item mobile-tabbar__item--active' : 'mobile-tabbar__item'
                }
              >
                <span className="mobile-tabbar__label">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
      <footer className="app-footer">
        <div className="container app-footer__inner">
          <p>© {new Date().getFullYear()} Ipshopy Affiliate Network. All rights reserved.</p>
          <a href="https://ipshopy.com" target="_blank" rel="noreferrer">
            Back to Ipshopy
          </a>
        </div>
      </footer>
    </div>
  );
};

