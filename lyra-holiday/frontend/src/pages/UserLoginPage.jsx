import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const UserLoginPage = () => {
  const { loginUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectPath = location.state?.from?.pathname || '/user/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginUser({ email, password });
      showToast('Welcome back to Lyra Holidays!', 'success');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-slate-100 px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-luxury lg:grid-cols-2">
        {/* Brand Side */}
        <div className="relative hidden flex-col justify-between bg-navy-950 p-10 text-white lg:flex">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: `url('/uploads/seed/santorini-greece.jpg')` }}
          />
          <div className="relative">
            <BrandLogo subtitle />
            <h2 className="mt-10 font-serif text-3xl font-bold leading-snug">
              Your Next Extraordinary Escape Awaits.
            </h2>
            <p className="mt-3 text-sm text-slate-300">
              Sign in to manage bookings, view live itineraries, submit payments, and access your
              24/7 travel concierge.
            </p>
          </div>
          <p className="relative text-xs text-gold-300">
            Explore the World, Create Memories.
          </p>
        </div>

        {/* Form Side */}
        <div className="p-8 sm:p-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Customer Portal
          </span>
          <h1 className="mt-1.5 font-serif text-3xl font-bold text-navy-950">User Login</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in with your traveller account to book and manage holidays.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-luxury !pl-10"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <Link
                  to="/forgot-password?portal=user"
                  className="text-xs font-semibold text-sapphire-700 hover:text-gold-600"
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
                  placeholder="Enter your password"
                  className="input-luxury !pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-gold w-full !py-3">
              {loading ? 'Signing In...' : 'Login to Dashboard'} <FiArrowRight />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            New to Lyra Holidays?{' '}
            <Link to="/register" className="font-bold text-navy-900 hover:text-gold-600">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLoginPage;
