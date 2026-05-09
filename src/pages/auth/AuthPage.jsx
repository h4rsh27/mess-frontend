import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login, register } from '../../api';
import { useAuth } from '../../context/AuthContext';

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'ROLE_STUDENT',
    planType: 'MONTHLY',
    subscriptionPreference: 'VEG',
    phone: '',
  });

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await login(loginForm);
      const data = response.data.data;
      loginUser(data);
      toast.success(`Welcome back, ${data.name}!`);
      if (data.role === 'ROLE_OWNER') {
        navigate('/owner');
      } else if (data.role === 'ROLE_SUPER_ADMIN') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const payload = { ...regForm };
      if (regForm.role !== 'ROLE_STUDENT') {
        delete payload.planType;
        delete payload.subscriptionPreference;
      }
      const response = await register(payload);
      const data = response.data.data;
      loginUser(data);
      toast.success('Account created successfully.');
      navigate(data.role === 'ROLE_OWNER' ? '/owner' : '/student');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-panel auth-panel-info">
        <div className="auth-brand-mark">SM</div>
        <h1 className="gradient-text" style={{ fontSize: 34, marginBottom: 10 }}>SmartMess</h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 420, marginBottom: 26 }}>
          Production-style mess automation with real bookings, secure QR attendance, wallet billing, meal analytics, and transparent student tracking.
        </p>
        <div className="auth-feature-list">
          <AuthFeature title="Daily users" text="Prepaid wallet, cutoff-based booking, no-show tracking." />
          <AuthFeature title="Monthly users" text="Scan-only consumption, opt-out support, automated billing." />
          <AuthFeature title="Owners" text="Live expected vs actual meals, waste visibility, rotating QR." />
        </div>
      </div>

      <div className="auth-panel auth-panel-form">
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div className="auth-icon-badge">🍱</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>
            {tab === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            {tab === 'login' ? 'Continue into your mess workspace' : 'Choose your role, plan, and food preference'}
          </p>
        </div>

        <div className="auth-tab-row">
          {['login', 'register'].map((value) => (
            <button
              key={value}
              type="button"
              className={`auth-tab-button${tab === value ? ' active' : ''}`}
              onClick={() => setTab(value)}
            >
              {value === 'login' ? 'Login' : 'Register'}
            </button>
          ))}
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={loginForm.email}
                onChange={(event) => setLoginForm((previous) => ({ ...previous, email: event.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Enter your password"
                value={loginForm.password}
                onChange={(event) => setLoginForm((previous) => ({ ...previous, password: event.target.value }))}
                required
              />
            </div>
            <button className="btn btn-primary btn-lg" type="submit" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                placeholder="John Doe"
                value={regForm.name}
                onChange={(event) => setRegForm((previous) => ({ ...previous, name: event.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={regForm.email}
                onChange={(event) => setRegForm((previous) => ({ ...previous, email: event.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Minimum 6 characters"
                value={regForm.password}
                onChange={(event) => setRegForm((previous) => ({ ...previous, password: event.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                className="form-input"
                placeholder="+91 98765 43210"
                value={regForm.phone}
                onChange={(event) => setRegForm((previous) => ({ ...previous, phone: event.target.value }))}
              />
            </div>

            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 0 }}>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="form-input"
                  value={regForm.role}
                  onChange={(event) => setRegForm((previous) => ({ ...previous, role: event.target.value }))}
                >
                  <option value="ROLE_STUDENT">Student</option>
                  <option value="ROLE_OWNER">Mess Owner</option>
                </select>
              </div>
              {regForm.role === 'ROLE_STUDENT' && (
                <div className="form-group">
                  <label className="form-label">Plan</label>
                  <select
                    className="form-input"
                    value={regForm.planType}
                    onChange={(event) => setRegForm((previous) => ({ ...previous, planType: event.target.value }))}
                  >
                    <option value="MONTHLY">Monthly</option>
                    <option value="DAILY">Daily</option>
                    <option value="WEEKLY">Weekly</option>
                  </select>
                </div>
              )}
            </div>

            {regForm.role === 'ROLE_STUDENT' && (
              <div className="form-group">
                <label className="form-label">Food Preference</label>
                <div className="preference-grid">
                  {[
                    { value: 'VEG', label: 'Veg', hint: 'Vegetarian preference for subscription flow' },
                    { value: 'NON_VEG', label: 'Non-Veg', hint: 'Non-vegetarian preference for subscription flow' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`preference-card${regForm.subscriptionPreference === option.value ? ' active' : ''}`}
                      onClick={() => setRegForm((previous) => ({ ...previous, subscriptionPreference: option.value }))}
                    >
                      <span style={{ fontWeight: 700 }}>{option.label}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{option.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button className="btn btn-primary btn-lg" type="submit" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function AuthFeature({ title, text }) {
  return (
    <div className="auth-feature-card">
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{text}</div>
    </div>
  );
}
