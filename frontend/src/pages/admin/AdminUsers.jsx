import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/AppLayout';
import SortableHeader from '../../components/SortableHeader';
import CreateUserModal from './CreateUserModal';
import api from '../../api/client';

const ROLE_LABEL = { ADMIN: 'Admin', USER: 'User', STORE_OWNER: 'Store owner' };

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.get('/users', { params });
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load users.');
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
          <h1>Users</h1>
          <p className="desc">Every normal user, store owner, and administrator on the platform.</p>
        </div>
        <button className="btn btn-amber" onClick={() => setShowCreate(true)}>+ Add user</button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>All accounts ({users.length})</h3>
          <div className="filter-row">
            <input placeholder="Filter by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} />
            <input placeholder="Filter by email" value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })} />
            <input placeholder="Filter by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
            <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
              <option value="">All roles</option>
              <option value="USER">Normal user</option>
              <option value="STORE_OWNER">Store owner</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
        </div>

        {error && <div style={{ padding: '0 22px' }}><div className="banner banner-error">{error}</div></div>}

        {loading ? (
          <div className="loading-row">Loading users…</div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="glyph">◎</div>
            <h4>No users match these filters</h4>
            <p>Try clearing a filter or add a new user to get started.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <SortableHeader field="name" label="Name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                <SortableHeader field="email" label="Email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                <SortableHeader field="address" label="Address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                <SortableHeader field="role" label="Role" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.address || '—'}</td>
                  <td><span className={`role-badge role-${u.role}`}>{ROLE_LABEL[u.role]}</span></td>
                  <td><Link to={`/admin/users/${u.id}`} className="btn btn-ghost btn-sm">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <CreateUserModal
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

export default AdminUsers;
