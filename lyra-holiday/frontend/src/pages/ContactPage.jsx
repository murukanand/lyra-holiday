import { useState } from 'react';
import { FiPhone, FiMail, FiMapPin, FiMessageCircle, FiSend } from 'react-icons/fi';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';

const ContactPage = () => {
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/enquiries', form);
      showToast(data.message || 'Enquiry submitted!', 'success');
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit enquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = (settings.whatsappNumber || '18005550199').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    'Hello Lyra Holidays Concierge, I would like assistance planning a holiday.'
  )}`;

  return (
    <div>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            Concierge Support
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold">Contact Us</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Have questions about custom itineraries, private charters, or upcoming bookings? Reach
            our travel specialists anytime.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Contact Information */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card-luxury p-6">
              <h2 className="font-serif text-2xl font-bold text-navy-950">Get in Touch</h2>
              <p className="mt-2 text-sm text-slate-600">
                Our dedicated travel advisors are ready to assist you Monday through Sunday.
              </p>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <FiMapPin />
                  </div>
                  <div>
                    <p className="font-semibold text-navy-950">Office Address</p>
                    <p className="text-slate-600">{settings.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <FiPhone />
                  </div>
                  <div>
                    <p className="font-semibold text-navy-950">Concierge Hotline</p>
                    <p className="text-slate-600">{settings.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    <FiMail />
                  </div>
                  <div>
                    <p className="font-semibold text-navy-950">Email Desk</p>
                    <p className="text-slate-600">{settings.email}</p>
                  </div>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <FiMessageCircle className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="card-luxury p-6 sm:p-8 lg:col-span-3">
            <h2 className="font-serif text-2xl font-bold text-navy-950">Send an Enquiry</h2>
            <p className="mt-1 text-sm text-slate-500">
              All enquiries are stored securely and answered promptly by our team.
            </p>

            {submitted && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                Your enquiry has been received! One of our senior travel consultants will get back
                to you shortly.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Johnathan Doe"
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="john@example.com"
                    className="input-luxury"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 555 234 5678"
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Custom Honeymoon Package"
                    className="input-luxury"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your preferred destination, travel dates, and guest count..."
                  className="input-luxury"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-gold">
                <FiSend />
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
