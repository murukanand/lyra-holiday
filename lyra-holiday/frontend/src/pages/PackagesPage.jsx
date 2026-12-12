import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiSliders, FiRotateCcw } from 'react-icons/fi';
import api from '../services/api';
import PackageCard from '../components/PackageCard';
import { formatCurrency } from '../utils/currency';

const PackagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [country, setCountry] = useState(searchParams.get('country') || 'All');
  const [travelType, setTravelType] = useState(searchParams.get('travelType') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [maxDays, setMaxDays] = useState(searchParams.get('maxDays') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const [packages, setPackages] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (country && country !== 'All') params.country = country;
      if (travelType) params.travelType = travelType;
      if (maxPrice) params.maxPrice = maxPrice;
      if (maxDays) params.maxDays = maxDays;
      if (sort) params.sort = sort;

      const { data } = await api.get('/packages', { params });
      setPackages(data.packages || []);
      if (data.countries) setCountries(data.countries);
    } catch (error) {
      console.error('Error loading packages:', error);
    } finally {
      setLoading(false);
    }
  }, [search, country, travelType, maxPrice, maxDays, sort]);

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);

  const handleReset = () => {
    setSearch('');
    setCountry('All');
    setTravelType('');
    setMaxPrice('');
    setMaxDays('');
    setSort('newest');
    setSearchParams({});
  };

  return (
    <div>
      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            Published Itineraries
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold">Explore Travel Packages</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Browse verified holiday packages curated by Lyra Holidays. Filter by destination,
            country, budget, duration, or travel style.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Search & Filters Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-navy-950">
              <FiSliders className="text-gold-600" /> Search & Filter Packages
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900"
            >
              <FiRotateCcw className="h-3.5 w-3.5" /> Reset Filters
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <FiSearch className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destination or title..."
                className="input-luxury !pl-10"
              />
            </div>

            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="input-luxury"
            >
              <option value="All">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={travelType}
              onChange={(e) => setTravelType(e.target.value)}
              className="input-luxury"
            >
              <option value="">Domestic & International</option>
              <option value="International">International</option>
              <option value="Domestic">Domestic</option>
            </select>

            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="input-luxury"
            >
              <option value="">Any Budget</option>
              <option value="1000">Under {formatCurrency(1000)}</option>
              <option value="2000">Under {formatCurrency(2000)}</option>
              <option value="3000">Under {formatCurrency(3000)}</option>
              <option value="5000">Under {formatCurrency(5000)}</option>
              <option value="25000">Under {formatCurrency(25000)}</option>
              <option value="50000">Under {formatCurrency(50000)}</option>
              <option value="100000">Under {formatCurrency(100000)}</option>
            </select>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={maxDays}
                onChange={(e) => setMaxDays(e.target.value)}
                className="input-luxury !px-2.5"
              >
                <option value="">Duration</option>
                <option value="4">Up to 4 Days</option>
                <option value="6">Up to 6 Days</option>
                <option value="10">Up to 10 Days</option>
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="input-luxury !px-2.5"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low-High</option>
                <option value="price_desc">Price: High-Low</option>
                <option value="duration_asc">Shortest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-600">
            Showing <span className="font-bold text-navy-950">{packages.length}</span> available
            holiday package{packages.length === 1 ? '' : 's'}
          </p>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h3 className="font-serif text-xl font-bold text-navy-950">No matching packages</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try adjusting your budget, country, or destination search criteria.
            </p>
            <button type="button" onClick={handleReset} className="btn-gold mt-5">
              Show All Packages
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, idx) => (
              <PackageCard key={pkg._id} pkg={pkg} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default PackagesPage;
