import { useState } from 'react';
import { FiSend, FiMessageCircle } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const UserSupport = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/enquiries', {
        name: user.name,
        email: user.email,
        phone: user.phone,
        subject,
        message,
      });
      showToast(data.message, 'success');
      setSubject('');
      setMessage('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to send support message.', 'error');
    } finally {
      setSending(false);
    }
  };

  const whatsappDigits = (settings.whatsappNumber || '18005550199').replace(/\D/g, '');

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} className="card-luxury p-6 lg:col-span-2 space-y-4">
        <h2 className="font-serif text-xl font-bold text-navy-950">Contact Concierge Support</h2>
        <p className="text-sm text-slate-500">
          Need assistance with an existing booking, custom itinerary change, or visa guidance?
        </p>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Subject
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Flight upgrade request for Booking LYRA-..."
            className="input-luxury"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Message
          </label>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe how our concierge team can help..."
            className="input-luxury"
          />
        </div>

        <button type="submit" disabled={sending} className="btn-gold">
          <FiSend /> {sending ? 'Sending...' : 'Send Support Request'}
        </button>
      </form>

      <div className="card-luxury p-6 h-fit space-y-4">
        <h3 className="font-serif text-lg font-bold text-navy-950">Direct Desk</h3>
        <p className="text-sm text-slate-600">
          Phone: <span className="font-semibold">{settings.phone}</span>
          <br />
          Email: <span className="font-semibold">{settings.email}</span>
        </p>
        <a
          href={`https://wa.me/${whatsappDigits}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <FiMessageCircle className="h-5 w-5" /> WhatsApp Concierge
        </a>
      </div>
    </div>
  );
};

export default UserSupport;
