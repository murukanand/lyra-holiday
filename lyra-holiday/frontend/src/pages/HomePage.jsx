import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiSearch,
  FiMapPin,
  FiAward,
  FiShield,
  FiGlobe,
  FiHeadphones,
  FiStar,
  FiArrowRight,
  FiTag,
} from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import PackageCard from '../components/PackageCard';
import { formatCurrency } from '../utils/currency';

const HomePage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [travelType, setTravelType] = useState('');
  const [destinations, setDestinations] = useState([]);
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [offerPackages, setOfferPackages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [destRes, pkgRes, testRes] = await Promise.all([
          api.get('/destinations'),
          api.get('/packages'),
          api.get('/testimonials'),
        ]);
        const allPackages = pkgRes.data?.packages || [];
        setDestinations((destRes.data?.destinations || []).slice(0, 6));
        setFeaturedPackages(allPackages.filter((p) => p.isFeatured).slice(0, 6));
        setOfferPackages(allPackages.filter((p) => p.isSpecialOffer).slice(0, 3));
        setTestimonials((testRes.data?.testimonials || []).slice(0, 4));
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (travelType) params.set('travelType', travelType);
    navigate(`/packages?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{ backgroundImage: `url('/uploads/seed/hero-maldives.jpg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-900/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              Luxury Curated Holidays
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Explore the World,{' '}
              <span className="bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent">
                Create Memories.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Bespoke five-star escapes across turquoise lagoons, Alpine peaks, and iconic heritage
              cities—crafted exclusively by LYRA HOLIDAYS.
            </p>

            {/* Search Travel Destinations Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/15 bg-white/95 p-3 shadow-luxury backdrop-blur-md sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <FiSearch className="h-5 w-5 text-navy-900" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where would you like to travel? (e.g. Maldives, Swiss, Kerala)"
                  className="w-full bg-transparent py-2 text-sm text-navy-950 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <select
                value={travelType}
                onChange={(e) => setTravelType(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:outline-none"
              >
                <option value="">All Travel Types</option>
                <option value="International">International</option>
                <option value="Domestic">Domestic</option>
              </select>
              <button type="submit" className="btn-gold whitespace-nowrap">
                Search Packages
              </button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-8 text-xs text-slate-300 sm:text-sm">
              <div>
                <span className="block font-serif text-2xl font-bold text-gold-400">50+</span>
                Handpicked Destinations
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div>
                <span className="block font-serif text-2xl font-bold text-gold-400">12,000+</span>
                Happy Global Travellers
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div>
                <span className="block font-serif text-2xl font-bold text-gold-400">24/7</span>
                Dedicated Concierge
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Iconic Escapes
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
              Popular Destinations
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 text-sm font-semibold text-sapphire-700 hover:text-gold-600"
          >
            View All Destinations <FiArrowRight />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <Link
              key={dest._id}
              to={`/packages?search=${encodeURIComponent(dest.country)}`}
              className="group relative h-72 overflow-hidden rounded-2xl bg-navy-900 shadow-sm"
            >
              <img
                src={resolveImageUrl(dest.image)}
                alt={dest.name}
                onError={(e) => {
                  e.currentTarget.src = '/uploads/seed/santorini-greece.jpg';
                }}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="inline-flex items-center gap-1 rounded-full bg-gold-500/90 px-2.5 py-0.5 text-[11px] font-bold text-navy-950">
                  {dest.travelType}
                </span>
                <h3 className="mt-2 font-serif text-2xl font-bold">{dest.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-200">
                  <FiMapPin className="text-gold-400" /> {dest.country} • Best: {dest.bestTimeToVisit}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Holiday Packages */}
      <section className="bg-white py-16 border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                Signature Collection
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
                Featured Holiday Packages
              </h2>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 text-sm font-semibold text-sapphire-700 hover:text-gold-600"
            >
              Explore All Packages <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPackages.map((pkg, i) => (
                <PackageCard key={pkg._id} pkg={pkg} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Special Offers */}
      {offerPackages.length > 0 && (
        <section className="bg-navy-950 py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
                  <FiTag /> Limited-Time Privileges
                </span>
                <h2 className="mt-2 font-serif text-3xl font-bold text-white sm:text-4xl">
                  Exclusive Special Offers
                </h2>
              </div>
              <Link to="/packages" className="btn-outline-gold !text-xs">
                See All Deals <FiArrowRight />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {offerPackages.map((pkg) => {
                const effective = pkg.discountPrice ?? pkg.price;
                const saved = pkg.discountPrice ? pkg.price - pkg.discountPrice : 0;
                return (
                  <div
                    key={pkg._id}
                    className="flex flex-col justify-between rounded-2xl border border-gold-500/30 bg-navy-900/90 p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">
                          Save {formatCurrency(saved)}
                        </span>
                        <span className="text-xs text-slate-300">
                          {pkg.duration?.days}D / {pkg.duration?.nights}N
                        </span>
                      </div>
                      <h3 className="mt-4 font-serif text-xl font-bold text-white">{pkg.title}</h3>
                      <p className="mt-1 text-xs text-gold-300">
                        {pkg.destination}, {pkg.country}
                      </p>
                      <p className="mt-3 line-clamp-2 text-sm text-slate-300">{pkg.description}</p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                      <div>
                        <span className="text-xl font-bold text-gold-400">
                          {formatCurrency(effective)}
                        </span>
                        {saved > 0 && (
                          <span className="ml-2 text-xs text-slate-400 line-through">
                            {formatCurrency(pkg.price)}
                          </span>
                        )}
                      </div>
                      <Link
                        to={`/packages/${pkg._id}`}
                        className="text-xs font-semibold text-white hover:text-gold-400 inline-flex items-center gap-1"
                      >
                        Claim Offer <FiArrowRight />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Lyra Holidays */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            The Lyra Standard
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
            Why Choose Lyra Holidays?
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Every itinerary is personally vetted by our luxury travel architects for safety, comfort,
            and extraordinary local access.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: FiAward,
              title: 'Five-Star Curation',
              desc: 'Handpicked boutique resorts, overwater villas, and heritage properties worldwide.',
            },
            {
              icon: FiShield,
              title: 'Transparent Pricing',
              desc: 'Guaranteed backend-verified fares with zero hidden charges or surprise add-ons.',
            },
            {
              icon: FiGlobe,
              title: 'Tailored Itineraries',
              desc: 'Domestic & international routes designed around comfort, culture, and pace.',
            },
            {
              icon: FiHeadphones,
              title: '24/7 Travel Concierge',
              desc: 'Dedicated real-time assistance from airport arrival until your return home.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card-luxury p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-navy-950">{title}</h3>
              <p className="mt-2 text-sm text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="bg-slate-100/80 py-16 border-t border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Guest Stories
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
              Customer Testimonials
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t) => (
              <div key={t._id} className="card-luxury flex flex-col justify-between p-6">
                <div>
                  <div className="flex gap-1 text-gold-500">
                    {Array.from({ length: t.rating || 5 }).map((_, idx) => (
                      <FiStar key={idx} className="h-4 w-4 fill-gold-500" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm italic leading-relaxed text-slate-700">
                    "{t.comment}"
                  </p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-3">
                  <p className="text-sm font-bold text-navy-950">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.location}</p>
                  {t.packageTitle && (
                    <p className="mt-1 text-[11px] font-medium text-sapphire-700">
                      {t.packageTitle}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
