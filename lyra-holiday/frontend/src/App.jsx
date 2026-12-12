import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { SettingsProvider } from './context/SettingsContext';
import { UserProtectedRoute, AdminProtectedRoute } from './components/ProtectedRoute';

import PublicLayout from './layouts/PublicLayout';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import DestinationsPage from './pages/DestinationsPage';
import PackagesPage from './pages/PackagesPage';
import PackageDetailsPage from './pages/PackageDetailsPage';
import ContactPage from './pages/ContactPage';
import UserLoginPage from './pages/UserLoginPage';
import UserRegisterPage from './pages/UserRegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import BookPackagePage from './pages/BookPackagePage';

import UserDashboard from './user/UserDashboard';
import UserBookings from './user/UserBookings';
import UserBookingDetails from './user/UserBookingDetails';
import UserProfile from './user/UserProfile';
import UserSupport from './user/UserSupport';

import AdminLoginPage from './admin/AdminLoginPage';
import AdminDashboard from './admin/AdminDashboard';
import AdminPackages from './admin/AdminPackages';
import AdminPackageForm from './admin/AdminPackageForm';
import AdminDestinations from './admin/AdminDestinations';
import AdminBookings from './admin/AdminBookings';
import AdminUsers from './admin/AdminUsers';
import AdminEnquiries from './admin/AdminEnquiries';
import AdminTestimonials from './admin/AdminTestimonials';
import AdminSettings from './admin/AdminSettings';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SettingsProvider>
          <AuthProvider>
            <Routes>
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/packages/:id" element={<PackageDetailsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<UserLoginPage />} />
                <Route path="/register" element={<UserRegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                <Route
                  path="/book/:packageId"
                  element={
                    <UserProtectedRoute>
                      <BookPackagePage />
                    </UserProtectedRoute>
                  }
                />
              </Route>

              {/* Separate Customer Dashboard */}
              <Route
                path="/user"
                element={
                  <UserProtectedRoute>
                    <UserLayout />
                  </UserProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/user/dashboard" replace />} />
                <Route path="dashboard" element={<UserDashboard />} />
                <Route path="bookings" element={<UserBookings />} />
                <Route path="booking-details" element={<UserBookingDetails />} />
                <Route path="booking-details/:id" element={<UserBookingDetails />} />
                <Route path="profile" element={<UserProfile />} />
                <Route path="support" element={<UserSupport />} />
              </Route>

              {/* Separate Admin Login (NO public registration) */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Separate Admin Panel */}
              <Route
                path="/admin"
                element={
                  <AdminProtectedRoute>
                    <AdminLayout />
                  </AdminProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="packages" element={<AdminPackages />} />
                <Route path="packages/new" element={<AdminPackageForm />} />
                <Route path="packages/edit/:id" element={<AdminPackageForm />} />
                <Route path="destinations" element={<AdminDestinations />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="enquiries" element={<AdminEnquiries />} />
                <Route path="testimonials" element={<AdminTestimonials />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </SettingsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
