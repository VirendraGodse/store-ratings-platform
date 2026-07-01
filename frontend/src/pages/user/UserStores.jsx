import { useEffect, useState, useCallback } from 'react';
import AppLayout from '../../components/AppLayout';
import StarPicker from '../../components/StarPicker';
import api from '../../api/client';

const UserStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters, sortBy, sortOrder: 'ASC' };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.get('/stores', { params });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load stores.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleRate = async (store, value) => {
    setSavingId(store.id);
    try {
      if (store.myRating) {
        await api.put(`/ratings/${store.id}`, { value });
      } else {
        await api.post(`/ratings/${store.id}`, { value });
      }
      setStores((prev) => prev.map((s) => (s.id === store.id ? { ...s, myRating: value } : s)));
      // Refresh in background to update average without full reload flicker
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save rating.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="topbar">
        <div>
          <span className="eyebrow">Directory</span>
          <h1>Browse stores</h1>
          <p className="desc">Search the catalog and tap a star to rate, or change a rating you've already given.</p>
        </div>
        <div className="filter-row">
          <input placeholder="Search by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
          <input placeholder="Search by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Sort: Name</option>
            <option value="rating">Sort: Rating</option>
          </select>
        </div>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      {loading ? (
        <div className="loading-row">Loading stores…</div>
      ) : stores.length === 0 ? (
        <div className="panel"><div className="empty-state">
          <div className="glyph">▣</div>
          <h4>No stores match your search</h4>
          <p>Try a different name or address.</p>
        </div></div>
      ) : (
        <div className="store-grid">
          {stores.map((s) => (
            <div className="store-card" key={s.id}>
              <h4>{s.name}</h4>
              <div className="addr">{s.address || 'No address on file'}</div>
              <div className="rating-row">
                <div className="rating-block">
                  <div className="label">Overall</div>
                  <div className="value">{s.avgRating ? `★ ${s.avgRating}` : '—'}</div>
                </div>
                <div className="rating-block" style={{ textAlign: 'right' }}>
                  <div className="label">{s.myRating ? 'Your rating' : 'Rate this store'}</div>
                  <StarPicker
                    value={s.myRating || 0}
                    disabled={savingId === s.id}
                    onChange={(v) => handleRate(s, v)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default UserStores;
