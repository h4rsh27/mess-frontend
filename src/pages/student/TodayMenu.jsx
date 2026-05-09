import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  bookMeal,
  cancelMeal,
  getTodayMealStatuses,
  markAttendance,
  submitFeedback,
  syncAttendance,
} from '../../api';
import MealFeedbackModal from '../../components/MealFeedbackModal';
import QrScannerModal from '../../components/QrScannerModal';
import { clearOfflineScans, queueOfflineScan, readOfflineScans } from '../../utils/offlineScans';

const ORDER = ['BREAKFAST', 'LUNCH', 'SNACKS', 'DINNER'];

export default function TodayMenu() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [mealStatuses, setMealStatuses] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [scanTarget, setScanTarget] = useState(null);
  const [feedbackAttendance, setFeedbackAttendance] = useState(null);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    loadStatuses();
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
        toast.success('Queued scans synced.');
        loadStatuses();
      } catch {
        toast.error('Unable to sync offline scans yet.');
      }
    };

    syncQueued();
    window.addEventListener('online', syncQueued);
    return () => window.removeEventListener('online', syncQueued);
  }, []);

  const loadStatuses = async () => {
    if (!user?.messId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await getTodayMealStatuses();
      setMealStatuses(response.data.data || []);
    } catch {
      toast.error('Failed to load today\'s meal status.');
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
      toast.success(user?.planType === 'DAILY' ? 'Meal booked.' : 'Meal restored.');
      loadStatuses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed.');
    }
  };

  const handleCancel = async (meal) => {
    try {
      await cancelMeal(meal.menuItemId, new Date().toISOString().split('T')[0]);
      toast.success(user?.planType === 'DAILY' ? 'Meal cancelled and refunded.' : 'Meal opt-out saved.');
      loadStatuses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cancellation failed.');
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
      toast.success('Scan captured offline. It will sync when you reconnect.');
      return;
    }

    try {
      const response = await markAttendance(payload);
      toast.success('Meal consumed.');
      if (response.data.data?.feedbackPending) {
        setFeedbackAttendance(response.data.data);
      }
      loadStatuses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to consume this meal.');
    }
  };

  const handleFeedbackSubmit = async (payload) => {
    setSubmittingFeedback(true);
    try {
      await submitFeedback(payload);
      toast.success('Feedback saved.');
      setFeedbackAttendance(null);
      loadStatuses();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Feedback failed.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) {
    return <div className="loading-center"><div className="spinner" /></div>;
  }

  const groupedMeals = ORDER.reduce((accumulator, mealType) => {
    const matchingMeals = mealStatuses.filter((meal) => meal.mealType === mealType);
    if (matchingMeals.length) {
      accumulator[mealType] = matchingMeals;
    }
    return accumulator;
  }, {});

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Today's Meal Flow</h1>
          <p className="page-subtitle">
            {user?.planType === 'DAILY'
              ? 'Book before cutoff, then scan the live QR to consume your meal.'
              : 'No booking required. Scan the live QR when you eat, or cancel before cutoff if you will skip.'}
          </p>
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
        submitting={submittingFeedback}
      />

      {!user?.messId ? (
        <div className="empty-state"><h3>Join a mess first</h3></div>
      ) : Object.keys(groupedMeals).length === 0 ? (
        <div className="empty-state"><h3>No menu configured for today</h3></div>
      ) : (
        Object.entries(groupedMeals).map(([mealType, meals]) => (
          <div key={mealType} style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>{mealType}</h2>
              <div style={{ height: 1, flex: 1, background: 'var(--border)' }} />
            </div>

            <div className="menu-grid">
              {meals.map((meal) => (
                <div key={meal.menuItemId} className="menu-card" style={{ borderLeft: '3px solid var(--accent)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{meal.menuItemName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Plan: {meal.planType}</div>
                    </div>
                    <span className={`badge badge-${meal.statusLabel.toLowerCase().replace('_', '-')}`}>
                      {meal.statusLabel}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                    <span>Cutoff: {new Date(meal.cutoffAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <span>QR until: {new Date(meal.qrActiveUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--accent-light)', marginBottom: 14 }}>
                    Countdown: {formatCountdown(meal.countdownSeconds)}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {meal.canBook && (
                      <button className="btn btn-primary btn-sm" onClick={() => handleBook(meal)}>
                        {user?.planType === 'DAILY' ? 'Book meal' : 'Opt back in'}
                      </button>
                    )}
                    {meal.canCancel && (
                      <button className="btn btn-outline btn-sm" onClick={() => handleCancel(meal)}>
                        {user?.planType === 'DAILY' ? 'Cancel meal' : 'Cancel for today'}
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
        ))
      )}
    </div>
  );
}

function formatCountdown(totalSeconds = 0) {
  const safeValue = Math.max(0, totalSeconds || 0);
  const hours = String(Math.floor(safeValue / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((safeValue % 3600) / 60)).padStart(2, '0');
  const seconds = String(safeValue % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}
