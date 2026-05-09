import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import toast from 'react-hot-toast';
import { createMess, getAnalytics, getMyMess } from '../../api';

export default function OwnerDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mess, setMess] = useState(null);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
    monthlyPrice: 3000,
    dailyPrice: 150,
  });

  useEffect(() => {
    loadDashboard();
    const interval = window.setInterval(loadDashboard, 60000);
    return () => window.clearInterval(interval);
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const messRes = await getMyMess();
      setMess(messRes.data.data);
      const analyticsRes = await getAnalytics();
      setAnalytics(analyticsRes.data.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setMess(null);
      } else {
        toast.error('Failed to load owner dashboard.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMess = async (event) => {
    event.preventDefault();
    setCreating(true);
    try {
      await createMess(formData);
      toast.success('Mess profile created successfully.');
      loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to create mess profile.');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <div className="loading-center"><div className="spinner" /></div>;
  }

  if (!mess) {
    return (
      <div style={{ maxWidth: 620, margin: '20px auto' }}>
        <div className="card" style={{ padding: '2rem' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Create your mess profile</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>
            Configure pricing and identity first. Once the mess exists, the live analytics and QR operations will unlock automatically.
          </p>
          <form onSubmit={handleCreateMess} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Mess name</label>
              <input className="form-input" required value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" required value={formData.location} onChange={(event) => setFormData({ ...formData, location: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows="3" value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })} />
            </div>
            <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Monthly price</label>
                <input type="number" className="form-input" value={formData.monthlyPrice} onChange={(event) => setFormData({ ...formData, monthlyPrice: Number(event.target.value) })} />
              </div>
              <div className="form-group">
                <label className="form-label">Daily price</label>
                <input type="number" className="form-input" value={formData.dailyPrice} onChange={(event) => setFormData({ ...formData, dailyPrice: Number(event.target.value) })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create mess'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentMeal = analytics?.currentMealStats;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{mess.name} Operations Dashboard</h1>
          <p className="page-subtitle">{mess.location} - live bookings, scans, cancellations, waste, and prediction in one place.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">S</div>
          <div>
            <div className="stat-value">{analytics?.totalStudents || 0}</div>
            <div className="stat-label">Total Students</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">Q</div>
          <div>
            <div className="stat-value">{analytics?.todayAttendance || 0}</div>
            <div className="stat-label">Live Scans Today</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">M</div>
          <div>
            <div className="stat-value">{analytics?.monthlyUsers || 0}</div>
            <div className="stat-label">Monthly Users</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">D</div>
          <div>
            <div className="stat-value">{analytics?.dailyUsers || 0}</div>
            <div className="stat-label">Daily Users</div>
          </div>
        </div>
      </div>

      {currentMeal && (
        <div className="card" style={{ marginBottom: 24, border: '2px solid var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>Current meal: {currentMeal.mealType}</h2>
              <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                {currentMeal.mealName} | QR valid until {currentMeal.qrValidUntil ? new Date(currentMeal.qrValidUntil).toLocaleTimeString() : '--'}
              </p>
            </div>
            <div className="badge badge-success" style={{ padding: '8px 16px' }}>
              Live scanned: {currentMeal.actualScanned}
            </div>
          </div>

          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
            <LiveMetric title="Daily bookings" value={currentMeal.dailyBookings} />
            <LiveMetric title="Subscription active" value={currentMeal.monthlyActive} />
            <LiveMetric title="Cancellations" value={currentMeal.monthlyCancelled} />
            <LiveMetric title="Expected plates" value={currentMeal.expectedCount} highlight />
            <LiveMetric title="Predicted demand" value={currentMeal.predictedCount} />
            <LiveMetric title="No-shows" value={currentMeal.noShows} />
            <LiveMetric title="Waste" value={currentMeal.foodWaste} />
          </div>
        </div>
      )}

      {analytics?.alerts?.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Operational Alerts</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {analytics.alerts.map((alert, index) => (
              <div key={`${alert.type}-${index}`} style={{ padding: 14, borderRadius: 14, background: 'var(--bg-glass)' }}>
                <div style={{ fontWeight: 700 }}>{alert.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{alert.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {analytics?.mealBreakdown?.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Today by Meal Slot</h2>
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Meal</th>
                  <th>Daily Bookings</th>
                  <th>Monthly Active</th>
                  <th>Cancellations</th>
                  <th>Expected</th>
                  <th>Scanned</th>
                  <th>No-show</th>
                  <th>Waste</th>
                  <th>Predicted</th>
                </tr>
              </thead>
              <tbody>
                {analytics.mealBreakdown.map((meal) => (
                  <tr key={`${meal.mealType}-${meal.mealName}`}>
                    <td>{meal.mealType} - {meal.mealName}</td>
                    <td>{meal.dailyBookings}</td>
                    <td>{meal.monthlyActive}</td>
                    <td>{meal.monthlyCancellations}</td>
                    <td>{meal.expectedCount}</td>
                    <td>{meal.actualScanned}</td>
                    <td>{meal.noShows}</td>
                    <td>{meal.foodWaste}</td>
                    <td>{meal.predictedCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, marginBottom: 24 }}>
        <div className="chart-container" style={{ marginBottom: 0 }}>
          <h2 className="chart-title">Attendance Trend</h2>
          <div style={{ height: 300 }}>
            {analytics?.attendanceTrend?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.attendanceTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  <Line type="monotone" dataKey="count" stroke="var(--accent)" strokeWidth={3} dot={{ fill: 'var(--accent-dark)' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 100 }}>No attendance data yet.</p>}
          </div>
        </div>

        <div className="chart-container" style={{ marginBottom: 0 }}>
          <h2 className="chart-title">Revenue Trend</h2>
          <div style={{ height: 300 }}>
            {analytics?.revenueGraph?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.revenueGraph}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                  <Bar dataKey="revenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 100 }}>No revenue data yet.</p>}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Top Rated Food</h2>
          {analytics?.topFoods?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {analytics.topFoods.map((food, index) => (
                <div key={`${food.itemName}-${index}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{food.itemName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{food.totalFeedbacks} reviews</div>
                  </div>
                  <div style={{ fontWeight: 700 }}>{food.avgRating.toFixed(1)}</div>
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--text-muted)' }}>No ratings yet.</p>}
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Waste Snapshot</h2>
          {analytics?.wastageData?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {analytics.wastageData.map((entry, index) => (
                <div key={`${entry.itemName}-${index}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{entry.itemName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{entry.date}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div>{entry.estimatedWastage} wasted</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Consumed {entry.actualConsumed}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--text-muted)' }}>No waste data yet.</p>}
        </div>
      </div>
    </div>
  );
}

function LiveMetric({ title, value, highlight = false }) {
  return (
    <div style={{
      textAlign: 'center',
      padding: 12,
      borderRadius: 12,
      background: highlight ? 'var(--accent)' : 'var(--bg-glass)',
      color: highlight ? '#fff' : 'inherit',
    }}>
      <div style={{ fontSize: 24, fontWeight: 800 }}>{value}</div>
      <div style={{ fontSize: 12, opacity: 0.85 }}>{title}</div>
    </div>
  );
}
