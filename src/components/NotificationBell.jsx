import { useState, useEffect } from 'react';
import { getNotifications, getUnreadCount, markNotificationRead, markAllRead } from '../api';
import { useAuth } from '../context/AuthContext';
import { Bell } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);

  const loadNotifs = () => {
    getUnreadCount().then(res => setUnread(res.data.data)).catch(() => {});
    getNotifications().then(res => setNotifs(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    if (user) loadNotifs();
  }, [user]);

  const handleRead = async (id) => {
    try {
      await markNotificationRead(id);
      loadNotifs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReadAll = async () => {
    try {
      await markAllRead();
      loadNotifs();
      toast.success('All marked as read');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      <button 
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}
        onClick={() => setOpen(!open)}
      >
        <Bell size={20} color="var(--text-primary)" />
        {unread > 0 && (
          <span style={{ position: 'absolute', top: -2, right: -2, background: 'var(--danger)', color: '#fff', fontSize: 10, fontWeight: 800, width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 98 }} onClick={() => setOpen(false)} />
          <div className="card" style={{ position: 'absolute', top: 50, right: 0, width: 320, maxHeight: 400, overflowY: 'auto', zIndex: 99, padding: 0, boxShadow: 'var(--shadow-md)' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-secondary)', position: 'sticky', top: 0 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>Notifications</h3>
              {unread > 0 && <button className="btn btn-outline btn-sm" onClick={handleReadAll}>Mark all read</button>}
            </div>
            {notifs.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>No notifications</div>
            ) : (
              <div>
                {notifs.map(n => (
                  <div key={n.id} onClick={() => !n.read && handleRead(n.id)} style={{ padding: 16, borderBottom: '1px solid var(--border)', background: n.read ? 'transparent' : 'rgba(139,92,246,0.1)', cursor: n.read ? 'default' : 'pointer', transition: 'var(--transition)' }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)', marginBottom: 4 }}>{n.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{n.message}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
