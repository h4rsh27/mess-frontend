import { NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const studentNav = [
  { to: '/student', label: 'Dashboard', icon: '🏠' },
  { to: '/student/menu', label: "Today's Menu", icon: '🍽️' },
  { to: '/student/attendance', label: 'Attendance', icon: '✅' },
  { to: '/student/booking', label: 'Meal Booking', icon: '📝' },
  { to: '/student/billing', label: 'Billing', icon: '💳' },
  { to: '/student/feedback', label: 'Feedback', icon: '⭐' },
  { to: '/student/complaints', label: 'Complaints', icon: '📢' },
  { to: '/student/messes', label: 'Browse Messes', icon: '🔍' },
];

const ownerNav = [
  { to: '/owner', label: 'Dashboard', icon: '📊' },
  { to: '/owner/menu', label: 'Menu Manager', icon: '🍽️' },
  { to: '/owner/students', label: 'Students', icon: '👥' },
  { to: '/owner/payments', label: 'Payments', icon: '💰' },
  { to: '/owner/analytics', label: 'Analytics', icon: '📈' },
  { to: '/owner/complaints', label: 'Complaints', icon: '📢' },
  { to: '/owner/reports', label: 'Reports', icon: '📄' },
];

const adminNav = [
  { to: '/admin', label: 'Platform', icon: '🌐' },
  { to: '/admin/messes', label: 'All Messes', icon: '🏪' },
  { to: '/admin/owners', label: 'Owners', icon: '👤' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const nav = user?.role === 'ROLE_STUDENT'
    ? studentNav
    : user?.role === 'ROLE_OWNER'
      ? ownerNav
      : adminNav;

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/auth');
  };

  const roleLabel = user?.role === 'ROLE_STUDENT'
    ? 'Student'
    : user?.role === 'ROLE_OWNER'
      ? 'Mess Owner'
      : 'Super Admin';

  return (
    <aside className={`sidebar${isOpen ? ' open' : ''}`}>
      <button className="sidebar-close" onClick={onClose}>×</button>

      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">🍱</div>
        <div>
          <h2>SmartMess</h2>
          <span>{roleLabel}</span>
        </div>
      </div>

      <div className="sidebar-section-label">Navigation</div>
      <nav className="sidebar-nav">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/student' || item.to === '/owner' || item.to === '/admin'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            onClick={() => {
              if (window.innerWidth <= 768) {
                onClose();
              }
            }}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ padding: '12px 12px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-glass)', marginBottom: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.name}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.email}
          </div>
          {user?.role === 'ROLE_STUDENT' && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {user?.planType && <span className="badge badge-purple">{user.planType}</span>}
              {user?.subscriptionPreference && <span className="badge badge-info">{user.subscriptionPreference}</span>}
            </div>
          )}
        </div>
        <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}
