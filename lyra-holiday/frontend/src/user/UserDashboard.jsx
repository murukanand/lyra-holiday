import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiCheckCircle, FiCompass, FiArrowRight } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import StatusBadge from '../components/StatusBadge';
import PackageCard from '../components/PackageCard';
import { formatCurrency } from '../utils/currency';

const UserDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/bookings/my-bookings'), api.get('/packages')])
      .then(([bRes, pRes]) => {
        setBookings(bRes.data?.bookings || []);
        setPackages((pRes.data?.packages || []).slice(0, 3));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter((b) => b.bookingStatus === 'Pending').length;
  const confirmedBookings = bookings.filter((b) => b.bookingStatus === 'Confirmed').length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-6 text-white sm:p-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
          Welcome Back
        </span>
        <h2 className="mt-1 font-serif text-2xl font-bold sm:text-3xl">
          Hello, {user?.name}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
          Track your upcoming holidays, manage payments, and explore newly curated Lyra Holidays
          packages.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Bookings', value: totalBookings, icon: FiCalendar, accent: 'text-sapphire-700 bg-blue-50' },
          { label: 'Pending Bookings', value: pendingBookings, icon: FiClock, accent: 'text-amber-600 bg-amber-50' },
          { label: 'Confirmed Bookings', value: confirmedBookings, icon: FiCheckCircle, accent: 'text-emerald-600 bg-emerald-50' },
        ].map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="card-luxury flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
              <p className="mt-1 font-serif text-3xl font-bold text-navy-950">{value}</p>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <div className="card-luxury p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold text-navy-950">Recent Bookings</h3>
          <Link
            to="/user/bookings"
            className="inline-flex items-center gap-1 text-xs font-bold text-sapphire-700 hover:text-gold-600"
          >
            View All <FiArrowRight />
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-xl bg-slate-100" />
        ) : bookings.length === 0 ? (
          <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
            <FiCompass className="mx-auto h-8 w-8 text-gold-600" />
            <p className="mt-2 font-semibold text-navy-950">No bookings yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Start exploring our published holiday packages to book your first getaway.
            </p>
            <Link to="/packages" className="btn-gold mt-4 !text-xs">
              Explore Packages
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-3 pr-4">Booking ID</th>
                  <th className="pb-3 pr-4">Package</th>
                  <th className="pb-3 pr-4">Travel Date</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Booking</th>
                  <th className="pb-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-navy-950">
                      <Link to={`/user/booking-details/${b._id}`} className="hover:text-sapphire-700">
                        {b.bookingId}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-800">
                      {b.packageId?.title || 'Package'}
                    </td>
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

      {/* Available Travel Packages */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-xl font-bold text-navy-950">
            Available Travel Packages
          </h3>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1 text-xs font-bold text-sapphire-700 hover:text-gold-600"
          >
            Explore All <FiArrowRight />
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((pkg, idx) => (
            <PackageCard key={pkg._id} pkg={pkg} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
