import { useState, useEffect } from 'react';
import { getMyComplaints, createComplaint } from '../../api';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  OPEN:        { label: '🔴 Open',        class: 'badge-open' },
  IN_PROGRESS: { label: '🟡 In Progress', class: 'badge-progress' },
  RESOLVED:    { label: '🟢 Resolved',    class: 'badge-resolved' },
};

export default function StudentComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState({ title: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getMyComplaints()
      .then(res => setComplaints(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await createComplaint(form);
      setComplaints(prev => [res.data.data, ...prev]);
      setForm({ title: '', description: '' });
      setShowForm(false);
      toast.success('Complaint raised!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to raise complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Complaints 📢</h1>
          <p className="page-subtitle">Raise and track your mess complaints</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ New Complaint'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Raise a Complaint</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" placeholder="Brief issue description"
                value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Details</label>
              <textarea className="form-input" rows={4} placeholder="Describe the issue..."
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                required style={{ resize: 'vertical' }} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? '⏳ Raising...' : '📤 Raise Complaint'}
            </button>
          </form>
        </div>
      )}

      {loading ? <div className="loading-center"><div className="spinner" /></div>
        : complaints.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>No complaints yet</h3>
          </div>
        ) : complaints.map(c => {
          const cfg = STATUS_CONFIG[c.status] || STATUS_CONFIG.OPEN;
          return (
            <div key={c.id} className="card" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600 }}>{c.title}</h3>
                <span className={`badge ${cfg.class}`}>{cfg.label}</span>
              </div>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 10 }}>{c.description}</p>
              {c.resolutionNote && (
                <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--success)' }}>
                  ✅ Resolution: {c.resolutionNote}
                </div>
              )}
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
                Raised: {new Date(c.createdAt).toLocaleDateString()}
                {c.resolvedAt && ` • Resolved: ${new Date(c.resolvedAt).toLocaleDateString()}`}
              </div>
            </div>
          );
        })}
    </div>
  );
}
