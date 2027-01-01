
import './Sidebar.css';

import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  BookOpen,
  GraduationCap,
  ChartNoAxesColumnIncreasing,
  Settings,
  LogIn,
  X
} from 'lucide-react';

import { NavLink, useNavigate } from 'react-router-dom';

const navigation = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'My Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Calendar', path: '/calendar', icon: CalendarDays },
  { name: 'Study Plan', path: '/study-plan', icon: BookOpen },
  { name: 'Subjects', path: '/subjects', icon: GraduationCap },
  { name: 'Statistics', path: '/statistics', icon: ChartNoAxesColumnIncreasing },
];

function Sidebar({ mobileOpen, setMobileOpen }) {
  const navigate = useNavigate();

  const handleLogin = () => {
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>

        <div className="sidebar-brand">
          <img
            src="/images/noor-graphics-logo.webp"
            alt="Noor Graphics Logo"
            className="sidebar-logo"
          />

          <div>
            <h2>Noor Graphics</h2>
            <span>STUDENT SPACE</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section-label">
          MENU
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
            onClick={() => setMobileOpen(false)}
          >
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>

          <button
            type="button"
            className="sidebar-login-button"
            onClick={handleLogin}
          >
            <LogIn size={19} />
            <span>Login</span>
          </button>

        </div>

      </aside>
    </>
  );
}

export default Sidebar;
