import { useState, useEffect } from 'react';
import { FiSave } from 'react-icons/fi';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const AdminSettings = () => {
  const { settings, setSettings } = useSettings();
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/admin/settings', form);
      setSettings(data.settings);
      showToast(data.message, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="card-luxury max-w-4xl p-6 sm:p-8 space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-navy-950">Agency Settings</h2>
        <p className="text-sm text-slate-500">
          Updates here reflect across the public website footer, contact page, and payment bank
          instructions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Brand Name
          </label>
          <input
            type="text"
            value={form.agencyName || ''}
            onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Tagline
          </label>
          <input
            type="text"
            value={form.tagline || ''}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Concierge Email
          </label>
          <input
            type="email"
            value={form.email || ''}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Hotline Phone
          </label>
          <input
            type="text"
            value={form.phone || ''}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            WhatsApp Number (with country code)
          </label>
          <input
            type="text"
            value={form.whatsappNumber || ''}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Child Fare Ratio (0.0 – 1.0)
          </label>
          <input
            type="number"
            step="0.05"
            min="0"
            max="1"
            value={form.childPriceRatio ?? 0.7}
            onChange={(e) => setForm({ ...form, childPriceRatio: Number(e.target.value) })}
            className="input-luxury"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
          Office Address
        </label>
        <input
          type="text"
          value={form.address || ''}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="input-luxury"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
          Bank Transfer Instructions (Displayed to Customers)
        </label>
        <textarea
          rows={2}
          value={form.bankDetails || ''}
          onChange={(e) => setForm({ ...form, bankDetails: e.target.value })}
          className="input-luxury"
        />
      </div>

      <button type="submit" disabled={saving} className="btn-gold">
        <FiSave /> {saving ? 'Saving Settings...' : 'Save Agency Settings'}
      </button>
    </form>
  );
};

export default AdminSettings;
