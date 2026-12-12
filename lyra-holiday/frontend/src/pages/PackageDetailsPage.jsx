import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiMapPin,
  FiClock,
  FiUsers,
  FiCalendar,
  FiCheck,
  FiNavigation,
  FiCoffee,
  FiHome,
  FiArrowLeft,
  FiShield,
  FiArrowRight,
} from 'react-icons/fi';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/currency';

const PackageDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [pkg, setPkg] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/packages/${id}`)
      .then((res) => {
        setPkg(res.data.package);
        setActiveImage(0);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Package not found or unavailable.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleBookNow = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/book/${id}` } } });
      return;
    }
    navigate(`/book/${id}`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-navy-950">Package Unavailable</h2>
        <p className="mt-3 text-slate-600">{error}</p>
        <Link to="/packages" className="btn-gold mt-6">
          Browse Published Packages
        </Link>
      </div>
    );
  }

  const hasDiscount =
    pkg.discountPrice !== null && pkg.discountPrice !== undefined && pkg.discountPrice < pkg.price;
  const effectivePrice = hasDiscount ? pkg.discountPrice : pkg.price;
  const images = pkg.images?.length ? pkg.images : ['/uploads/seed/hero-maldives.jpg'];

  return (
    <div className="bg-slate-50 pb-16">
      {/* Header Banner */}
      <div className="bg-navy-950 py-8 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gold-300 hover:text-gold-200"
          >
            <FiArrowLeft /> Back to All Packages
          </Link>
          <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="inline-block rounded-full bg-gold-500/20 px-3 py-1 text-xs font-semibold text-gold-300">
                {pkg.travelType} Holiday
              </span>
              <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">{pkg.title}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-5 text-sm text-slate-300">
                <span className="flex items-center gap-1.5">
                  <FiMapPin className="text-gold-400" /> {pkg.destination}, {pkg.country}
                </span>
                <span className="flex items-center gap-1.5">
                  <FiClock className="text-gold-400" /> {pkg.duration?.days} Days /{' '}
                  {pkg.duration?.nights} Nights
                </span>
                <span className="flex items-center gap-1.5">
                  <FiUsers className="text-gold-400" /> Max {pkg.maxTravellers} Travellers
                </span>
              </div>
            </div>
            <button type="button" onClick={handleBookNow} className="btn-gold shrink-0">
              BOOK NOW <FiArrowRight />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Column */}
          <div className="space-y-8 lg:col-span-2">
            {/* Image Gallery */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="h-[380px] overflow-hidden rounded-xl bg-navy-900 sm:h-[440px]">
                <img
                  src={resolveImageUrl(images[activeImage])}
                  alt={pkg.title}
                  onError={(e) => {
                    e.currentTarget.src = '/uploads/seed/hero-maldives.jpg';
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={`h-20 w-28 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        activeImage === idx ? 'border-gold-500' : 'border-transparent opacity-70'
                      }`}
                    >
                      <img
                        src={resolveImageUrl(img)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="card-luxury p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-navy-950">Experience Overview</h2>
              <p className="mt-3 leading-relaxed text-slate-700">{pkg.description}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="flex items-center gap-2 font-semibold text-navy-950">
                    <FiHome className="text-gold-600" /> Hotel & Accommodation
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{pkg.hotelDetails}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="flex items-center gap-2 font-semibold text-navy-950">
                    <FiNavigation className="text-gold-600" /> Transportation
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{pkg.transportation}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="flex items-center gap-2 font-semibold text-navy-950">
                    <FiCoffee className="text-gold-600" /> Dining & Food Facilities
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{pkg.foodFacilities}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="flex items-center gap-2 font-semibold text-navy-950">
                    <FiMapPin className="text-gold-600" /> Route Details
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Start: {pkg.startingLocation} <br />
                    End: {pkg.endingLocation}
                  </p>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {pkg.amenities?.length > 0 && (
              <div className="card-luxury p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-bold text-navy-950">
                  Included Facilities & Amenities
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {pkg.amenities.map((item) => (
                    <div key={item} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <FiCheck className="h-3.5 w-3.5" />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Day-wise Itinerary */}
            {pkg.itinerary?.length > 0 && (
              <div className="card-luxury p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-bold text-navy-950">Day-Wise Itinerary</h2>
                <div className="mt-6 space-y-5">
                  {pkg.itinerary.map((day) => (
                    <div
                      key={day.day}
                      className="relative rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-bold text-gold-400">
                          Day {day.day}
                        </span>
                        <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                          {day.meals && <span>Meals: {day.meals}</span>}
                          {day.stay && <span>Stay: {day.stay}</span>}
                        </div>
                      </div>
                      <h3 className="mt-3 font-serif text-lg font-bold text-navy-950">
                        {day.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {day.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Terms & Cancellation */}
            <div className="card-luxury p-6 sm:p-8 space-y-5">
              <div>
                <h3 className="font-serif text-lg font-bold text-navy-950">
                  Cancellation Policy
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{pkg.cancellationPolicy}</p>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <h3 className="font-serif text-lg font-bold text-navy-950">
                  Terms & Conditions
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{pkg.termsAndConditions}</p>
              </div>
            </div>
          </div>

          {/* Right Sticky Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 card-luxury border-t-4 border-t-gold-500 p-6">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Package Fare
              </span>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="font-serif text-4xl font-bold text-navy-950">
                  {formatCurrency(effectivePrice)}
                </span>
                {hasDiscount && (
                  <span className="text-lg text-slate-400 line-through">
                    {formatCurrency(pkg.price)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">Per adult traveller (Children 70% of fare)</p>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Duration</span>
                  <span className="font-semibold text-navy-950">
                    {pkg.duration?.days} Days / {pkg.duration?.nights} Nights
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Destination</span>
                  <span className="font-semibold text-navy-950">{pkg.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Travel Type</span>
                  <span className="font-semibold text-navy-950">{pkg.travelType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Group Limit</span>
                  <span className="font-semibold text-navy-950">
                    Up to {pkg.maxTravellers} guests
                  </span>
                </div>
              </div>

              {pkg.availableDates?.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <FiCalendar className="text-gold-600" /> Upcoming Departures
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {pkg.availableDates.map((d, i) => (
                      <span
                        key={i}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-navy-900"
                      >
                        {new Date(d).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleBookNow}
                className="btn-gold mt-6 w-full !py-3.5 text-base"
              >
                BOOK NOW <FiArrowRight />
              </button>

              {!user && (
                <p className="mt-2.5 text-center text-xs text-slate-500">
                  Login required before confirming your booking.
                </p>
              )}

              <div className="mt-5 flex items-center gap-2 rounded-xl bg-navy-50 p-3 text-xs text-navy-900">
                <FiShield className="h-4 w-4 shrink-0 text-sapphire-700" />
                <span>Price verified directly by Lyra Holidays backend at checkout.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetailsPage;
