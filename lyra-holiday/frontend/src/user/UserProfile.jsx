import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

const UserProfile = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPwd, setSavingPwd] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', profile);
      refreshUser(data.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPwd(true);
    try {
      const { data } = await api.put('/users/change-password', passwords);
      showToast(data.message, 'success');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Password update failed.', 'error');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={handleProfileSave} className="card-luxury p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-navy-950">My Profile</h2>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Full Name
          </label>
          <input
            type="text"
            required
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Email Address
          </label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="input-luxury bg-slate-100 text-slate-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Mobile Number
          </label>
          <input
            type="tel"
            required
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Address
          </label>
          <textarea
            rows={3}
            value={profile.address}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
            placeholder="Your residential or billing address"
            className="input-luxury"
          />
        </div>
        <button type="submit" disabled={savingProfile} className="btn-gold">
          {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <form onSubmit={handlePasswordChange} className="card-luxury p-6 space-y-4 h-fit">
        <h2 className="font-serif text-xl font-bold text-navy-950">Change Password</h2>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Current Password
          </label>
          <input
            type="password"
            required
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            New Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            className="input-luxury"
          />
        </div>
        <button type="submit" disabled={savingPwd} className="btn-navy">
          {savingPwd ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};

export default UserProfile;
