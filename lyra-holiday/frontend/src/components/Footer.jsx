import { Link } from 'react-router-dom';
import {
  FiPhone,
  FiMail,
  FiMapPin,
  FiInstagram,
  FiFacebook,
  FiTwitter,
  FiYoutube,
} from 'react-icons/fi';
import BrandLogo from './BrandLogo';
import { useSettings } from '../context/SettingsContext';

const Footer = () => {
  const { settings } = useSettings();

  return (
    <footer className="border-t border-white/10 bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <BrandLogo subtitle />
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            {settings.tagline || 'Explore the World, Create Memories.'} Curated five-star journeys,
            private concierge support, and seamless global travel planning.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {[
              { Icon: FiInstagram, href: settings.socialLinks?.instagram },
              { Icon: FiFacebook, href: settings.socialLinks?.facebook },
              { Icon: FiTwitter, href: settings.socialLinks?.twitter },
              { Icon: FiYoutube, href: settings.socialLinks?.youtube },
            ].map(({ Icon, href }, idx) => (
              <a
                key={idx}
                href={href || '#'}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:border-gold-500/60 hover:text-gold-400"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-serif text-base font-semibold text-white">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/" className="hover:text-gold-400">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-gold-400">
                About Lyra Holidays
              </Link>
            </li>
            <li>
              <Link to="/destinations" className="hover:text-gold-400">
                Destinations
              </Link>
            </li>
            <li>
              <Link to="/packages" className="hover:text-gold-400">
                Travel Packages
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gold-400">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-base font-semibold text-white">Guest Portals</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/login" className="hover:text-gold-400">
                Traveller Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-gold-400">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/user/dashboard" className="hover:text-gold-400">
                My Bookings & Dashboard
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="hover:text-gold-400">
                Administrator Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-base font-semibold text-white">Concierge Desk</h4>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <FiMapPin className="mt-1 h-4 w-4 shrink-0 text-gold-400" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <FiPhone className="h-4 w-4 shrink-0 text-gold-400" />
              <span>{settings.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <FiMail className="h-4 w-4 shrink-0 text-gold-400" />
              <span>{settings.email}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 bg-navy-950 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {settings.agencyName || 'LYRA HOLIDAYS'}. All rights reserved.
        Crafted for discerning travellers.
      </div>
    </footer>
  );
};

export default Footer;
