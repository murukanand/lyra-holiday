import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FiPlus, FiTrash2, FiUpload, FiArrowLeft, FiSave } from 'react-icons/fi';
import api, { ADMIN_TOKEN_KEY, resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

const emptyItineraryDay = (day) => ({
  day,
  title: '',
  description: '',
  meals: '',
  stay: '',
});

const AdminPackageForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    destination: '',
    country: '',
    description: '',
    price: '',
    discountPrice: '',
    days: 5,
    nights: 4,
    travelType: 'International',
    startingLocation: '',
    endingLocation: '',
    hotelDetails: '',
    transportation: '',
    foodFacilities: '',
    maxTravellers: 12,
    termsAndConditions:
      'Standard Lyra Holidays booking terms apply. Valid passport/ID required for all travellers.',
    cancellationPolicy:
      'Free cancellation up to 15 days prior to departure. 50% refund between 7-14 days.',
    status: 'Published',
    isFeatured: false,
    isSpecialOffer: false,
  });

  const [imageUrls, setImageUrls] = useState([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [amenities, setAmenities] = useState(['Airport Transfers', 'Breakfast Included']);
  const [newAmenity, setNewAmenity] = useState('');
  const [availableDates, setAvailableDates] = useState([]);
  const [newDate, setNewDate] = useState('');
  const [itinerary, setItinerary] = useState([emptyItineraryDay(1)]);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/packages/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem(ADMIN_TOKEN_KEY)}` },
      })
      .then((res) => {
        const p = res.data.package;
        setForm({
          title: p.title || '',
          destination: p.destination || '',
          country: p.country || '',
          description: p.description || '',
          price: p.price ?? '',
          discountPrice: p.discountPrice ?? '',
          days: p.duration?.days ?? 1,
          nights: p.duration?.nights ?? 0,
          travelType: p.travelType || 'International',
          startingLocation: p.startingLocation || '',
          endingLocation: p.endingLocation || '',
          hotelDetails: p.hotelDetails || '',
          transportation: p.transportation || '',
          foodFacilities: p.foodFacilities || '',
          maxTravellers: p.maxTravellers ?? 12,
          termsAndConditions: p.termsAndConditions || '',
          cancellationPolicy: p.cancellationPolicy || '',
          status: p.status || 'Published',
          isFeatured: Boolean(p.isFeatured),
          isSpecialOffer: Boolean(p.isSpecialOffer),
        });
        setImageUrls(p.images || []);
        setAmenities(p.amenities || []);
        setAvailableDates(
          (p.availableDates || []).map((d) => new Date(d).toISOString().split('T')[0])
        );
        setItinerary(p.itinerary?.length ? p.itinerary : [emptyItineraryDay(1)]);
      })
      .catch(() => {
        showToast('Unable to load package for editing.', 'error');
        navigate('/admin/packages');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, showToast]);

  const addImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setImageUrls((prev) => [...prev, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const addAmenity = () => {
    if (!newAmenity.trim()) return;
    setAmenities((prev) => [...prev, newAmenity.trim()]);
    setNewAmenity('');
  };

  const addTravelDate = () => {
    if (!newDate) return;
    if (!availableDates.includes(newDate)) {
      setAvailableDates((prev) => [...prev, newDate].sort());
    }
    setNewDate('');
  };

  const addItineraryDay = () => {
    setItinerary((prev) => [...prev, emptyItineraryDay(prev.length + 1)]);
  };

  const updateItineraryField = (index, field, value) => {
    setItinerary((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeItineraryDay = (index) => {
    setItinerary((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({ ...item, day: idx + 1 }))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (val !== null && val !== undefined) fd.append(key, val);
      });
      fd.append(
        'duration',
        JSON.stringify({ days: Number(form.days), nights: Number(form.nights) })
      );
      fd.append('imageUrls', JSON.stringify(imageUrls));
      fd.append('amenities', JSON.stringify(amenities));
      fd.append('availableDates', JSON.stringify(availableDates));
      fd.append(
        'itinerary',
        JSON.stringify(
          itinerary
            .filter((d) => d.title.trim() && d.description.trim())
            .map((d, idx) => ({ ...d, day: idx + 1 }))
        )
      );

      selectedFiles.forEach((file) => fd.append('images', file));

      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem(ADMIN_TOKEN_KEY)}`,
        },
      };

      if (isEdit) {
        await api.put(`/admin/packages/${id}`, fd, config);
        showToast('Travel package updated successfully!', 'success');
      } else {
        await api.post('/admin/packages', fd, config);
        showToast('Travel package created successfully!', 'success');
      }
      navigate('/admin/packages');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save travel package.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-96 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/packages"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sapphire-700"
          >
            <FiArrowLeft /> Back to Manage Packages
          </Link>
          <h2 className="mt-1 font-serif text-2xl font-bold text-navy-950">
            {isEdit ? 'Edit Travel Package' : 'Add New Travel Package'}
          </h2>
        </div>
        <button type="submit" disabled={saving} className="btn-gold">
          <FiSave /> {saving ? 'Saving Package...' : isEdit ? 'Update Package' : 'Save & Publish'}
        </button>
      </div>

      {/* Basic Details */}
      <div className="card-luxury p-6 space-y-4">
        <h3 className="font-serif text-lg font-bold text-navy-950 border-b border-slate-100 pb-3">
          1. Core Package Details
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Package Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Maldives Royal Overwater Retreat"
              className="input-luxury"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Travel Type *
            </label>
            <select
              value={form.travelType}
              onChange={(e) => setForm({ ...form, travelType: e.target.value })}
              className="input-luxury"
            >
              <option value="International">International</option>
              <option value="Domestic">Domestic</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Destination Name *
            </label>
            <input
              type="text"
              required
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              placeholder="e.g. Maldives Lagoon"
              className="input-luxury"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Country *
            </label>
            <input
              type="text"
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="e.g. Maldives"
              className="input-luxury"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Availability Status *
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-luxury"
            >
              <option value="Published">Published (Visible on Website)</option>
              <option value="Unpublished">Unpublished (Hidden)</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Package Description *
          </label>
          <textarea
            rows={4}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the luxury experience, highlights, and inclusions..."
            className="input-luxury"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-950">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="h-4 w-4 accent-gold-600"
            />
            Feature on Homepage
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-950">
            <input
              type="checkbox"
              checked={form.isSpecialOffer}
              onChange={(e) => setForm({ ...form, isSpecialOffer: e.target.checked })}
              className="h-4 w-4 accent-gold-600"
            />
            Show in Special Offers
          </label>
        </div>
      </div>

      {/* Pricing, Duration & Route */}
      <div className="card-luxury p-6 space-y-4">
        <h3 className="font-serif text-lg font-bold text-navy-950 border-b border-slate-100 pb-3">
          2. Pricing, Duration & Logistics
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Original Price (₹ INR) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Discount Price (₹ INR)
            </label>
            <input
              type="number"
              min={0}
              value={form.discountPrice}
              onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              placeholder="Optional"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Days *
            </label>
            <input
              type="number"
              min={1}
              required
              value={form.days}
              onChange={(e) => setForm({ ...form, days: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Nights *
            </label>
            <input
              type="number"
              min={0}
              required
              value={form.nights}
              onChange={(e) => setForm({ ...form, nights: e.target.value })}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Max Travellers *
            </label>
            <input
              type="number"
              min={1}
              required
              value={form.maxTravellers}
              onChange={(e) => setForm({ ...form, maxTravellers: e.target.value })}
              className="input-luxury"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Starting Location *
            </label>
            <input
              type="text"
              required
              value={form.startingLocation}
              onChange={(e) => setForm({ ...form, startingLocation: e.target.value })}
              placeholder="e.g. Male International Airport"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Ending Location *
            </label>
            <input
              type="text"
              required
              value={form.endingLocation}
              onChange={(e) => setForm({ ...form, endingLocation: e.target.value })}
              placeholder="e.g. Male International Airport"
              className="input-luxury"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Hotel Details *
            </label>
            <input
              type="text"
              required
              value={form.hotelDetails}
              onChange={(e) => setForm({ ...form, hotelDetails: e.target.value })}
              placeholder="5-Star Resort & Spa"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Transportation Details *
            </label>
            <input
              type="text"
              required
              value={form.transportation}
              onChange={(e) => setForm({ ...form, transportation: e.target.value })}
              placeholder="Private SUV & Seaplane"
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
              Food Facilities *
            </label>
            <input
              type="text"
              required
              value={form.foodFacilities}
              onChange={(e) => setForm({ ...form, foodFacilities: e.target.value })}
              placeholder="Daily Breakfast & Gourmet Dinner"
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      {/* Destination Images */}
      <div className="card-luxury p-6 space-y-4">
        <h3 className="font-serif text-lg font-bold text-navy-950 border-b border-slate-100 pb-3">
          3. Destination Images (Upload Multiple or Add URLs)
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600">
              Upload Images (JPG, PNG, WEBP, max 5MB)
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm font-medium text-slate-600 hover:border-gold-500">
              <FiUpload />
              <span>
                {selectedFiles.length
                  ? `${selectedFiles.length} file(s) selected`
                  : 'Choose Multiple Images'}
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600">
              Or Add Image Path / URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="/uploads/seed/hero-maldives.jpg or https://..."
                className="input-luxury"
              />
              <button type="button" onClick={addImageUrl} className="btn-navy !px-4">
                Add
              </button>
            </div>
          </div>
        </div>

        {imageUrls.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2">
            {imageUrls.map((url, idx) => (
              <div key={idx} className="relative h-24 w-36 overflow-hidden rounded-xl border border-slate-200">
                <img src={resolveImageUrl(url)} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute right-1.5 top-1.5 rounded-full bg-rose-600 p-1 text-white shadow"
                >
                  <FiTrash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Amenities & Available Dates */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-luxury p-6 space-y-4">
          <h3 className="font-serif text-lg font-bold text-navy-950">4. Available Amenities</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newAmenity}
              onChange={(e) => setNewAmenity(e.target.value)}
              placeholder="e.g. Private Infinity Pool"
              className="input-luxury"
            />
            <button type="button" onClick={addAmenity} className="btn-navy !px-4">
              <FiPlus />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {amenities.map((a, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900"
              >
                {a}
                <button
                  type="button"
                  onClick={() => setAmenities((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-rose-500 hover:text-rose-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="card-luxury p-6 space-y-4">
          <h3 className="font-serif text-lg font-bold text-navy-950">
            5. Available Travel Dates
          </h3>
          <div className="flex gap-2">
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="input-luxury"
            />
            <button type="button" onClick={addTravelDate} className="btn-navy !px-4">
              <FiPlus />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {availableDates.map((d) => (
              <span
                key={d}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-navy-900"
              >
                {d}
                <button
                  type="button"
                  onClick={() => setAvailableDates((prev) => prev.filter((item) => item !== d))}
                  className="text-rose-500 hover:text-rose-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Day-wise Itinerary */}
      <div className="card-luxury p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-serif text-lg font-bold text-navy-950">
            6. Day-Wise Package Itinerary
          </h3>
          <button type="button" onClick={addItineraryDay} className="btn-navy !px-3.5 !py-2 !text-xs">
            <FiPlus /> Add Day
          </button>
        </div>

        <div className="space-y-4">
          {itinerary.map((dayItem, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-navy-900 px-3 py-0.5 text-xs font-bold text-gold-400">
                  Day {idx + 1}
                </span>
                {itinerary.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItineraryDay(idx)}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Remove Day
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Day Title (e.g. Arrival & Check-in)"
                  value={dayItem.title}
                  onChange={(e) => updateItineraryField(idx, 'title', e.target.value)}
                  className="input-luxury"
                />
                <input
                  type="text"
                  placeholder="Meals (e.g. Breakfast & Dinner)"
                  value={dayItem.meals}
                  onChange={(e) => updateItineraryField(idx, 'meals', e.target.value)}
                  className="input-luxury"
                />
                <input
                  type="text"
                  placeholder="Stay (e.g. Overwater Villa)"
                  value={dayItem.stay}
                  onChange={(e) => updateItineraryField(idx, 'stay', e.target.value)}
                  className="input-luxury"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Day activities & description..."
                value={dayItem.description}
                onChange={(e) => updateItineraryField(idx, 'description', e.target.value)}
                className="input-luxury"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Terms & Cancellation */}
      <div className="card-luxury p-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Terms & Conditions
          </label>
          <textarea
            rows={4}
            value={form.termsAndConditions}
            onChange={(e) => setForm({ ...form, termsAndConditions: e.target.value })}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
            Cancellation Policy
          </label>
          <textarea
            rows={4}
            value={form.cancellationPolicy}
            onChange={(e) => setForm({ ...form, cancellationPolicy: e.target.value })}
            className="input-luxury"
          />
        </div>
      </div>
    </form>
  );
};

export default AdminPackageForm;
