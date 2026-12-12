import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMapPin, FiClock, FiArrowRight, FiTag } from 'react-icons/fi';
import { resolveImageUrl } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/currency';

const PackageCard = ({ pkg, index = 0 }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const hasDiscount =
    pkg.discountPrice !== null && pkg.discountPrice !== undefined && pkg.discountPrice < pkg.price;
  const effectivePrice = hasDiscount ? pkg.discountPrice : pkg.price;
  const savingsPct = hasDiscount ? Math.round(((pkg.price - pkg.discountPrice) / pkg.price) * 100) : 0;

  const handleBookNow = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/book/${pkg._id}` } } });
      return;
    }
    navigate(`/book/${pkg._id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="card-luxury group flex flex-col overflow-hidden"
    >
      <div className="relative h-56 overflow-hidden bg-navy-900">
        <img
          src={resolveImageUrl(pkg.images?.[0])}
          alt={pkg.title}
          onError={(e) => {
            e.currentTarget.src = '/uploads/seed/hero-maldives.jpg';
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent" />

        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          <span className="rounded-full bg-navy-950/85 px-3 py-1 text-[11px] font-semibold tracking-wide text-gold-300 backdrop-blur-sm">
            {pkg.travelType}
          </span>
          {hasDiscount && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold text-navy-950">
              <FiTag className="h-3 w-3" /> Save {savingsPct}%
            </span>
          )}
        </div>

        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium">
            <FiMapPin className="h-3.5 w-3.5 text-gold-400" />
            {pkg.destination}, {pkg.country}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs backdrop-blur-sm">
            <FiClock className="h-3 w-3 text-gold-300" />
            {pkg.duration?.days}D / {pkg.duration?.nights}N
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-lg font-bold text-navy-950 line-clamp-1 group-hover:text-sapphire-700 transition-colors">
          {pkg.title}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-600">{pkg.description}</p>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                Starting from
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-navy-950">
                  {formatCurrency(effectivePrice)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatCurrency(pkg.price)}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400">per person</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              to={`/packages/${pkg._id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-navy-900/20 px-3 py-2.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50"
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={handleBookNow}
              className="btn-gold !px-3 !py-2.5 !text-xs"
            >
              Book Now <FiArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PackageCard;
