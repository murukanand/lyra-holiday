const mongoose = require('mongoose');

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    meals: { type: String, trim: true, default: '' },
    stay: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    destination: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Package description is required'],
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Package price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type: Number,
      min: [0, 'Discount price cannot be negative'],
      default: null,
    },
    duration: {
      days: { type: Number, required: [true, 'Number of days is required'], min: 1 },
      nights: { type: Number, required: [true, 'Number of nights is required'], min: 0 },
    },
    travelType: {
      type: String,
      enum: ['Domestic', 'International'],
      required: [true, 'Travel type is required'],
      default: 'International',
    },
    startingLocation: {
      type: String,
      required: [true, 'Starting location is required'],
      trim: true,
    },
    endingLocation: {
      type: String,
      required: [true, 'Ending location is required'],
      trim: true,
    },
    hotelDetails: {
      type: String,
      required: [true, 'Hotel details are required'],
      trim: true,
    },
    transportation: {
      type: String,
      required: [true, 'Transportation details are required'],
      trim: true,
    },
    foodFacilities: {
      type: String,
      required: [true, 'Food facilities are required'],
      trim: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    maxTravellers: {
      type: Number,
      required: [true, 'Maximum travellers is required'],
      min: [1, 'At least 1 traveller must be allowed'],
      default: 15,
    },
    availableDates: {
      type: [Date],
      default: [],
    },
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
    },
    termsAndConditions: {
      type: String,
      trim: true,
      default:
        'Standard Lyra Holiday booking terms apply. Valid passport/ID required for all travellers.',
    },
    cancellationPolicy: {
      type: String,
      trim: true,
      default:
        'Free cancellation up to 15 days prior to departure. 50% refund between 7-14 days. Non-refundable within 7 days.',
    },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'Unpublished'],
      default: 'Published',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isSpecialOffer: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

packageSchema.index({ title: 'text', destination: 'text', country: 'text', description: 'text' });

module.exports = mongoose.model('Package', packageSchema);
