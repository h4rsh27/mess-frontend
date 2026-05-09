import { useState, useEffect } from 'react';
import { getMyFeedback, submitFeedback } from '../../api';
import toast from 'react-hot-toast';

export default function StudentFeedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getMyFeedback()
      .then(res => setFeedbacks(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) { toast.error('Please select a rating'); return; }
    setSubmitting(true);
    try {
      const res = await submitFeedback({ rating, comment });
      setFeedbacks(prev => [res.data.data, ...prev]);
      setRating(0);
      setComment('');
      toast.success('Feedback submitted! Thank you ⭐');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Feedback ⭐</h1>
          <p className="page-subtitle">Rate your meals and help improve the mess</p>
        </div>
      </div>

      {/* Submit Form */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Submit New Feedback</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Rating</label>
            <div className="stars">
              {[1,2,3,4,5].map(n => (
                <span key={n} className={`star ${n <= rating ? 'filled' : 'empty'}`}
                  onClick={() => setRating(n)}>★</span>
              ))}
              {rating > 0 && <span style={{ marginLeft: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
              </span>}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Comment (optional)</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Tell us about your meal experience..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? '⏳ Submitting...' : '📤 Submit Feedback'}
          </button>
        </form>
      </div>

      {/* My Feedback History */}
      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>My Feedback History</h2>
        {loading ? <div className="loading-center"><div className="spinner" /></div>
          : feedbacks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h3>No feedback yet</h3>
              <p>Submit your first feedback above!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {feedbacks.map(f => (
                <div key={f.id} style={{
                  padding: 16,
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div className="stars" style={{ gap: 2 }}>
                      {[1,2,3,4,5].map(n => (
                        <span key={n} className={`star ${n <= f.rating ? 'filled' : 'empty'}`}
                          style={{ fontSize: 14, cursor: 'default' }}>★</span>
                      ))}
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {new Date(f.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {f.menuItemName && <div style={{ fontSize: 12, color: 'var(--accent-light)', marginBottom: 4 }}>🍽️ {f.menuItemName}</div>}
                  {f.comment && <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{f.comment}</p>}
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
