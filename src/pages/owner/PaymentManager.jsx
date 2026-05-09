import { useState, useEffect } from 'react';
import { getPaymentSummary, getMessPayments, markPaid, generateBills } from '../../api';
import toast from 'react-hot-toast';

export default function PaymentManager() {
  const [summary, setSummary] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [marking, setMarking] = useState(null);
  const [txId, setTxId] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([ getPaymentSummary(), getMessPayments() ])
      .then(([sumRes, payRes]) => {
        setSummary(sumRes.data.data);
        setPayments(payRes.data.data || []);
      })
      .catch((error) => {
        console.error(error);
        if (error.response?.status === 404) {
          toast.error('Please setup your mess profile first in the Dashboard.');
        } else {
          toast.error('Failed to load payments');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  const handleGenerate = async () => {
    if (!window.confirm('Generate bills for all approved students for this month?')) return;
    setGenerating(true);
    try {
      await generateBills();
      toast.success('Bills generated successfully');
      loadData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate bills');
    } finally {
      setGenerating(false);
    }
  };

  const handleMarkPaid = async (id) => {
    setMarking(id);
    try {
      await markPaid(id, txId);
      toast.success('Payment marked as paid');
      setTxId('');
      loadData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update payment');
    } finally {
      setMarking(null);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payment Management 💰</h1>
          <p className="page-subtitle">Track revenue and mark student payments</p>
        </div>
        <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
          {generating ? '⏳ Generating...' : '🧾 Generate Monthly Bills'}
        </button>
      </div>

      {summary && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon green">💵</div>
            <div>
              <div className="stat-value">₹{Number(summary.totalRevenue).toLocaleString()}</div>
              <div className="stat-label">Collected Revenue</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">⏳</div>
            <div>
              <div className="stat-value">₹{Number(summary.pendingRevenue).toLocaleString()}</div>
              <div className="stat-label">Pending Dues</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">👥</div>
            <div>
              <div className="stat-value">{summary.paidCount} / {summary.totalStudents}</div>
              <div className="stat-label">Students Paid</div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Current Month Payments</h2>
        {payments.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No bills generated yet.</p> : (
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Paid On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.userName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.userEmail}</div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{Number(p.amount).toLocaleString()}</td>
                    <td><span className={`badge badge-${p.status.toLowerCase()}`}>{p.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.paidAt ? new Date(p.paidAt).toLocaleDateString() : '—'}</td>
                    <td>
                      {p.status !== 'PAID' ? (
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <input className="form-input" placeholder="Txn ID (opt)" style={{ width: 120, padding: '6px 10px' }}
                            value={marking === p.id ? txId : ''}
                            onChange={e => marking === p.id && setTxId(e.target.value)}
                            onFocus={() => setMarking(p.id)} />
                          <button className="btn btn-success btn-sm" onClick={() => handleMarkPaid(p.id)} disabled={marking === p.id && false}>
                            ✅ Mark Paid
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Txn: {p.transactionId || 'Cash/Manual'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
