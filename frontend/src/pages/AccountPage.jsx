import { useState } from 'react';
import AppLayout from '../components/AppLayout';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { validatePassword } from '../utils/validators';

const AccountPage = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const pwErr = validatePassword(form.newPassword);
    if (pwErr) {
      setError(pwErr);
      return;
    }

    setSubmitting(true);
    try {
      await api.put('/auth/update-password', form);
      setSuccess('Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="topbar">
        <div>
          <span className="eyebrow">Account</span>
          <h1>Profile &amp; security</h1>
          <p className="desc">Review your account details and change your password.</p>
        </div>
      </div>

      <div className="panel" style={{ padding: 24, maxWidth: 460, marginBottom: 22 }}>
        <h3 style={{ marginBottom: 14 }}>Your details</h3>
        <div style={{ fontSize: 14, lineHeight: 1.9, color: 'var(--slate)' }}>
          <div><strong style={{ color: 'var(--ink)' }}>Name:</strong> {user?.name}</div>
          <div><strong style={{ color: 'var(--ink)' }}>Email:</strong> {user?.email}</div>
          <div><strong style={{ color: 'var(--ink)' }}>Address:</strong> {user?.address || '—'}</div>
          <div><strong style={{ color: 'var(--ink)' }}>Role:</strong> {user?.role}</div>
        </div>
      </div>

      <div className="panel" style={{ padding: 24, maxWidth: 420 }}>
        <h3 style={{ marginBottom: 18 }}>Change password</h3>
        {error && <div className="banner banner-error">{error}</div>}
        {success && <div className="banner banner-success">{success}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="currentPassword">Current password</label>
            <input id="currentPassword" name="currentPassword" type="password" value={form.currentPassword} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="newPassword">New password</label>
            <input id="newPassword" name="newPassword" type="password" value={form.newPassword} onChange={handleChange} required />
            <div className="hint">8–16 characters, at least one uppercase letter and one special character</div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </div>
    </AppLayout>
  );
};

export default AccountPage;
