import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import api from '../../api/client';

const ROLE_LABEL = { ADMIN: 'System administrator', USER: 'Normal user', STORE_OWNER: 'Store owner' };

const AdminUserDetail = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${id}`);
        setUser(res.data.user);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load user.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  return (
    <AppLayout>
      <div className="topbar">
        <div>
          <span className="eyebrow">User profile</span>
          <h1>{loading ? 'Loading…' : user?.name || 'User'}</h1>
        </div>
        <Link to="/admin/users" className="btn btn-ghost">← Back to users</Link>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {!loading && user && (
        <div className="panel" style={{ padding: 26, maxWidth: 520 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <span className={`role-badge role-${user.role}`}>{ROLE_LABEL[user.role]}</span>
            {user.role === 'STORE_OWNER' && user.rating && (
              <span className="rating-pill"><span className="star">★</span>{user.rating} average</span>
            )}
          </div>

          <dl style={{ display: 'grid', gridTemplateColumns: '120px 1fr', rowGap: 14, fontSize: 14 }}>
            <dt style={{ color: 'var(--slate)' }}>Name</dt>
            <dd style={{ margin: 0 }}>{user.name}</dd>
            <dt style={{ color: 'var(--slate)' }}>Email</dt>
            <dd style={{ margin: 0 }}>{user.email}</dd>
            <dt style={{ color: 'var(--slate)' }}>Address</dt>
            <dd style={{ margin: 0 }}>{user.address || '—'}</dd>
            {user.store && (
              <>
                <dt style={{ color: 'var(--slate)' }}>Store</dt>
                <dd style={{ margin: 0 }}>{user.store.name}</dd>
              </>
            )}
          </dl>
        </div>
      )}
    </AppLayout>
  );
};

export default AdminUserDetail;
