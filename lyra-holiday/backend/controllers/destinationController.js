const Destination = require('../models/Destination');

const parseArrayField = (value, fallback = []) => {
  if (!value) return fallback;
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return String(value)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
};

// @desc    Get active destinations for public site
// @route   GET /api/destinations
// @access  Public
const getPublicDestinations = async (req, res, next) => {
  try {
    const destinations = await Destination.find({ isActive: true }).sort({
      isPopular: -1,
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      count: destinations.length,
      destinations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all destinations for Admin
// @route   GET /api/admin/destinations
// @access  Private/Admin
const getAdminDestinations = async (req, res, next) => {
  try {
    const destinations = await Destination.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: destinations.length,
      destinations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create destination
// @route   POST /api/admin/destinations
// @access  Private/Admin
const createDestination = async (req, res, next) => {
  try {
    const { name, country, description, travelType, bestTimeToVisit, highlights, isPopular, isActive } =
      req.body;

    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;
    if (!image) {
      return res.status(400).json({
        success: false,
        message: 'Destination image is required.',
      });
    }

    const destination = await Destination.create({
      name,
      country,
      description,
      image,
      travelType: travelType || 'International',
      bestTimeToVisit: bestTimeToVisit || 'Year-round',
      highlights: parseArrayField(highlights, []),
      isPopular: isPopular === true || isPopular === 'true',
      isActive: isActive !== false && isActive !== 'false',
    });

    res.status(201).json({
      success: true,
      message: 'Destination added successfully.',
      destination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update destination
// @route   PUT /api/admin/destinations/:id
// @access  Private/Admin
const updateDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found.',
      });
    }

    const { name, country, description, travelType, bestTimeToVisit, highlights, isPopular, isActive } =
      req.body;

    destination.name = name ?? destination.name;
    destination.country = country ?? destination.country;
    destination.description = description ?? destination.description;
    if (req.file) {
      destination.image = `/uploads/${req.file.filename}`;
    } else if (req.body.image) {
      destination.image = req.body.image;
    }
    destination.travelType = travelType ?? destination.travelType;
    destination.bestTimeToVisit = bestTimeToVisit ?? destination.bestTimeToVisit;
    if (highlights !== undefined) destination.highlights = parseArrayField(highlights, []);
    if (isPopular !== undefined)
      destination.isPopular = isPopular === true || isPopular === 'true';
    if (isActive !== undefined)
      destination.isActive = isActive === true || isActive === 'true';

    const updated = await destination.save();
    res.status(200).json({
      success: true,
      message: 'Destination updated successfully.',
      destination: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete destination
// @route   DELETE /api/admin/destinations/:id
// @access  Private/Admin
const deleteDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found.',
      });
    }
    res.status(200).json({
      success: true,
      message: 'Destination deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicDestinations,
  getAdminDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
};
