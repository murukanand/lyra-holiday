import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  FiGrid,
  FiPackage,
  FiPlusCircle,
  FiMapPin,
  FiCalendar,
  FiUsers,
  FiMail,
  FiMessageSquare,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiExternalLink,
  FiShield,
} from 'react-icons/fi';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: FiGrid },
    { label: 'Manage Packages', to: '/admin/packages', icon: FiPackage },
    { label: 'Add New Package', to: '/admin/packages/new', icon: FiPlusCircle },
    { label: 'Manage Destinations', to: '/admin/destinations', icon: FiMapPin },
    { label: 'Manage Bookings', to: '/admin/bookings', icon: FiCalendar },
    { label: 'Manage Users', to: '/admin/users', icon: FiUsers },
    { label: 'Manage Enquiries', to: '/admin/enquiries', icon: FiMail },
    { label: 'Manage Testimonials', to: '/admin/testimonials', icon: FiMessageSquare },
    { label: 'Settings', to: '/admin/settings', icon: FiSettings },
  ];

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-navy-950 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ width: '17.5rem' }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <BrandLogo to="/admin/dashboard" subtitle />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 lg:hidden"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-white/10 px-5 py-3.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-400">
            <FiShield className="h-3 w-3" /> Administrator
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold text-white">{admin?.name}</p>
          <p className="truncate text-xs text-slate-400">{admin?.email}</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin/packages'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gradient-to-r from-gold-500/20 to-transparent text-gold-400 border-l-2 border-gold-500'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <FiExternalLink className="h-4 w-4" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <FiLogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <FiMenu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-lg font-bold text-navy-950">
              LYRA HOLIDAYS Admin Console
            </h1>
          </div>
          <Link to="/admin/packages/new" className="btn-gold !px-4 !py-2 !text-xs">
            + Add Travel Package
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
