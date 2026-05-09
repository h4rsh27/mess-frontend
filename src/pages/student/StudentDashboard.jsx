import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  bookMeal,
  cancelMeal,
  getAttendanceHistory,
  getMyBill,
  getMyComplaints,
  getTodayMealStatuses,
  getWallet,
  markAttendance,
  submitFeedback,
  syncAttendance,
} from '../../api';
import QrScannerModal from '../../components/QrScannerModal';
import MealFeedbackModal from '../../components/MealFeedbackModal';
import { clearOfflineScans, queueOfflineScan, readOfflineScans } from '../../utils/offlineScans';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [mealStatuses, setMealStatuses] = useState([]);
  const [bill, setBill] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [scanTarget, setScanTarget] = useState(null);
  const [feedbackAttendance, setFeedbackAttendance] = useState(null);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, [user]);

  useEffect(() => {
    const syncQueued = async () => {
      const queuedScans = readOfflineScans();
      if (!queuedScans.length || !navigator.onLine) {
        return;
      }

      try {
        await syncAttendance(queuedScans);
        clearOfflineScans();
        toast.success('Offline meal scans synced successfully.');
        loadDashboard();
      } catch {
        toast.error('Offline scan sync failed. We will retry when you are online again.');
      }
    };

    syncQueued();
    window.addEventListener('online', syncQueued);
    return () => window.removeEventListener('online', syncQueued);
  }, []);

  const loadDashboard = async () => {
    if (!user?.messId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [attendanceRes, complaintsRes, statusRes, billRes, walletRes] = await Promise.all([
        getAttendanceHistory().catch(() => ({ data: { data: [] } })),
        getMyComplaints().catch(() => ({ data: { data: [] } })),
        getTodayMealStatuses().catch(() => ({ data: { data: [] } })),
        user?.planType === 'DAILY' ? Promise.resolve(null) : getMyBill().catch(() => null),
        user?.planType === 'DAILY' ? getWallet().catch(() => null) : Promise.resolve(null),
      ]);

      setAttendance(attendanceRes?.data?.data || []);
      setComplaints(complaintsRes?.data?.data || []);
      setMealStatuses(statusRes?.data?.data || []);
      setBill(billRes?.data?.data || null);
      setWallet(walletRes?.data?.data || null);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (meal) => {
    try {
      await bookMeal({
        menuItemId: meal.menuItemId,
        mealType: meal.mealType,
        date: new Date().toISOString().split('T')[0],
      });
      toast.success('Meal booked successfully.');
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to book this meal.');
    }
  };

  const handleCancel = async (meal) => {
    try {
      await cancelMeal(meal.menuItemId, new Date().toISOString().split('T')[0]);
      toast.success(user?.planType === 'DAILY' ? 'Meal cancelled and refunded.' : 'Meal opt-out saved.');
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to cancel this meal.');
    }
  };

  const handleScanSuccess = async (decodedText) => {
    setShowScanner(false);
    if (!scanTarget) {
      return;
    }

    const payload = {
      menuItemId: scanTarget.menuItemId,
      mealType: scanTarget.mealType,
      method: 'QR',
      qrToken: decodedText,
    };

    if (!navigator.onLine) {
      queueOfflineScan(payload);
      toast.success('Scan stored offline. It will sync automatically when the network returns.');
      return;
    }

    toast.loading('Validating QR and consuming meal...', { id: 'meal-scan' });
    try {
      const response = await markAttendance(payload);
      const consumedAttendance = response.data.data;
      toast.success('Meal consumed successfully.', { id: 'meal-scan' });
      if (consumedAttendance?.feedbackPending) {
        setFeedbackAttendance(consumedAttendance);
      }
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid or expired QR code.', { id: 'meal-scan' });
    }
  };

  const handleFeedbackSubmit = async (feedbackPayload) => {
    setFeedbackSubmitting(true);
    try {
      await submitFeedback(feedbackPayload);
      toast.success('Thanks for the feedback.');
      setFeedbackAttendance(null);
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save feedback.');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const scannableMeals = mealStatuses.filter((meal) => meal.canScan);
  const pendingActionMeals = mealStatuses.filter((meal) => meal.canBook || meal.canCancel || meal.canScan);
  const thisMonthMeals = attendance.filter((entry) => {
    const date = new Date(entry.date);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;
  const openComplaints = complaints.filter((complaint) => complaint.status === 'OPEN').length;

  if (loading) {
    return <div className="loading-center"><div className="spinner" /></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 className="page-title">Student Command Center</h1>
        <p className="page-subtitle">
          {user?.approvalStatus === 'APPROVED'
            ? `${user?.planType} plan active. Scan the live QR to consume each meal.`
            : 'Join and get approved by a mess owner to start using meal services.'}
        </p>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <button
          className="btn btn-primary"
          style={{ flex: 1, minWidth: 220, padding: 16, fontSize: '1rem' }}
          onClick={() => {
            if (!scannableMeals.length) {
              toast('No active meal is ready for scanning right now.');
              return;
            }
            setScanTarget(scannableMeals[0]);
            setShowScanner(true);
          }}
        >
          Scan Active Meal QR
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">M</div>
          <div>
            <div className="stat-value">{thisMonthMeals}</div>
            <div className="stat-label">Meals Consumed</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">A</div>
          <div>
            <div className="stat-value">{pendingActionMeals.length}</div>
            <div className="stat-label">Meals Requiring Action</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">{user?.planType === 'DAILY' ? 'W' : 'B'}</div>
          <div>
            <div className="stat-value" style={{ fontSize: 22 }}>
              {user?.planType === 'DAILY'
                ? `Rs ${Number(wallet?.balance || 0).toLocaleString()}`
                : bill
                  ? `Rs ${Number(bill.amount || 0).toLocaleString()}`
                  : '--'}
            </div>
            <div className="stat-label">{user?.planType === 'DAILY' ? 'Wallet Balance' : 'Current Bill'}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">C</div>
          <div>
            <div className="stat-value">{openComplaints}</div>
            <div className="stat-label">Open Complaints</div>
          </div>
        </div>
      </div>

      <QrScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onScanSuccess={handleScanSuccess}
      />

      <MealFeedbackModal
        attendance={feedbackAttendance}
        onSubmit={handleFeedbackSubmit}
        onClose={() => setFeedbackAttendance(null)}
        submitting={feedbackSubmitting}
      />

      {mealStatuses.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Today's Meal Flow</h2>
          <div className="menu-grid">
            {mealStatuses.map((meal) => (
              <div key={meal.menuItemId} className="menu-card" style={{ borderLeft: '3px solid var(--accent)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{meal.menuItemName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{meal.mealType}</div>
                  </div>
                  <span className={`badge badge-${meal.statusLabel.toLowerCase().replace('_', '-')}`}>
                    {meal.statusLabel}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Countdown: {formatCountdown(meal.countdownSeconds)}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {meal.canBook && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleBook(meal)}>
                      {user?.planType === 'DAILY' ? 'Book' : 'Opt back in'}
                    </button>
                  )}
                  {meal.canCancel && (
                    <button className="btn btn-outline btn-sm" onClick={() => handleCancel(meal)}>
                      {user?.planType === 'DAILY' ? 'Cancel' : 'Opt out'}
                    </button>
                  )}
                  {meal.canScan && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setScanTarget(meal);
                        setShowScanner(true);
                      }}
                    >
                      Scan QR
                    </button>
                  )}
                  {meal.feedbackPending && (
                    <span className="badge badge-purple">Feedback pending</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {attendance.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Recent Meal Receipts</h2>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Meal</th>
                  <th>Item</th>
                  <th>Receipt</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.slice(0, 6).map((entry) => (
                  <tr key={entry.id}>
                    <td>{new Date(entry.markedAt || entry.date).toLocaleString()}</td>
                    <td>{entry.mealType}</td>
                    <td>{entry.menuItemName}</td>
                    <td>{entry.receiptCode || '--'}</td>
                    <td>{entry.consumptionStatus || 'CONSUMED'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!user?.messId && (
        <div className="card" style={{ textAlign: 'center', padding: '32px 16px' }}>
          <h3 style={{ marginBottom: 8 }}>You have not joined a mess yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Browse available messes, submit a join request, and come back once the owner approves it.
          </p>
          <a href="/student/messes" className="btn btn-primary">Browse messes</a>
        </div>
      )}
    </div>
  );
}

function formatCountdown(totalSeconds = 0) {
  const seconds = Math.max(0, totalSeconds || 0);
  const hours = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const remainder = String(seconds % 60).padStart(2, '0');
  return `${hours}:${minutes}:${remainder}`;
}
