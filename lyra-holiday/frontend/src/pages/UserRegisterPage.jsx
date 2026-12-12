import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiPhone, FiLock, FiArrowRight } from 'react-icons/fi';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const UserRegisterPage = () => {
  const { registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerUser(form);
      showToast('Account created! Welcome to Lyra Holidays.', 'success');
      navigate('/user/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-slate-100 px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-luxury lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-navy-950 p-10 text-white lg:flex">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30"
            style={{ backgroundImage: `url('/uploads/seed/hero-maldives.jpg')` }}
          />
          <div className="relative">
            <BrandLogo subtitle />
            <h2 className="mt-10 font-serif text-3xl font-bold leading-snug">
              Join Our Circle of Discerning Travellers.
            </h2>
            <p className="mt-3 text-sm text-slate-300">
              Create your personal account in seconds to unlock instant package bookings, real-time
              itinerary updates, and priority concierge care.
            </p>
          </div>
          <p className="relative text-xs text-gold-300">Explore the World, Create Memories.</p>
        </div>

        <div className="p-8 sm:p-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Traveller Sign Up
          </span>
          <h1 className="mt-1.5 font-serif text-3xl font-bold text-navy-950">Create Account</h1>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Full Name
              </label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Sophia Laurent"
                  className="input-luxury !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="sophia@example.com"
                  className="input-luxury !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Mobile Number
              </label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 555 987 6543"
                  className="input-luxury !pl-10"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min 6 chars"
                    className="input-luxury !pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Confirm Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="Repeat password"
                    className="input-luxury !pl-10"
                  />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-gold mt-2 w-full !py-3">
              {loading ? 'Creating Account...' : 'Register Now'} <FiArrowRight />
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-navy-900 hover:text-gold-600">
              Sign In Here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserRegisterPage;
