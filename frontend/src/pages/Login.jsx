import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-aside">
        <div className="brand-mark">
          <span className="brand-glyph">SR</span>
          StoreRatings
        </div>
        <div className="auth-pitch">
          <h1>The single ledger for how your stores are really doing.</h1>
          <p>
            One login, three workspaces. Administrators oversee the network, store
            owners watch their own scorecard, and customers rate what matters to them.
          </p>
          <div className="auth-stat-row">
            <div className="auth-stat">
              <div className="num">1–5</div>
              <div className="label">Rating scale</div>
            </div>
            <div className="auth-stat">
              <div className="num">3</div>
              <div className="label">Roles, one login</div>
            </div>
            <div className="auth-stat">
              <div className="num">Live</div>
              <div className="label">Store scorecards</div>
            </div>
          </div>
        </div>
        <div />
      </div>

      <div className="auth-main">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <span className="sub">Sign in to your StoreRatings account</span>

          {error && <div className="banner banner-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="auth-foot">
            New here? <Link to="/signup">Create a normal user account</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
