import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiCheckCircle, FiShield, FiCalendar, FiUsers, FiArrowRight } from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/currency';

const BookPackagePage = () => {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const [form, setForm] = useState({
    contactName: user?.name || '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    travelDate: '',
    adults: 2,
    children: 0,
    specialRequirements: '',
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        contactName: prev.contactName || user.name,
        contactEmail: prev.contactEmail || user.email,
        contactPhone: prev.contactPhone || user.phone,
      }));
    }
  }, [user]);

  useEffect(() => {
    api
      .get(`/packages/${packageId}`)
      .then((res) => {
        const fetched = res.data.package;
        setPkg(fetched);
        if (fetched.availableDates?.length > 0) {
          setForm((prev) => ({
            ...prev,
            travelDate: new Date(fetched.availableDates[0]).toISOString().split('T')[0],
          }));
        }
      })
      .catch(() => {
        showToast('Unable to load package for booking.', 'error');
        navigate('/packages');
      })
      .finally(() => setLoading(false));
  }, [packageId, navigate, showToast]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!pkg) return null;

  const hasDiscount =
    pkg.discountPrice !== null && pkg.discountPrice !== undefined && pkg.discountPrice < pkg.price;
  const effectiveAdultFare = hasDiscount ? pkg.discountPrice : pkg.price;
  const childRatio = settings?.childPriceRatio ?? 0.7;
  const adultTotal = Number(form.adults || 1) * effectiveAdultFare;
  const childTotal = Math.round(Number(form.children || 0) * effectiveAdultFare * childRatio);
  const estimatedTotal = adultTotal + childTotal;
  const totalTravellers = Number(form.adults || 0) + Number(form.children || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (totalTravellers > pkg.maxTravellers) {
      showToast(`Maximum ${pkg.maxTravellers} travellers allowed for this package.`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        packageId: pkg._id,
        contactName: form.contactName,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
        travelDate: form.travelDate,
        adults: Number(form.adults),
        children: Number(form.children),
        specialRequirements: form.specialRequirements,
      });
      setConfirmedBooking(data.booking);
      showToast('Booking submitted successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Booking submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="card-luxury border-t-4 border-t-emerald-500 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <FiCheckCircle className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
            Status: {confirmedBooking.bookingStatus}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-navy-950">
            Booking Request Received!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your unique booking reference is{' '}
            <span className="font-mono font-bold text-navy-950">{confirmedBooking.bookingId}</span>.
          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left text-sm space-y-2 border border-slate-200">
            <div className="flex justify-between">
              <span className="text-slate-500">Package</span>
              <span className="font-semibold text-navy-950">{pkg.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Departure Date</span>
              <span className="font-semibold text-navy-950">
                {new Date(confirmedBooking.travelDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Travellers</span>
              <span className="font-semibold text-navy-950">
                {confirmedBooking.adults} Adults, {confirmedBooking.children} Children
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="font-semibold text-navy-950">Verified Total Amount</span>
              <span className="text-lg font-bold text-sapphire-700">
                {formatCurrency(confirmedBooking.totalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to={`/user/booking-details/${confirmedBooking._id}`}
              className="btn-gold"
            >
              Proceed to Payment / View Details <FiArrowRight />
            </Link>
            <Link to="/user/bookings" className="btn-navy">
              Go to My Bookings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Secure Reservation
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-950">
            Complete Your Holiday Booking
          </h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Booking Form */}
          <form onSubmit={handleSubmit} className="card-luxury p-6 sm:p-8 lg:col-span-2 space-y-5">
            <h2 className="font-serif text-xl font-bold text-navy-950">Traveller Details</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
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
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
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
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  className="input-luxury"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Selected Package
                </label>
                <input
                  type="text"
                  disabled
                  value={pkg.title}
                  className="input-luxury bg-slate-100 text-slate-600"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <FiCalendar className="text-gold-600" /> Travel Date
                </label>
                {pkg.availableDates?.length > 0 ? (
                  <select
                    required
                    value={form.travelDate}
                    onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
                    className="input-luxury"
                  >
                    {pkg.availableDates.map((d) => {
                      const iso = new Date(d).toISOString().split('T')[0];
                      return (
                        <option key={iso} value={iso}>
                          {new Date(d).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={form.travelDate}
                    onChange={(e) => setForm({ ...form, travelDate: e.target.value })}
                    className="input-luxury"
                  />
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <FiUsers className="text-gold-600" /> Adults
                </label>
                <input
                  type="number"
                  min={1}
                  max={pkg.maxTravellers}
                  required
                  value={form.adults}
                  onChange={(e) => setForm({ ...form, adults: e.target.value })}
                  className="input-luxury"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Children (70% Fare)
                </label>
                <input
                  type="number"
                  min={0}
                  max={pkg.maxTravellers - 1}
                  value={form.children}
                  onChange={(e) => setForm({ ...form, children: e.target.value })}
                  className="input-luxury"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Special Requirements / Dietary / Room Preferences
              </label>
              <textarea
                rows={3}
                value={form.specialRequirements}
                onChange={(e) => setForm({ ...form, specialRequirements: e.target.value })}
                placeholder="e.g. Vegetarian meals, honeymoon decor, wheelchair assistance..."
                className="input-luxury"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || totalTravellers > pkg.maxTravellers}
              className="btn-gold w-full !py-3.5 text-base"
            >
              {submitting ? 'Confirming Reservation...' : 'Confirm Booking Request'}
            </button>
          </form>

          {/* Price Summary */}
          <div className="lg:col-span-1">
            <div className="card-luxury overflow-hidden sticky top-24">
              <img
                src={resolveImageUrl(pkg.images?.[0])}
                alt={pkg.title}
                className="h-44 w-full object-cover"
              />
              <div className="p-6">
                <h3 className="font-serif text-xl font-bold text-navy-950">{pkg.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {pkg.destination}, {pkg.country} • {pkg.duration?.days}D/{pkg.duration?.nights}N
                </p>

                <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      Adults ({form.adults} × {formatCurrency(effectiveAdultFare)})
                    </span>
                    <span className="font-semibold">{formatCurrency(adultTotal)}</span>
                  </div>
                  {Number(form.children) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        Children ({form.children} × {formatCurrency(Math.round(effectiveAdultFare * childRatio))})
                      </span>
                      <span className="font-semibold">{formatCurrency(childTotal)}</span>
                    </div>
                  )}
                  {hasDiscount && (
                    <div className="flex justify-between text-emerald-600 text-xs font-semibold">
                      <span>Package Discount Applied</span>
                      <span>
                        -{formatCurrency((pkg.price - pkg.discountPrice) * Number(form.adults))}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-navy-950">
                    <span>Estimated Total</span>
                    <span className="text-sapphire-700">{formatCurrency(estimatedTotal)}</span>
                  </div>
                </div>

                {totalTravellers > pkg.maxTravellers && (
                  <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs font-semibold text-rose-700">
                    Exceeds max limit of {pkg.maxTravellers} travellers for this package.
                  </p>
                )}

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-navy-50 p-3 text-xs text-navy-900">
                  <FiShield className="mt-0.5 h-4 w-4 shrink-0 text-sapphire-700" />
                  <span>
                    Final booking amount is authoritatively calculated and verified by the server.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookPackagePage;
