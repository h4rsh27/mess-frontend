import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  getMyBill,
  getMyPaymentHistory,
  getWallet,
  getWalletTransactions,
  topUpWallet,
} from '../../api';

export default function StudentBilling() {
  const { user } = useAuth();
  const [bill, setBill] = useState(null);
  const [history, setHistory] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [walletTransactions, setWalletTransactions] = useState([]);
  const [topUpAmount, setTopUpAmount] = useState('500');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadBilling();
  }, [user]);

  const loadBilling = async () => {
    setLoading(true);
    try {
      if (user?.planType === 'DAILY') {
        const [walletRes, walletTxRes] = await Promise.all([
          getWallet().catch(() => null),
          getWalletTransactions().catch(() => ({ data: { data: [] } })),
        ]);
        setWallet(walletRes?.data?.data || null);
        setWalletTransactions(walletTxRes?.data?.data || []);
      } else {
        const [billRes, historyRes] = await Promise.all([
          getMyBill().catch(() => null),
          getMyPaymentHistory().catch(() => ({ data: { data: [] } })),
        ]);
        setBill(billRes?.data?.data || null);
        setHistory(historyRes?.data?.data || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTopUp = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await topUpWallet({ amount: Number(topUpAmount), reference: 'Student self top-up' });
      toast.success('Wallet topped up successfully.');
      loadBilling();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to top up wallet.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading-center"><div className="spinner" /></div>;
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  if (user?.planType === 'DAILY') {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Daily Wallet</h1>
            <p className="page-subtitle">Daily bookings deduct from your prepaid wallet and cancellations refund automatically.</p>
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, rgba(34,197,94,0.15), rgba(59,130,246,0.12))',
          border: '1px solid var(--border-accent)',
          borderRadius: 'var(--radius-xl)',
          padding: 28,
          marginBottom: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 20,
          flexWrap: 'wrap',
        }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Available balance</div>
            <div style={{ fontSize: 40, fontWeight: 800 }}>Rs {Number(wallet?.balance || 0).toLocaleString()}</div>
            <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-muted)' }}>
              Low-balance alert threshold: Rs {Number(wallet?.lowBalanceThreshold || 0).toLocaleString()}
            </div>
          </div>
          <form onSubmit={handleTopUp} style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Top-up amount</label>
              <input
                type="number"
                className="form-input"
                min="1"
                value={topUpAmount}
                onChange={(event) => setTopUpAmount(event.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Processing...' : 'Top up wallet'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent wallet activity</h2>
          {walletTransactions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No wallet activity yet.</p>
          ) : (
            <div className="table-container" style={{ border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Balance After</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {walletTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>{new Date(transaction.createdAt).toLocaleString()}</td>
                      <td>{transaction.type}</td>
                      <td>Rs {Number(transaction.amount).toLocaleString()}</td>
                      <td>Rs {Number(transaction.balanceAfter).toLocaleString()}</td>
                      <td>{transaction.description || '--'}</td>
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Subscription Billing</h1>
          <p className="page-subtitle">Monthly and weekly plans are billed automatically with your meal summary.</p>
        </div>
      </div>

      {bill ? (
        <div style={{
          background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.1))',
          border: '1px solid var(--border-accent)',
          borderRadius: 'var(--radius-xl)',
          padding: 32,
          marginBottom: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
              Current bill - {months[bill.month - 1]} {bill.year}
            </div>
            <div style={{ fontSize: 40, fontWeight: 800 }}>
              Rs {Number(bill.amount).toLocaleString()}
            </div>
            <div style={{ marginTop: 8, fontSize: 14, color: 'var(--text-muted)' }}>
              {bill.messName} - {bill.planType} plan
            </div>
            {bill.notes && (
              <div style={{ marginTop: 10, fontSize: 13, color: 'var(--text-muted)' }}>{bill.notes}</div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`badge badge-${bill.status.toLowerCase()}`} style={{ fontSize: 14, padding: '6px 16px' }}>
              {bill.status}
            </span>
            {bill.paidAt && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                Paid on {new Date(bill.paidAt).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', marginBottom: 24 }}>
          <p style={{ color: 'var(--text-muted)' }}>No subscription bill generated for this month yet.</p>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Payment History</h2>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0' }}>No payment history yet.</p>
        ) : (
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Mess</th>
                  <th>Amount</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {history.map((payment) => (
                  <tr key={payment.id}>
                    <td>{months[payment.month - 1]} {payment.year}</td>
                    <td>{payment.messName}</td>
                    <td>Rs {Number(payment.amount).toLocaleString()}</td>
                    <td>{payment.planType}</td>
                    <td>{payment.status}</td>
                    <td>{payment.notes || '--'}</td>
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
