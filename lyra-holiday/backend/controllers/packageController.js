const Package = require('../models/Package');

const parseJsonField = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

// @desc    Get published travel packages for public exploration with filters
// @route   GET /api/packages
// @access  Public
const getPublicPackages = async (req, res, next) => {
  try {
    const {
      search,
      country,
      travelType,
      minPrice,
      maxPrice,
      maxDays,
      featured,
      specialOffer,
      sort,
    } = req.query;

    const filter = { status: 'Published' };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { destination: regex }, { country: regex }];
    }

    if (country && country !== 'All') {
      filter.country = new RegExp(`^${country.trim()}$`, 'i');
    }

    if (travelType && ['Domestic', 'International'].includes(travelType)) {
      filter.travelType = travelType;
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (specialOffer === 'true') {
      filter.isSpecialOffer = true;
    }

    if (maxDays && Number(maxDays) > 0) {
      filter['duration.days'] = { $lte: Number(maxDays) };
    }

    if (minPrice || maxPrice) {
      const priceRange = {};
      if (minPrice && Number(minPrice) >= 0) priceRange.$gte = Number(minPrice);
      if (maxPrice && Number(maxPrice) > 0) priceRange.$lte = Number(maxPrice);
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { discountPrice: { ...priceRange, $ne: null } },
          { discountPrice: null, price: priceRange },
        ],
      });
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { discountPrice: 1, price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'duration_asc') sortOption = { 'duration.days': 1 };

    const packages = await Package.find(filter).sort(sortOption);

    // Collect distinct countries for filter dropdown
    const countries = await Package.distinct('country', { status: 'Published' });

    res.status(200).json({
      success: true,
      count: packages.length,
      countries: countries.sort(),
      packages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single package details
// @route   GET /api/packages/:id
// @access  Public (Published only) / Admin (any status)
const getPackageById = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id);

    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Travel package not found.',
      });
    }

    const isAdmin = req.user && req.user.role === 'admin';
    if (pkg.status !== 'Published' && !isAdmin) {
      return res.status(404).json({
        success: false,
        message: 'This travel package is currently unavailable.',
      });
    }

    res.status(200).json({
      success: true,
      package: pkg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all packages for Admin panel
// @route   GET /api/admin/packages
// @access  Private/Admin
const getAdminPackages = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { destination: regex }, { country: regex }];
    }

    const packages = await Package.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new travel package
