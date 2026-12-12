import { useEffect, useState, useCallback } from 'react';
import { FiStar, FiTrash2, FiPlus } from 'react-icons/fi';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const AdminTestimonials = () => {
  const { showToast } = useToast();
  const [testimonials, setTestimonials] = useState([]);
  const [form, setForm] = useState({
    name: '',
    location: '',
    packageTitle: '',
    rating: 5,
    comment: '',
  });

  const loadTestimonials = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/testimonials');
      setTestimonials(data.testimonials || []);
    } catch {
      showToast('Failed to load testimonials.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadTestimonials();
  }, [loadTestimonials]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/testimonials', { ...form, isApproved: true });
      showToast('Testimonial added and published.', 'success');
      setForm({ name: '', location: '', packageTitle: '', rating: 5, comment: '' });
      loadTestimonials();
    } catch {
      showToast('Failed to add testimonial.', 'error');
    }
  };

  const toggleApprove = async (item) => {
    try {
      await api.put(`/admin/testimonials/${item._id}`, { isApproved: !item.isApproved });
      showToast(item.isApproved ? 'Hidden from homepage.' : 'Published to homepage.', 'success');
      loadTestimonials();
    } catch {
      showToast('Update failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      await api.delete(`/admin/testimonials/${id}`);
      showToast('Testimonial deleted.', 'success');
      loadTestimonials();
    } catch {
      showToast('Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-navy-950">Manage Testimonials</h2>
        <p className="text-sm text-slate-500">
          Approve guest reviews or add verified customer stories to the homepage.
        </p>
      </div>

      <form onSubmit={handleAdd} className="card-luxury p-6 space-y-4">
        <h3 className="font-serif text-lg font-bold text-navy-950">Add Customer Testimonial</h3>
        <div className="grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Guest Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="City / Country"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input-luxury"
          />
          <input
            type="text"
            placeholder="Package Taken"
            value={form.packageTitle}
            onChange={(e) => setForm({ ...form, packageTitle: e.target.value })}
            className="input-luxury"
          />
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            className="input-luxury"
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Stars
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={2}
          required
          placeholder="Guest testimonial quote..."
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
          className="input-luxury"
        />
        <button type="submit" className="btn-gold !text-xs">
          <FiPlus /> Add Testimonial
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <div key={t._id} className="card-luxury p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1 text-gold-500">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <FiStar key={idx} className="h-4 w-4 fill-gold-500" />
                  ))}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    t.isApproved
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {t.isApproved ? 'Published' : 'Pending'}
                </span>
              </div>
              <p className="mt-3 text-sm italic text-slate-700">"{t.comment}"</p>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div>
                <p className="text-sm font-bold text-navy-950">{t.name}</p>
                <p className="text-xs text-slate-500">{t.location}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleApprove(t)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                >
                  {t.isApproved ? 'Unpublish' : 'Approve'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(t._id)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminTestimonials;
