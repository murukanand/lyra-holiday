import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiMail, FiArrowRight, FiArrowLeft } from 'react-icons/fi';
import api from '../services/api';

const ForgotPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const portal = searchParams.get('portal') || 'user';

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email, portal });
      setMessage(data.message);
      if (data.resetToken) setResetToken(data.resetToken);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-luxury">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          {portal === 'admin' ? 'Administrator Recovery' : 'Account Recovery'}
        </span>
        <h1 className="mt-1.5 font-serif text-3xl font-bold text-navy-950">Forgot Password</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter your registered email address to initiate a secure password reset.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <p>{message}</p>
            {resetToken && (
              <Link
                to={`/reset-password/${resetToken}`}
                className="btn-navy mt-3 w-full !py-2 !text-xs"
              >
                Proceed to Reset Password <FiArrowRight />
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Registered Email
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="input-luxury !pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-gold w-full">
            {loading ? 'Processing...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to={portal === 'admin' ? '/admin/login' : '/login'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-gold-600"
          >
            <FiArrowLeft /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
