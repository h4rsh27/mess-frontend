import { useState, useEffect } from 'react';
import { getPublicMesses, joinMess } from '../../api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function BrowseMesses() {
  const { user } = useAuth();
  const [messes, setMesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(null);

  useEffect(() => {
    getPublicMesses()
      .then(res => setMesses(res.data.data || []))
      .catch(() => toast.error('Failed to load messes'))
      .finally(() => setLoading(false));
  }, []);

  const handleJoin = async (messId) => {
    setJoining(messId);
    try {
      await joinMess(messId);
      toast.success('Join request sent! Awaiting owner approval.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join');
    } finally {
      setJoining(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Messes 🔍</h1>
          <p className="page-subtitle">Compare and join the best mess for you</p>
        </div>
      </div>

      {loading ? <div className="loading-center"><div className="spinner" /></div>
        : messes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏚️</div>
            <h3>No messes available</h3>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {messes.map(m => (
              <div key={m.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: 17, fontWeight: 700 }}>{m.name}</h3>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>📍 {m.location}</p>
                  </div>
                  {m.rating > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 14, fontWeight: 600, color: '#f59e0b' }}>
                      ⭐ {Number(m.rating).toFixed(1)}
                    </div>
                  )}
                </div>

                {m.description && <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{m.description}</p>}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {[
                    { label: 'Monthly', value: `₹${m.monthlyPrice}` },
                    { label: 'Daily', value: `₹${m.dailyPrice}` },
                    { label: 'Students', value: m.totalStudents },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '10px 12px', textAlign: 'center' }}>
                      <div style={{ fontSize: 15, fontWeight: 700 }}>{value}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label}</div>
                    </div>
                  ))}
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Owner: {m.ownerName}
                </div>

                {user?.role === 'ROLE_STUDENT' && user?.messId !== m.id && (
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => handleJoin(m.id)}
                    disabled={joining === m.id}
                  >
                    {joining === m.id ? '⏳ Sending request...' : '➕ Join This Mess'}
                  </button>
                )}

                {user?.messId === m.id && (
                  <div className="badge badge-approved" style={{ justifyContent: 'center', padding: '8px' }}>
                    ✅ Your Current Mess
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
