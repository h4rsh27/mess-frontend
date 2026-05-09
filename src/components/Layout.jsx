import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const roleLabel = user?.role === 'ROLE_STUDENT' ? 'Student'
                  : user?.role === 'ROLE_OWNER'   ? 'Owner'
                  : 'Admin';

  return (
    <div className="layout">
      {/* Mobile Navbar */}
      <header className="mobile-navbar">
        <button className="menu-toggle" onClick={() => setIsSidebarOpen(true)}>
          ☰
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 20 }}>🍱</div>
          <span style={{ fontWeight: 800, fontSize: 16 }}>SmartMess</span>
        </div>
        <NotificationBell />
      </header>

      {/* Sidebar Overlay (Mobile) */}
      {isSidebarOpen && (
        <div 
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', 
            backdropFilter: 'blur(4px)', zIndex: 1050
          }} 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <main className="main-content">
        <div className="hidden-mobile" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
          <NotificationBell />
        </div>
        
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
