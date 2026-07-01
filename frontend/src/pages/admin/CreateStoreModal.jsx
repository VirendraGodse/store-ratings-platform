import { useEffect, useState } from 'react';
import api from '../../api/client';

const CreateStoreModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadOwners = async () => {
      try {
        const res = await api.get('/users', { params: { role: 'STORE_OWNER' } });
        setOwners(res.data.users);
      } catch (err) {
        // non-fatal
      }
    };
    loadOwners();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Store name is required');
    setSubmitting(true);
    try {
      const payload = { ...form, ownerId: form.ownerId || undefined };
      await api.post('/stores', payload);
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create store.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <h3>Register a new store</h3>
        {error && <div className="banner banner-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Store name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="email">Store email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="address">Address</label>
            <textarea id="address" name="address" rows={2} value={form.address} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="ownerId">Store owner (optional)</label>
            <select id="ownerId" name="ownerId" value={form.ownerId} onChange={handleChange}>
              <option value="">No owner linked yet</option>
              {owners.map((o) => (
                <option key={o.id} value={o.id}>{o.name} — {o.email}</option>
              ))}
            </select>
            <div className="hint">Only users with the Store Owner role appear here. Add one from the Users page first if needed.</div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-amber" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateStoreModal;
