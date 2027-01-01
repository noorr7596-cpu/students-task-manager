import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  GraduationCap
} from 'lucide-react';

import { NavLink } from 'react-router-dom';
import './BottomNavigation.css';

const items = [
  { name: 'Home', path: '/', icon: LayoutDashboard },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Calendar', path: '/calendar', icon: CalendarDays },
  { name: 'Subjects', path: '/subjects', icon: GraduationCap }
];

function BottomNavigation() {
  return (
    <nav className="bottom-navigation">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `bottom-nav-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={21} strokeWidth={1.9} />
            <span>{item.name}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default BottomNavigation;