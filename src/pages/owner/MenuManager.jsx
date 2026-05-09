import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  createMenuItem,
  deleteMenuItem,
  generateQrDetails,
  getMyMess,
  getWeeklyMenu,
  updateMenuItem,
} from '../../api';

export default function MenuManager() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [messId, setMessId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    mealType: 'BREAKFAST',
    date: new Date().toISOString().split('T')[0],
    dayOfWeek: 1,
    preparedQuantity: '',
    description: '',
  });

  useEffect(() => {
    loadMenu();
  }, []);

  useEffect(() => {
    if (!qrCode?.item) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      refreshQr(qrCode.item);
    }, 90000);

    return () => window.clearInterval(interval);
  }, [qrCode?.item?.id]);

  const loadMenu = async () => {
    setLoading(true);
    try {
      let resolvedMessId = messId;
      if (!resolvedMessId) {
        const messRes = await getMyMess();
        resolvedMessId = messRes.data.data.id;
        setMessId(resolvedMessId);
      }

      const response = await getWeeklyMenu(resolvedMessId);
      setMenu(response.data.data || []);
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error('Please create your mess profile first from the dashboard.');
      } else {
        toast.error('Failed to load menu items.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        ...form,
        preparedQuantity: form.preparedQuantity ? Number(form.preparedQuantity) : null,
      };

      if (editingItem) {
        await updateMenuItem(editingItem.id, payload);
        toast.success('Meal updated.');
      } else {
        await createMenuItem(payload);
        toast.success('Meal added.');
      }
      setShowForm(false);
      setEditingItem(null);
      loadMenu();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save this menu item.');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      mealType: item.mealType,
      date: item.date || '',
      dayOfWeek: item.dayOfWeek || 1,
      preparedQuantity: item.preparedQuantity || '',
      description: item.description || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Delete this meal item?')) {
      return;
    }

    try {
      await deleteMenuItem(itemId);
      toast.success('Meal deleted.');
      loadMenu();
    } catch {
      toast.error('Delete failed.');
    }
  };

  const refreshQr = async (item) => {
    try {
      const response = await generateQrDetails(item.id, item.mealType);
      setQrCode({ ...response.data.data, item });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to generate QR for this meal right now.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Menu Manager</h1>
          <p className="page-subtitle">Plan meals, set preparation quantity, and publish live rotating QR codes.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingItem(null);
            setForm({
              name: '',
              mealType: 'BREAKFAST',
              date: new Date().toISOString().split('T')[0],
              dayOfWeek: 1,
              preparedQuantity: '',
              description: '',
            });
            setShowForm((current) => !current);
          }}
        >
          {showForm ? 'Close form' : 'Add meal'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
            {editingItem ? 'Edit meal' : 'Add a new meal'}
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Item Name</label>
              <input className="form-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Meal Type</label>
              <select className="form-input" value={form.mealType} onChange={(event) => setForm({ ...form, mealType: event.target.value })}>
                <option value="BREAKFAST">Breakfast</option>
                <option value="LUNCH">Lunch</option>
                <option value="SNACKS">Snacks</option>
                <option value="DINNER">Dinner</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input type="date" className="form-input" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Prepared Quantity</label>
              <input type="number" className="form-input" value={form.preparedQuantity} onChange={(event) => setForm({ ...form, preparedQuantity: event.target.value })} />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Description</label>
              <input className="form-input" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                {editingItem ? 'Save changes' : 'Create meal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {qrCode && (
        <div className="modal-overlay" onClick={() => setQrCode(null)}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()} style={{ maxWidth: 460, textAlign: 'center' }}>
            <div className="modal-header">
              <h3 className="modal-title">Live QR for {qrCode.item.name}</h3>
              <button className="modal-close" onClick={() => setQrCode(null)}>x</button>
            </div>
            <div className="modal-body">
              <img src={qrCode.qrImage} alt="Meal QR" style={{ width: 250, height: 250 }} />
              <div style={{ marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
                Rotates every {qrCode.refreshIntervalMinutes} minute(s)
              </div>
              <div style={{ marginTop: 6, fontSize: 13, color: 'var(--accent-light)' }}>
                Valid until {new Date(qrCode.validUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => refreshQr(qrCode.item)}>
                  Refresh now
                </button>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setQrCode(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Configured Meals</h2>
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : menu.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No meal items found.</p>
        ) : (
          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Name</th>
                  <th>Prepared Qty</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menu.map((item) => (
                  <tr key={item.id}>
                    <td>{item.date ? new Date(item.date).toLocaleDateString() : 'Recurring'}</td>
                    <td>{item.mealType}</td>
                    <td>{item.name}</td>
                    <td>{item.preparedQuantity || '--'}</td>
                    <td>{item.avgRating > 0 ? item.avgRating.toFixed(1) : '--'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => refreshQr(item)}>Live QR</button>
                        <button className="btn btn-outline btn-sm" onClick={() => handleEdit(item)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
