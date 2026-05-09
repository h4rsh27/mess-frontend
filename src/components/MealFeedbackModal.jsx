import { useState } from 'react';

export default function MealFeedbackModal({ attendance, onSubmit, onClose, submitting }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  if (!attendance) {
    return null;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      attendanceId: attendance.id,
      menuItemId: attendance.menuItemId,
      rating,
      comment,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()} style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h3 className="modal-title">Meal Consumed</h3>
          <button className="modal-close" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div style={{ padding: 16, borderRadius: 16, background: 'var(--bg-glass)', marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>Digital Receipt</div>
            <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>{attendance.menuItemName}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 13, color: 'var(--text-muted)' }}>
              <span>{attendance.mealType}</span>
              <span>{attendance.consumptionStatus}</span>
              <span>{new Date(attendance.markedAt).toLocaleString()}</span>
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--accent-light)' }}>
              Receipt: {attendance.receiptCode}
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Rate this meal</label>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((value) => (
                  <span
                    key={value}
                    className={`star ${value <= rating ? 'filled' : 'empty'}`}
                    onClick={() => setRating(value)}
                  >
                    *
                  </span>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Comment</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Tell the owner what worked well or what should improve."
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Maybe later
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
