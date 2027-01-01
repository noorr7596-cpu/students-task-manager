import BottomNavigation from './BottomNavigation';
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Header from './Header';
import './MainLayout.css';

function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="main-area">
        <Header setMobileOpen={setMobileOpen} />

        <main className="main-content">
          <Outlet />
        </main>
        <BottomNavigation />
      </div>
    </div>
  );
}

export default MainLayout;