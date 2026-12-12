import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiCalendar, FiArrowRight } from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';

const DestinationsPage = () => {
  const [destinations, setDestinations] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/destinations')
      .then((res) => setDestinations(res.data?.destinations || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const visible =
    filter === 'All'
      ? destinations
      : destinations.filter((d) => d.travelType === filter);

  return (
    <div>
      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            Global Portfolio
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold">Curated Destinations</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Explore iconic domestic retreats and extraordinary international destinations handpicked
            by Lyra Holidays.
          </p>

          <div className="mt-6 flex gap-2">
            {['All', 'International', 'Domestic'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  filter === tab
                    ? 'bg-gold-500 text-navy-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-slate-600">No destinations found in this category.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((dest) => (
              <div key={dest._id} className="card-luxury overflow-hidden flex flex-col">
                <div className="relative h-56 bg-navy-900">
                  <img
                    src={resolveImageUrl(dest.image)}
                    alt={dest.name}
                    onError={(e) => {
                      e.currentTarget.src = '/uploads/seed/hero-maldives.jpg';
                    }}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-navy-950/85 px-3 py-1 text-[11px] font-semibold text-gold-300">
                    {dest.travelType}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-bold text-navy-950">{dest.name}</h3>
                    <span className="flex items-center gap-1 text-xs font-medium text-sapphire-700">
                      <FiMapPin /> {dest.country}
                    </span>
                  </div>
                  <p className="mt-2.5 flex-1 text-sm text-slate-600">{dest.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(dest.highlights || []).slice(0, 3).map((h) => (
                      <span
                        key={h}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <FiCalendar className="text-gold-600" /> {dest.bestTimeToVisit}
                    </span>
                    <Link
                      to={`/packages?search=${encodeURIComponent(dest.country)}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-navy-900 hover:text-gold-600"
                    >
                      View Packages <FiArrowRight />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default DestinationsPage;
