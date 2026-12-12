import { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiEye, FiCheck, FiX } from 'react-icons/fi';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/currency';

const AdminBookings = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [newBookingStatus, setNewBookingStatus] = useState('Pending');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, pRes] = await Promise.all([
        api.get('/admin/bookings', { params: { search, status: statusFilter } }),
        api.get('/admin/payments'),
      ]);
      setBookings(bRes.data.bookings || []);
      setPayments(pRes.data.payments || []);
    } catch {
      showToast('Failed to load bookings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openModal = (booking) => {
    setSelectedBooking(booking);
    setNewBookingStatus(booking.bookingStatus);
    setAdminNotes(booking.adminNotes || '');
  };

  const handleStatusUpdate = async (bookingId, statusToSet, notesToSave = '') => {
    try {
      const { data } = await api.put(`/admin/bookings/${bookingId}/status`, {
        bookingStatus: statusToSet,
        adminNotes: notesToSave,
      });
      showToast(data.message, 'success');
      setSelectedBooking(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  const handleVerifyPayment = async (paymentId, paymentStatus) => {
    try {
      const { data } = await api.put(`/admin/payments/${paymentId}/verify`, {
        paymentStatus,
      });
      showToast(data.message, 'success');
      loadData();
      if (selectedBooking) {
        setSelectedBooking((prev) => ({ ...prev, paymentStatus }));
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment verification failed.', 'error');
    }
  };

  const selectedPayments = selectedBooking
    ? payments.filter(
        (p) => (p.bookingId?._id || p.bookingId) === selectedBooking._id
      )
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-navy-950">
          Manage Bookings & Payments
        </h2>
        <p className="text-sm text-slate-500">
          Confirm or reject bookings, handle cancellation requests, and verify customer payments.
        </p>
      </div>

      {/* Filters */}
      <div className="card-luxury flex flex-wrap gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <FiSearch className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Booking ID, customer name, email, or package..."
            className="input-luxury !pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-luxury w-52"
        >
          <option value="All">All Booking Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* Table */}
      <div className="card-luxury overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No bookings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Booking ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Package</th>
                  <th className="px-4 py-3.5">Travel Date</th>
                  <th className="px-4 py-3.5">Guests</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Booking Status</th>
                  <th className="px-4 py-3.5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-4">
                      <span className="font-mono text-xs font-bold text-navy-950">
                        {b.bookingId}
                      </span>
                      <span className="block text-[11px] text-slate-400">
                        {new Date(b.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-navy-950">{b.contactName}</p>
                      <p className="text-xs text-slate-500">{b.contactEmail}</p>
                    </td>
                    <td className="px-4 py-4 font-medium text-slate-800">
                      {b.packageId?.title || 'Deleted Package'}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {new Date(b.travelDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-slate-700">{b.adults + b.children}</td>
                    <td className="px-4 py-4 font-bold text-navy-950">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={b.paymentStatus} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={b.bookingStatus} />
                      {b.cancellationRequested && (
                        <span className="mt-1 block text-[10px] font-bold text-rose-600">
                          Cancellation Requested
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {b.bookingStatus === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(b._id, 'Confirmed')}
                              title="Quick Confirm"
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            >
                              <FiCheck />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(b._id, 'Rejected')}
                              title="Quick Reject"
                              className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                            >
                              <FiX />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => openModal(b)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-50"
                        >
                          <FiEye /> Manage
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manage Booking & Payment Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-luxury space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-gold-600">
                  {selectedBooking.bookingId}
                </span>
                <h3 className="font-serif text-2xl font-bold text-navy-950">
                  {selectedBooking.packageId?.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm bg-slate-50 rounded-xl p-4">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">Customer Info</p>
                <p className="font-bold text-navy-950">{selectedBooking.contactName}</p>
                <p className="text-slate-600">{selectedBooking.contactEmail}</p>
                <p className="text-slate-600">{selectedBooking.contactPhone}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">Trip Summary</p>
                <p className="text-slate-700">
                  Departure: {new Date(selectedBooking.travelDate).toLocaleDateString()}
                </p>
                <p className="text-slate-700">
                  Guests: {selectedBooking.adults} Adults, {selectedBooking.children} Children
                </p>
                <p className="font-bold text-sapphire-700">
                  Total: {formatCurrency(selectedBooking.totalAmount)}
                </p>
              </div>
            </div>

            {selectedBooking.specialRequirements && (
              <div className="rounded-xl border border-slate-200 p-3 text-sm">
                <span className="font-semibold text-navy-950">Special Requirements: </span>
                <span className="text-slate-600">{selectedBooking.specialRequirements}</span>
              </div>
            )}

            {selectedBooking.cancellationRequested && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                <strong>Customer Cancellation Request:</strong>{' '}
                {selectedBooking.cancellationReason}
              </div>
            )}

            {/* Booking Status Controls */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h4 className="font-serif text-lg font-bold text-navy-950">
                Update Booking Status
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={newBookingStatus}
                  onChange={(e) => setNewBookingStatus(e.target.value)}
                  className="input-luxury"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Completed">Completed</option>
                </select>
                <input
                  type="text"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Optional note visible to customer..."
                  className="input-luxury"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  handleStatusUpdate(selectedBooking._id, newBookingStatus, adminNotes)
                }
                className="btn-gold !py-2 !text-xs"
              >
                Save Booking Status
              </button>
            </div>

            {/* Payment Verification Controls */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h4 className="font-serif text-lg font-bold text-navy-950">
                Payment Verification
              </h4>
              {selectedPayments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No payment transaction submitted by customer yet (Current status:{' '}
                  <strong>{selectedBooking.paymentStatus}</strong>).
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedPayments.map((p) => (
                    <div
                      key={p._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-navy-950">
                          {p.paymentMethod} — {formatCurrency(p.amount)}
                        </p>
                        <p className="font-mono text-slate-500">Ref: {p.transactionReference}</p>
                        {p.notes && <p className="text-slate-600 mt-0.5">{p.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={p.paymentStatus} />
                        <select
                          value={p.paymentStatus}
                          onChange={(e) => handleVerifyPayment(p._id, e.target.value)}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Verify Paid</option>
                          <option value="Failed">Mark Failed</option>
                          <option value="Refunded">Mark Refunded</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
