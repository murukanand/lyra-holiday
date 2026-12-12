import { Link } from 'react-router-dom';
import { FiCompass } from 'react-icons/fi';

const BrandLogo = ({ dark = false, to = '/', subtitle = false }) => {
  return (
    <Link to={to} className="inline-flex items-center gap-3 group">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 text-navy-950 shadow-gold transition-transform duration-300 group-hover:scale-105">
        <FiCompass className="h-5 w-5 stroke-[2.2]" />
      </div>
      <div>
        <span
          className={`block font-serif text-xl font-bold tracking-wider ${
            dark ? 'text-navy-950' : 'text-white'
          }`}
        >
          LYRA <span className="text-gold-500">HOLIDAY</span>
        </span>
        {subtitle && (
          <span
            className={`block text-[10px] uppercase tracking-[0.22em] ${
              dark ? 'text-slate-500' : 'text-slate-300'
            }`}
          >
            Explore the World
          </span>
        )}
      </div>
    </Link>
  );
};

export default BrandLogo;
