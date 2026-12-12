import { useEffect, useState, useCallback } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';

const AdminEnquiries = () => {
  const { showToast } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/enquiries');
      setEnquiries(data.enquiries || []);
    } catch {
      showToast('Failed to load enquiries.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/admin/enquiries/${id}`, { status });
      showToast(`Enquiry marked ${status}.`, 'success');
      loadEnquiries();
    } catch {
      showToast('Update failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    try {
      await api.delete(`/admin/enquiries/${id}`);
      showToast('Enquiry deleted.', 'success');
      loadEnquiries();
    } catch {
      showToast('Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-navy-950">Manage Enquiries</h2>
        <p className="text-sm text-slate-500">
          Review and track incoming customer enquiries from the Contact Us & Support portals.
        </p>
      </div>

      {loading ? (
        <div className="card-luxury p-8 text-center text-sm text-slate-500">Loading enquiries...</div>
      ) : enquiries.length === 0 ? (
        <div className="card-luxury p-10 text-center text-sm text-slate-500">No enquiries yet.</div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div key={enq._id} className="card-luxury p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-serif text-lg font-bold text-navy-950">{enq.subject}</h3>
                  <StatusBadge status={enq.status} />
                </div>
                <p className="text-xs text-slate-500">
                  From <strong className="text-navy-900">{enq.name}</strong> ({enq.email} •{' '}
                  {enq.phone}) on {new Date(enq.createdAt).toLocaleString()}
                </p>
                <p className="pt-1 text-sm text-slate-700">{enq.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={enq.status}
                  onChange={(e) => handleStatusUpdate(enq._id, e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleDelete(enq._id)}
                  className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminEnquiries;
