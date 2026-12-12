import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiCreditCard, FiShield, FiArrowLeft } from 'react-icons/fi';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/currency';

const UserBookingDetails = () => {
  const { id } = useParams();
  const { settings } = useSettings();
  const { showToast } = useToast();

  const [booking, setBooking] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [transactionReference, setTransactionReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bListRes, pRes] = await Promise.all([
        id ? api.get(`/bookings/${id}`) : api.get('/bookings/my-bookings'),
        api.get('/payments/my-payments'),
      ]);

      const resolvedBooking = id ? bListRes.data.booking : bListRes.data.bookings?.[0] || null;
      setBooking(resolvedBooking);

      if (resolvedBooking) {
        const filteredPayments = (pRes.data.payments || []).filter(
          (p) => (p.bookingId?._id || p.bookingId) === resolvedBooking._id
        );
        setPayments(filteredPayments);
      }
    } catch (err) {
      showToast('Failed to load booking details.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!booking) return;

    setSubmittingPayment(true);
    try {
      const { data } = await api.post('/payments/submit', {
        bookingId: booking._id,
        paymentMethod,
        transactionReference,
        notes,
      });
      showToast(data.message, 'info');
      setTransactionReference('');
      setNotes('');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment submission failed.', 'error');
    } finally {
      setSubmittingPayment(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />;
  }

  if (!booking) {
    return (
      <div className="card-luxury p-10 text-center">
        <h3 className="font-serif text-xl font-bold text-navy-950">No Booking Selected</h3>
        <p className="mt-2 text-sm text-slate-500">
          Select a booking from My Bookings or book a travel package first.
        </p>
        <Link to="/user/bookings" className="btn-gold mt-5 !text-xs">
          View My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/user/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sapphire-700 hover:text-gold-600"
          >
            <FiArrowLeft /> Back to My Bookings
          </Link>
          <h2 className="mt-1 font-serif text-2xl font-bold text-navy-950">
            Booking {booking.bookingId}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={booking.bookingStatus} />
          <StatusBadge status={booking.paymentStatus} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Booking Details Card */}
        <div className="card-luxury p-6 lg:col-span-2 space-y-5">
          <h3 className="font-serif text-xl font-bold text-navy-950">Itinerary & Guest Summary</h3>

          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase text-slate-400 font-semibold">Package</p>
              <p className="mt-1 font-bold text-navy-950">{booking.packageId?.title}</p>
              <p className="text-xs text-slate-600">
                {booking.packageId?.destination}, {booking.packageId?.country}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase text-slate-400 font-semibold">Departure & Duration</p>
              <p className="mt-1 font-bold text-navy-950">
                {new Date(booking.travelDate).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
              <p className="text-xs text-slate-600">
                {booking.packageId?.duration?.days} Days / {booking.packageId?.duration?.nights} Nights
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase text-slate-400 font-semibold">Primary Traveller</p>
              <p className="mt-1 font-semibold text-navy-950">{booking.contactName}</p>
              <p className="text-xs text-slate-600">
                {booking.contactEmail} • {booking.contactPhone}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase text-slate-400 font-semibold">Guests & Amount</p>
              <p className="mt-1 font-bold text-sapphire-700 text-lg">
                {formatCurrency(booking.totalAmount)}
              </p>
              <p className="text-xs text-slate-600">
                {booking.adults} Adults, {booking.children} Children
              </p>
            </div>
          </div>

          {booking.specialRequirements && (
            <div className="rounded-xl border border-slate-200 p-4 text-sm">
              <p className="text-xs font-semibold uppercase text-slate-400">
                Special Requirements
              </p>
              <p className="mt-1 text-slate-700">{booking.specialRequirements}</p>
            </div>
          )}

          {booking.adminNotes && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm">
              <p className="text-xs font-semibold uppercase text-blue-700">
                Concierge / Admin Note
              </p>
              <p className="mt-1 text-blue-900">{booking.adminNotes}</p>
            </div>
          )}

          {/* Payment History */}
          <div className="border-t border-slate-100 pt-5">
            <h4 className="font-serif text-lg font-bold text-navy-950">Payment History</h4>
            {payments.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No payment submissions recorded yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {payments.map((p) => (
                  <div
                    key={p._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-navy-950">
                        {p.paymentMethod} — {formatCurrency(p.amount)}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        Ref: {p.transactionReference} •{' '}
                        {new Date(p.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status={p.paymentStatus} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Payment Management Module */}
        <div className="card-luxury p-6 h-fit">
          <div className="flex items-center gap-2 font-serif text-xl font-bold text-navy-950">
            <FiCreditCard className="text-gold-600" /> Payment Settlement
          </div>

          {booking.paymentStatus === 'Paid' ? (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              Your payment of <strong>{formatCurrency(booking.totalAmount)}</strong> has
              been verified and marked as Paid.
            </div>
          ) : ['Cancelled', 'Rejected'].includes(booking.bookingStatus) ? (
            <div className="mt-4 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
              Payment disabled for {booking.bookingStatus.toLowerCase()} bookings.
            </div>
          ) : (
            <form onSubmit={handlePaymentSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="input-luxury"
                >
                  <option value="Bank Transfer">Bank Transfer (NEFT / Wire)</option>
                  <option value="Cash">Cash at Lyra Holidays Office</option>
                  <option value="Online">Online Payment Gateway (Pending Verification)</option>
                </select>
              </div>

              {paymentMethod === 'Bank Transfer' && (
                <div className="rounded-xl bg-navy-50 p-3 text-xs text-navy-900">
                  <p className="font-bold">Bank Account Details:</p>
                  <p className="mt-1">{settings.bankDetails}</p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600">
                  Transaction / Receipt Reference
                </label>
                <input
                  type="text"
                  required={paymentMethod === 'Bank Transfer'}
                  value={transactionReference}
                  onChange={(e) => setTransactionReference(e.target.value)}
                  placeholder={
                    paymentMethod === 'Bank Transfer'
                      ? 'Enter UTR / Wire Reference'
                      : 'Optional reference note'
                  }
                  className="input-luxury"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional payment note..."
                  className="input-luxury"
                />
              </div>

              <button type="submit" disabled={submittingPayment} className="btn-gold w-full">
                {submittingPayment ? 'Submitting...' : `Submit ${formatCurrency(booking.totalAmount)} Payment`}
              </button>

              <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                <FiShield className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Payment status remains <strong>Pending</strong> until verified by our finance
                  team or payment gateway.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserBookingDetails;
