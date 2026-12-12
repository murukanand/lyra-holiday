import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiPackage,
  FiCheckSquare,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiDollarSign,
  FiArrowRight,
} from 'react-icons/fi';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency } from '../utils/currency';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPackages: 0,
    activePackages: 0,
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalRevenue: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => {
        if (res.data?.stats) setStats(res.data.stats);
        setRecentBookings(res.data?.recentBookings || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Total Users', value: stats.totalUsers, icon: FiUsers, cls: 'text-sapphire-700 bg-blue-50' },
    { label: 'Total Travel Packages', value: stats.totalPackages, icon: FiPackage, cls: 'text-indigo-700 bg-indigo-50' },
    { label: 'Active Packages', value: stats.activePackages, icon: FiCheckSquare, cls: 'text-emerald-700 bg-emerald-50' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: FiCalendar, cls: 'text-navy-900 bg-slate-100' },
    { label: 'Pending Bookings', value: stats.pendingBookings, icon: FiClock, cls: 'text-amber-600 bg-amber-50' },
    { label: 'Confirmed Bookings', value: stats.confirmedBookings, icon: FiCheckCircle, cls: 'text-emerald-600 bg-emerald-50' },
    {
      label: 'Total Revenue (Verified)',
      value: formatCurrency(stats.totalRevenue || 0),
      icon: FiDollarSign,
      cls: 'text-gold-700 bg-gold-100',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-navy-950">Executive Overview</h2>
          <p className="text-sm text-slate-500">
            Real-time metrics across packages, customer bookings, and verified revenue.
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link to="/admin/packages/new" className="btn-gold !text-xs">
            + Add New Package
          </Link>
          <Link to="/admin/bookings" className="btn-navy !text-xs">
            Manage Bookings
          </Link>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="card-luxury flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
              <p className="mt-1.5 font-serif text-2xl font-bold text-navy-950">
                {loading ? '—' : value}
              </p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${cls}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="card-luxury p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold text-navy-950">Recent Customer Bookings</h3>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1 text-xs font-bold text-sapphire-700 hover:text-gold-600"
          >
            All Bookings <FiArrowRight />
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="mt-6 text-center text-sm text-slate-500 py-8">
            No customer bookings submitted yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-3 pr-4">Booking ID</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Package</th>
                  <th className="pb-3 pr-4">Travel Date</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Booking</th>
                  <th className="pb-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-navy-950">
                      {b.bookingId}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-navy-950">{b.contactName}</p>
                      <p className="text-xs text-slate-500">{b.contactEmail}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-700">{b.packageId?.title}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {new Date(b.travelDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4 font-bold text-navy-950">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={b.bookingStatus} />
                    </td>
                    <td className="py-3">
                      <StatusBadge status={b.paymentStatus} />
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
};

export default AdminDashboard;
