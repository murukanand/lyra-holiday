const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
      unique: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Destination image is required'],
      trim: true,
    },
    travelType: {
      type: String,
      enum: ['Domestic', 'International'],
      default: 'International',
    },
    bestTimeToVisit: {
      type: String,
      trim: true,
      default: 'Year-round',
    },
    highlights: {
      type: [String],
      default: [],
    },
    isPopular: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

module.exports = mongoose.model('Destination', destinationSchema);
