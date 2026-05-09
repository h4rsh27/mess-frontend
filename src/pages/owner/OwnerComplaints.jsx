import { useState, useEffect } from 'react';
import { getOwnerComplaints, updateComplaintStatus } from '../../api';
import toast from 'react-hot-toast';

export default function OwnerComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState(null);
  const [note, setNote] = useState('');

  const loadComplaints = () => {
    getOwnerComplaints()
      .then(res => setComplaints(res.data.data || []))
      .catch((error) => { console.error(error); toast.error('Failed to load complaints'); })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleUpdate = async (id, status) => {
    if (status === 'RESOLVED' && !note.trim()) {
      toast.error('Please provide a resolution note');
      return;
    }
    try {
      await updateComplaintStatus(id, { status, resolutionNote: status === 'RESOLVED' ? note : null });
      toast.success(`Complaint marked as ${status}`);
      setResolving(null);
      setNote('');
      loadComplaints();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Complaints 📢</h1>
          <p className="page-subtitle">Manage and resolve student issues</p>
        </div>
      </div>

      {complaints.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎉</div>
          <h3>No complaints</h3>
          <p>Your mess is running perfectly!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {complaints.map(c => (
            <div key={c.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>{c.title}</h3>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>By: {c.userName} • {new Date(c.createdAt).toLocaleDateString()}</div>
                </div>
                <span className={`badge badge-${c.status.toLowerCase()}`}>{c.status}</span>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>{c.description}</p>

              {c.status !== 'RESOLVED' ? (
                <div style={{ background: 'var(--bg-secondary)', padding: 16, borderRadius: 8 }}>
                  {resolving === c.id ? (
                    <div>
                      <input className="form-input" style={{ width: '100%', marginBottom: 8 }}
                        placeholder="Resolution details..." value={note} onChange={e => setNote(e.target.value)} />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleUpdate(c.id, 'RESOLVED')}>Submit Resolution</button>
                        <button className="btn btn-outline btn-sm" onClick={() => { setResolving(null); setNote(''); }}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: 8 }}>
                      {c.status === 'OPEN' && (
                        <button className="btn btn-outline btn-sm" onClick={() => handleUpdate(c.id, 'IN_PROGRESS')}>Mark In Progress</button>
                      )}
                      <button className="btn btn-success btn-sm" onClick={() => setResolving(c.id)}>Resolve Issue</button>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', padding: 12, borderRadius: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>✅ Resolved by you on {new Date(c.resolvedAt).toLocaleDateString()}</div>
                  <div style={{ fontSize: 14, color: 'var(--text-primary)', marginTop: 4 }}>{c.resolutionNote}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
