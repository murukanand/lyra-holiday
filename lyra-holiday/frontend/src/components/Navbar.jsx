import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiMenu, FiX, FiUser, FiLogOut, FiShield } from 'react-icons/fi';
import BrandLogo from './BrandLogo';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, logoutUser } = useAuth();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'About Us', to: '/about' },
    { label: 'Destinations', to: '/destinations' },
    { label: 'Travel Packages', to: '/packages' },
    { label: 'Contact Us', to: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <BrandLogo subtitle />

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-gold-400' : 'text-slate-200 hover:text-gold-300'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                to="/user/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-gold-500/40 bg-navy-900 px-4 py-2 text-xs font-semibold text-gold-300 hover:bg-navy-800"
              >
                <FiUser className="h-4 w-4" />
                {user.name.split(' ')[0]}'s Dashboard
              </Link>
              <button
                type="button"
                onClick={logoutUser}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                <FiLogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:text-gold-300"
              >
                User Login
              </Link>
              <Link to="/register" className="btn-gold !px-4 !py-2 !text-xs">
                Register
              </Link>
            </>
          )}
          <Link
            to="/admin/login"
            title="Admin Portal"
            className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-slate-400 transition-colors hover:border-gold-500/40 hover:text-gold-400"
          >
            <FiShield className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-200 lg:hidden"
          aria-label="Toggle Menu"
        >
          {open ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-navy-950 px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-navy-900 text-gold-400' : 'text-slate-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              {user ? (
                <>
                  <Link
                    to="/user/dashboard"
                    onClick={() => setOpen(false)}
                    className="btn-gold text-center"
                  >
                    My Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logoutUser();
                      setOpen(false);
                    }}
                    className="rounded-xl border border-white/15 py-2.5 text-sm text-slate-300"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-white/20 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    User Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="btn-gold text-center"
                  >
                    Create Account
                  </Link>
                </>
              )}
              <Link
                to="/admin/login"
                onClick={() => setOpen(false)}
                className="pt-1 text-center text-xs text-slate-400 hover:text-gold-400"
              >
                Administrator Portal
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
