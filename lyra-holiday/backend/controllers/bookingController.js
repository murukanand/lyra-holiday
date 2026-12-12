const Booking = require('../models/Booking');
const Package = require('../models/Package');
const Setting = require('../models/Setting');
const generateBookingId = require('../utils/bookingId');

// @desc    Create a new booking (calculates pricing strictly on backend)
// @route   POST /api/bookings
// @access  Private (Customer only)
const createBooking = async (req, res, next) => {
  try {
    const {
      packageId,
      contactName,
      contactEmail,
      contactPhone,
      travelDate,
      adults,
      children = 0,
      specialRequirements = '',
    } = req.body;

    if (!packageId || !travelDate || !adults) {
      return res.status(400).json({
        success: false,
        message: 'Package, travel date, and number of adults are required.',
      });
    }

    const adultCount = Number(adults);
    const childCount = Number(children) || 0;

    if (!Number.isInteger(adultCount) || adultCount < 1) {
      return res.status(400).json({
        success: false,
        message: 'At least 1 adult traveller is required.',
      });
    }

    if (!Number.isInteger(childCount) || childCount < 0) {
      return res.status(400).json({
        success: false,
        message: 'Children count must be a non-negative integer.',
      });
    }

    const pkg = await Package.findById(packageId);
    if (!pkg || pkg.status !== 'Published') {
      return res.status(404).json({
        success: false,
        message: 'This travel package is unavailable for booking.',
      });
    }

    const totalTravellers = adultCount + childCount;
    if (totalTravellers > pkg.maxTravellers) {
      return res.status(400).json({
        success: false,
        message: `Maximum ${pkg.maxTravellers} travellers allowed per booking for this package.`,
      });
    }

    const parsedDate = new Date(travelDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid travel date.',
      });
    }

    // Never trust frontend price: fetch package pricing and agency child ratio from DB
    const settings = await Setting.findOne();
    const childRatio = settings?.childPriceRatio ?? 0.7;

    const effectiveAdultPrice =
      pkg.discountPrice !== null && pkg.discountPrice !== undefined && pkg.discountPrice < pkg.price
        ? pkg.discountPrice
        : pkg.price;

    const discountPerPerson =
      pkg.discountPrice !== null && pkg.discountPrice !== undefined && pkg.discountPrice < pkg.price
        ? pkg.price - pkg.discountPrice
        : 0;

    const adultSubtotal = adultCount * effectiveAdultPrice;
    const childSubtotal = Math.round(childCount * effectiveAdultPrice * childRatio);
    const totalAmount = adultSubtotal + childSubtotal;

    const booking = await Booking.create({
      bookingId: generateBookingId(),
      userId: req.user._id,
      packageId: pkg._id,
      contactName: (contactName || req.user.name).trim(),
      contactEmail: (contactEmail || req.user.email).trim().toLowerCase(),
      contactPhone: (contactPhone || req.user.phone).trim(),
      travelDate: parsedDate,
      adults: adultCount,
      children: childCount,
      specialRequirements: specialRequirements.trim(),
      unitPrice: pkg.price,
      discountPerPerson,
      totalAmount,
      bookingStatus: 'Pending',
      paymentStatus: 'Unpaid',
    });

    const populated = await Booking.findById(booking._id).populate(
      'packageId',
      'title destination country images duration price discountPrice travelType'
    );

    res.status(201).json({
      success: true,
      message: 'Your holiday booking has been submitted and is pending confirmation.',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private (User)
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate(
        'packageId',
        'title destination country images duration price discountPrice travelType startingLocation endingLocation'
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking details (User owns booking OR Admin)
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('packageId')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const isOwner = booking.userId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You cannot view another customer’s booking.',
      });
    }

    res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request cancellation for a booking
// @route   PUT /api/bookings/:id/cancel-request
// @access  Private (User)
const requestCancellation = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this booking.',
      });
    }

    if (['Cancelled', 'Completed', 'Rejected'].includes(booking.bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: `Cannot request cancellation for a ${booking.bookingStatus.toLowerCase()} booking.`,
      });
    }

    booking.cancellationRequested = true;
    booking.cancellationReason = req.body.reason?.trim() || 'Requested by customer';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Cancellation request submitted for administrator review.',
      booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings for Admin
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getAdminBookings = async (req, res, next) => {
  try {
    const { status, paymentStatus, search } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.bookingStatus = status;
    if (paymentStatus && paymentStatus !== 'All') filter.paymentStatus = paymentStatus;

    let bookings = await Booking.find(filter)
      .populate('packageId', 'title destination country duration price discountPrice')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      bookings = bookings.filter(
        (b) =>
          b.bookingId.toLowerCase().includes(q) ||
          b.contactName.toLowerCase().includes(q) ||
          b.contactEmail.toLowerCase().includes(q) ||
          b.packageId?.title?.toLowerCase().includes(q)
      );
    }

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status by Admin
// @route   PUT /api/admin/bookings/:id/status
// @access  Private/Admin
const updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus, adminNotes } = req.body;
    const allowedStatuses = ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];

    if (!allowedStatuses.includes(bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking status.',
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    booking.bookingStatus = bookingStatus;
    if (adminNotes !== undefined) booking.adminNotes = adminNotes;
    if (bookingStatus === 'Cancelled') booking.cancellationRequested = false;

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate('packageId', 'title destination country duration')
      .populate('userId', 'name email phone');

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${bookingStatus}.`,
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  requestCancellation,
  getAdminBookings,
  updateBookingStatus,
};
