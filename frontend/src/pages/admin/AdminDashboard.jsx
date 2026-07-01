import { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import api from '../../api/client';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/users/dashboard');
        setStats(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load dashboard stats.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const cards = stats
    ? [
        { label: 'Total users', value: stats.totalUsers, color: 'var(--brand)' },
        { label: 'Total stores', value: stats.totalStores, color: 'var(--amber)' },
        { label: 'Ratings submitted', value: stats.totalRatings, color: 'var(--good)' },
      ]
    : [];

  return (
    <AppLayout>
      <div className="topbar">
        <div>
          <span className="eyebrow">Control room</span>
          <h1>Platform overview</h1>
          <p className="desc">A live snapshot of the network: who's registered, who's listed, and how active ratings are.</p>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {loading ? (
        <div className="loading-row">Loading stats…</div>
      ) : (
        <div className="stat-grid">
          {cards.map((c) => (
            <div className="stat-card" key={c.label}>
              <div className="label">
                <span className="dot" style={{ background: c.color }} />
                {c.label}
              </div>
              <div className="value">{c.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="panel" style={{ padding: 24 }}>
        <h3 style={{ marginBottom: 10 }}>What you can do from here</h3>
        <p style={{ fontSize: 14, color: 'var(--slate)', lineHeight: 1.7 }}>
          Use <strong>Stores</strong> to register new stores and review their ratings, and{' '}
          <strong>Users</strong> to add normal users, store owners, or fellow administrators, and to
          inspect anyone's profile in detail.
        </p>
      </div>
    </AppLayout>
  );
};

export default AdminDashboard;
