import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiXCircle } from 'react-icons/fi';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/currency';

const UserBookings = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(null);
  const [reason, setReason] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my-bookings');
      setBookings(data.bookings || []);
    } catch (err) {
      showToast('Failed to load your bookings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancelRequest = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/bookings/${cancelModal._id}/cancel-request`, { reason });
      showToast(data.message, 'success');
      setCancelModal(null);
      setReason('');
      loadBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to submit cancellation request.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-navy-950">My Bookings</h2>
          <p className="text-sm text-slate-500">
            View booking status, payment status, and manage cancellation requests.
          </p>
        </div>
        <Link to="/packages" className="btn-gold !text-xs">
          + Book Another Trip
        </Link>
      </div>

      <div className="card-luxury overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-semibold text-navy-950">You haven't booked any trips yet.</p>
            <Link to="/packages" className="btn-gold mt-4 !text-xs">
              Explore Travel Packages
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Booking ID</th>
                  <th className="px-5 py-3.5">Package & Destination</th>
                  <th className="px-5 py-3.5">Travel Date</th>
                  <th className="px-5 py-3.5">Travellers</th>
                  <th className="px-5 py-3.5">Total Amount</th>
                  <th className="px-5 py-3.5">Booking Status</th>
                  <th className="px-5 py-3.5">Payment Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-navy-950">
                      {b.bookingId}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-navy-950">{b.packageId?.title}</p>
                      <p className="text-xs text-slate-500">
                        {b.packageId?.destination}, {b.packageId?.country}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {new Date(b.travelDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-slate-700">
                      {b.adults + b.children} ({b.adults}A, {b.children}C)
                    </td>
                    <td className="px-5 py-4 font-bold text-navy-950">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={b.bookingStatus} />
                      {b.cancellationRequested && (
                        <span className="mt-1 block text-[10px] font-semibold text-amber-600">
                          Cancel Requested
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={b.paymentStatus} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/user/booking-details/${b._id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-50"
                        >
                          <FiEye /> Details
                        </Link>
                        {!['Cancelled', 'Completed', 'Rejected'].includes(b.bookingStatus) &&
                          !b.cancellationRequested && (
                            <button
                              type="button"
                              onClick={() => setCancelModal(b)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              <FiXCircle /> Cancel
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cancellation Request Modal */}
      {cancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-luxury">
            <h3 className="font-serif text-xl font-bold text-navy-950">Request Cancellation</h3>
            <p className="mt-1 text-xs text-slate-500">
              Booking: <span className="font-mono font-bold">{cancelModal.bookingId}</span>
            </p>
            <form onSubmit={handleCancelRequest} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                  Reason for Cancellation
                </label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Let us know why you need to cancel..."
                  className="input-luxury"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCancelModal(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserBookings;
