import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const SettingsContext = createContext(null);

const defaultSettings = {
  agencyName: 'LYRA HOLIDAYS',
  tagline: 'Explore the World, Create Memories.',
  email: 'concierge@lyraholiday.com',
  phone: '+1 (800) 555-0199',
  whatsappNumber: '18005550199',
  address: '742 Sapphire Boulevard, Suite 1200, Marina District, NY 10004',
  bankDetails:
    'Bank: Royal Meridian Bank | Account Name: Lyra Holiday Pvt Ltd | Account No: 409281746502',
  socialLinks: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://x.com',
    youtube: 'https://youtube.com',
  },
  childPriceRatio: 0.7,
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      if (data?.settings) setSettings(data.settings);
    } catch {
      // Keep default fallback
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