// @route   POST /api/admin/packages
// @access  Private/Admin
const createPackage = async (req, res, next) => {
  try {
    const body = req.body;

    const uploadedImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const existingOrUrlImages = parseJsonField(body.imageUrls, []);
    const images = [
      ...(Array.isArray(existingOrUrlImages) ? existingOrUrlImages.filter(Boolean) : []),
      ...uploadedImages,
    ];

    const duration = parseJsonField(body.duration, {
      days: Number(body.days) || 1,
      nights: Number(body.nights) || 0,
    });

    const amenities = parseJsonField(body.amenities, []);
    const availableDates = parseJsonField(body.availableDates, []);
    const itinerary = parseJsonField(body.itinerary, []);

    const price = Number(body.price);
    const discountPrice =
      body.discountPrice !== undefined && body.discountPrice !== '' && body.discountPrice !== null
        ? Number(body.discountPrice)
        : null;

    if (discountPrice !== null && discountPrice > price) {
      return res.status(400).json({
        success: false,
        message: 'Discount price cannot be greater than the original package price.',
      });
    }

    const pkg = await Package.create({
      title: body.title,
      destination: body.destination,
      country: body.country,
      description: body.description,
      images,
      price,
      discountPrice,
      duration: {
        days: Number(duration.days),
        nights: Number(duration.nights),
      },
      travelType: body.travelType || 'International',
      startingLocation: body.startingLocation,
      endingLocation: body.endingLocation,
      hotelDetails: body.hotelDetails,
      transportation: body.transportation,
      foodFacilities: body.foodFacilities,
      amenities: Array.isArray(amenities) ? amenities : [],
      maxTravellers: Number(body.maxTravellers) || 15,
      availableDates: Array.isArray(availableDates) ? availableDates : [],
      itinerary: Array.isArray(itinerary) ? itinerary : [],
      termsAndConditions: body.termsAndConditions,
      cancellationPolicy: body.cancellationPolicy,
      status: body.status || 'Published',
      isFeatured: body.isFeatured === true || body.isFeatured === 'true',
      isSpecialOffer: body.isSpecialOffer === true || body.isSpecialOffer === 'true',
    });

    res.status(201).json({
      success: true,
      message: 'Travel package created successfully.',
      package: pkg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing travel package
// @route   PUT /api/admin/packages/:id
// @access  Private/Admin
const updatePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Travel package not found.',
      });
    }

    const body = req.body;
    const uploadedImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const retainedImages = parseJsonField(body.imageUrls, pkg.images);

    const price = body.price !== undefined ? Number(body.price) : pkg.price;
    const discountPrice =
      body.discountPrice === '' || body.discountPrice === null
        ? null
        : body.discountPrice !== undefined
        ? Number(body.discountPrice)
        : pkg.discountPrice;

    if (discountPrice !== null && discountPrice > price) {
      return res.status(400).json({
        success: false,
        message: 'Discount price cannot exceed original price.',
      });
    }

    const duration = parseJsonField(body.duration, {
      days: body.days !== undefined ? Number(body.days) : pkg.duration.days,
      nights: body.nights !== undefined ? Number(body.nights) : pkg.duration.nights,
    });

    pkg.title = body.title ?? pkg.title;
    pkg.destination = body.destination ?? pkg.destination;
    pkg.country = body.country ?? pkg.country;
    pkg.description = body.description ?? pkg.description;
    pkg.images = [
      ...(Array.isArray(retainedImages) ? retainedImages.filter(Boolean) : pkg.images),
      ...uploadedImages,
    ];
    pkg.price = price;
    pkg.discountPrice = discountPrice;
    pkg.duration = {
      days: Number(duration.days),
      nights: Number(duration.nights),
    };
    pkg.travelType = body.travelType ?? pkg.travelType;
    pkg.startingLocation = body.startingLocation ?? pkg.startingLocation;
    pkg.endingLocation = body.endingLocation ?? pkg.endingLocation;
    pkg.hotelDetails = body.hotelDetails ?? pkg.hotelDetails;
    pkg.transportation = body.transportation ?? pkg.transportation;
    pkg.foodFacilities = body.foodFacilities ?? pkg.foodFacilities;
    if (body.amenities !== undefined) pkg.amenities = parseJsonField(body.amenities, pkg.amenities);
    if (body.maxTravellers !== undefined) pkg.maxTravellers = Number(body.maxTravellers);
    if (body.availableDates !== undefined)
      pkg.availableDates = parseJsonField(body.availableDates, pkg.availableDates);
    if (body.itinerary !== undefined) pkg.itinerary = parseJsonField(body.itinerary, pkg.itinerary);
    pkg.termsAndConditions = body.termsAndConditions ?? pkg.termsAndConditions;
    pkg.cancellationPolicy = body.cancellationPolicy ?? pkg.cancellationPolicy;
    if (body.status !== undefined) pkg.status = body.status;
    if (body.isFeatured !== undefined)
      pkg.isFeatured = body.isFeatured === true || body.isFeatured === 'true';
    if (body.isSpecialOffer !== undefined)
      pkg.isSpecialOffer = body.isSpecialOffer === true || body.isSpecialOffer === 'true';

    const updated = await pkg.save();

    res.status(200).json({
      success: true,
      message: 'Travel package updated successfully.',
      package: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update package availability status (Published / Unpublished / Draft)
// @route   PATCH /api/admin/packages/:id/status
// @access  Private/Admin
const updatePackageStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Draft', 'Published', 'Unpublished'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be Draft, Published, or Unpublished.',
      });
    }

    const pkg = await Package.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Travel package not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: `Package status updated to ${status}.`,
      package: pkg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete travel package
// @route   DELETE /api/admin/packages/:id
// @access  Private/Admin
const deletePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Travel package not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Travel package deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPublicPackages,
  getPackageById,
  getAdminPackages,
  createPackage,
  updatePackage,
  updatePackageStatus,
  deletePackage,
};
