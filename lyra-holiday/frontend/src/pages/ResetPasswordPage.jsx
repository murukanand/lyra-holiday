import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, {
        password,
        confirmPassword,
      });
      showToast(data.message || 'Password updated!', 'success');
      navigate(data.role === 'admin' ? '/admin/login' : '/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed or token expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-luxury">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Security Update
        </span>
        <h1 className="mt-1.5 font-serif text-3xl font-bold text-navy-950">Set New Password</h1>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              New Password
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="input-luxury !pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Confirm New Password
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="input-luxury !pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-gold w-full">
            {loading ? 'Updating...' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link to="/login" className="text-xs font-semibold text-navy-900 hover:text-gold-600">
            Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
