import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { validateName, validateEmail, validateAddress, validatePassword } from '../utils/validators';

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const next = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
      password: validatePassword(form.password),
    };
    setErrors(next);
    return Object.values(next).every((v) => !v);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.post('/auth/signup', form);
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Signup failed. Please try again.');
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
          <h1>Tell stores what you really think.</h1>
          <p>
            Create a free account to browse the store directory, leave honest
            1–5 ratings, and update them any time your opinion changes.
          </p>
        </div>
        <div />
      </div>

      <div className="auth-main">
        <div className="auth-card">
          <h2>Create your account</h2>
          <span className="sub">Normal-user signup — store owners and admins are added by an administrator</span>

          {serverError && <div className="banner banner-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="Enter your full name (20–60 characters)" />
              {errors.name && <div className="error">{errors.name}</div>}
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
              {errors.email && <div className="error">{errors.email}</div>}
            </div>
            <div className="field">
              <label htmlFor="address">Address</label>
              <textarea id="address" name="address" rows={2} value={form.address} onChange={handleChange} placeholder="Street, city, state" />
              {errors.address && <div className="error">{errors.address}</div>}
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="8–16 chars, 1 uppercase, 1 special" />
              {errors.password ? (
                <div className="error">{errors.password}</div>
              ) : (
                <div className="hint">8–16 characters, at least one uppercase letter and one special character</div>
              )}
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <div className="auth-foot">
            Already registered? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
