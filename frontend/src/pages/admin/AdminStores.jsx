import { useEffect, useState, useCallback } from 'react';
import AppLayout from '../../components/AppLayout';
import SortableHeader from '../../components/SortableHeader';
import CreateStoreModal from './CreateStoreModal';
import api from '../../api/client';

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.get('/stores/admin', { params });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load stores.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
    else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  return (
    <AppLayout>
      <div className="topbar">
        <div>
          <span className="eyebrow">Directory</span>
          <h1>Stores</h1>
          <p className="desc">Every store registered on the platform, with its live average rating.</p>
        </div>
        <button className="btn btn-amber" onClick={() => setShowCreate(true)}>+ Add store</button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>All stores ({stores.length})</h3>
          <div className="filter-row">
            <input placeholder="Filter by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
            <input placeholder="Filter by email" value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
            <input placeholder="Filter by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
          </div>
        </div>

        {error && <div style={{ padding: '0 22px' }}><div className="banner banner-error">{error}</div></div>}

        {loading ? (
          <div className="loading-row">Loading stores…</div>
        ) : stores.length === 0 ? (
          <div className="empty-state">
            <div className="glyph">▣</div>
            <h4>No stores match these filters</h4>
            <p>Try clearing a filter or register a new store.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <SortableHeader field="name" label="Name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                <SortableHeader field="email" label="Email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                <SortableHeader field="address" label="Address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                <SortableHeader field="rating" label="Rating" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              </tr>
            </thead>
            <tbody>
              {stores.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.address || '—'}</td>
                  <td>
                    {s.avgRating ? (
                      <span className="rating-pill"><span className="star">★</span>{s.avgRating} <span style={{ color: 'var(--slate)', fontWeight: 400 }}>({s.ratingCount})</span></span>
                    ) : (
                      <span style={{ color: 'var(--slate)', fontSize: 13 }}>No ratings yet</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <CreateStoreModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            load();
          }}
        />
      )}
    </AppLayout>
  );
};

export default AdminStores;
