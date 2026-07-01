import { useEffect, useState } from 'react';
import AppLayout from '../../components/AppLayout';
import api from '../../api/client';

const OwnerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/stores/owner/dashboard');
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load your store dashboard.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <AppLayout>
      <div className="topbar">
        <div>
          <span className="eyebrow">Your store</span>
          <h1>{loading ? 'Loading…' : data?.store?.name || 'Dashboard'}</h1>
          <p className="desc">See how customers are rating your store and who has rated it.</p>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {!loading && data && (
        <>
          <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            <div className="stat-card">
              <div className="label"><span className="dot" style={{ background: 'var(--amber)' }} />Average rating</div>
              <div className="value">{data.averageRating ? `★ ${data.averageRating}` : '—'}</div>
            </div>
            <div className="stat-card">
              <div className="label"><span className="dot" style={{ background: 'var(--brand)' }} />Total ratings</div>
              <div className="value">{data.totalRatings}</div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><h3>Customers who rated your store</h3></div>
            {data.raters.length === 0 ? (
              <div className="empty-state">
                <div className="glyph">★</div>
                <h4>No ratings yet</h4>
                <p>Once customers rate your store, they'll appear here.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {data.raters.map((r) => (
                    <tr key={r.ratingId}>
                      <td>{r.user?.name}</td>
                      <td>{r.user?.email}</td>
                      <td>{r.user?.address || '—'}</td>
                      <td><span className="rating-pill"><span className="star">★</span>{r.value}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </AppLayout>
  );
};

export default OwnerDashboard;
