import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiEye, FiSearch, FiGlobe, FiEyeOff } from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/currency';

const AdminPackages = () => {
  const { showToast } = useToast();
  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/packages', {
        params: { search, status: statusFilter },
      });
      setPackages(data.packages || []);
    } catch {
      showToast('Failed to load packages.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  const handleStatusChange = async (pkg, newStatus) => {
    try {
      const { data } = await api.patch(`/admin/packages/${pkg._id}/status`, { status: newStatus });
      showToast(data.message, 'success');
      loadPackages();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  const handleDelete = async (pkg) => {
    if (!window.confirm(`Delete "${pkg.title}" permanently?`)) return;
    try {
      const { data } = await api.delete(`/admin/packages/${pkg._id}`);
      showToast(data.message, 'success');
      loadPackages();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-navy-950">Manage Travel Packages</h2>
          <p className="text-sm text-slate-500">
            Published packages appear immediately on the public Lyra Holidays website.
          </p>
        </div>
        <Link to="/admin/packages/new" className="btn-gold !text-xs">
          + Add New Package
        </Link>
      </div>

      {/* Filters */}
      <div className="card-luxury flex flex-wrap gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <FiSearch className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, destination, or country..."
            className="input-luxury !pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-luxury w-48"
        >
          <option value="All">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Unpublished">Unpublished</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Packages Table */}
      <div className="card-luxury overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading packages...</div>
        ) : packages.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No travel packages found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Duration & Type</th>
                  <th className="px-5 py-3.5">Pricing</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {packages.map((pkg) => (
                  <tr key={pkg._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(pkg.images?.[0])}
                          alt={pkg.title}
                          className="h-12 w-16 rounded-lg object-cover bg-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-navy-950">{pkg.title}</p>
                          <p className="text-xs text-slate-500">
                            {pkg.destination}, {pkg.country}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {pkg.duration?.days}D / {pkg.duration?.nights}N
                      </p>
                      <p className="text-xs text-slate-500">
                        {pkg.travelType} • Max {pkg.maxTravellers}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      {pkg.discountPrice ? (
                        <div>
                          <span className="font-bold text-navy-950">
                            {formatCurrency(pkg.discountPrice)}
                          </span>
                          <span className="ml-1.5 text-xs text-slate-400 line-through">
                            {formatCurrency(pkg.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-bold text-navy-950">
                          {formatCurrency(pkg.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={pkg.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {pkg.status === 'Published' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(pkg, 'Unpublished')}
                            title="Unpublish Package"
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                          >
                            <FiEyeOff /> Unpublish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(pkg, 'Published')}
                            title="Publish Package"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <FiGlobe /> Publish
                          </button>
                        )}
                        <Link
                          to={`/packages/${pkg._id}`}
                          target="_blank"
                          title="View Public Page"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <FiEye className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/admin/packages/edit/${pkg._id}`}
                          title="Edit Package"
                          className="rounded-lg border border-slate-200 p-2 text-sapphire-700 hover:bg-blue-50"
                        >
                          <FiEdit2 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(pkg)}
                          title="Delete Package"
                          className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                        >
                          <FiTrash2 className="h-4 w-4" />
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
    </div>
  );
};

export default AdminPackages;
