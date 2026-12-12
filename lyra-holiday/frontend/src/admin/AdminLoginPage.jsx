import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShield, FiMail, FiLock, FiArrowRight, FiArrowLeft } from 'react-icons/fi';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const AdminLoginPage = () => {
  const { loginAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginAdmin({ email, password });
      showToast('Administrator authenticated.', 'success');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Access denied. Invalid administrator credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-gold-500/25 bg-navy-900/90 p-8 shadow-luxury">
        <div className="flex items-center justify-between">
          <BrandLogo to="/" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-3 py-1 text-xs font-semibold text-gold-400">
            <FiShield className="h-3.5 w-3.5" /> Restricted
          </span>
        </div>

        <h1 className="mt-7 font-serif text-3xl font-bold text-white">Administrator Login</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Authorized Lyra Holidays staff only. Public registration is disabled.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Admin Email
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lyraholiday.com"
                className="w-full rounded-xl border border-white/15 bg-navy-950 px-4 py-2.5 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <Link
                to="/forgot-password?portal=admin"
                className="text-xs font-semibold text-gold-400 hover:text-gold-300"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full rounded-xl border border-white/15 bg-navy-950 px-4 py-2.5 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-gold mt-2 w-full !py-3">
            {loading ? 'Authenticating...' : 'Login to Admin Panel'} <FiArrowRight />
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-gold-400"
          >
            <FiArrowLeft /> Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
