import { useEffect, useState, useCallback } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

const AdminDestinations = () => {
  const { showToast } = useToast();
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    country: '',
    description: '',
    image: '/uploads/seed/hero-maldives.jpg',
    travelType: 'International',
    bestTimeToVisit: 'Year-round',
    highlights: '',
    isPopular: true,
  });

  const loadDestinations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/destinations');
      setDestinations(data.destinations || []);
    } catch {
      showToast('Failed to load destinations.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDestinations();
  }, [loadDestinations]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/destinations', {
        ...form,
        highlights: form.highlights
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      showToast('Destination added.', 'success');
      setForm({
        name: '',
        country: '',
        description: '',
        image: '/uploads/seed/hero-maldives.jpg',
        travelType: 'International',
        bestTimeToVisit: 'Year-round',
        highlights: '',
        isPopular: true,
      });
      loadDestinations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add destination.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this destination?')) return;
    try {
      await api.delete(`/admin/destinations/${id}`);
      showToast('Destination deleted.', 'success');
      loadDestinations();
    } catch {
      showToast('Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-navy-950">Manage Destinations</h2>
        <p className="text-sm text-slate-500">Curate destinations displayed on the public website.</p>
      </div>

      <form onSubmit={handleCreate} className="card-luxury p-6 space-y-4">
        <h3 className="font-serif text-lg font-bold text-navy-950">Add New Destination</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Destination Name (e.g. Bali)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            required
            placeholder="Country (e.g. Indonesia)"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="input-luxury"
          />
          <select
            value={form.travelType}
            onChange={(e) => setForm({ ...form, travelType: e.target.value })}
            className="input-luxury"
          >
            <option value="International">International</option>
            <option value="Domestic">Domestic</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Image Path or URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Best Time to Visit"
            value={form.bestTimeToVisit}
            onChange={(e) => setForm({ ...form, bestTimeToVisit: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Highlights (comma separated)"
            value={form.highlights}
            onChange={(e) => setForm({ ...form, highlights: e.target.value })}
            className="input-luxury"
          />
        </div>

        <textarea
          rows={2}
          required
          placeholder="Destination description..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="input-luxury"
        />

        <button type="submit" className="btn-gold !text-xs">
          <FiPlus /> Add Destination
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-sm text-slate-500">Loading destinations...</p>
        ) : (
          destinations.map((d) => (
            <div key={d._id} className="card-luxury overflow-hidden">
              <img
                src={resolveImageUrl(d.image)}
                alt={d.name}
                className="h-40 w-full object-cover"
              />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-serif text-lg font-bold text-navy-950">{d.name}</h4>
                    <p className="text-xs text-slate-500">
                      {d.country} • {d.travelType}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(d._id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-slate-600">{d.description}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminDestinations;
