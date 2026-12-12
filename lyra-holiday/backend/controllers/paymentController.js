const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

// @desc    Submit a payment record (Cash / Bank Transfer / Online Gateway Pending Verification)
// @route   POST /api/payments/submit
// @access  Private (User)
const submitPayment = async (req, res, next) => {
  try {
    const { bookingId, paymentMethod, transactionReference = '', notes = '' } = req.body;

    if (!bookingId || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID and payment method are required.',
      });
    }

    if (!['Cash', 'Bank Transfer', 'Online'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method selected.',
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this booking.',
      });
    }

    if (['Cancelled', 'Rejected'].includes(booking.bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Payments cannot be submitted for cancelled or rejected bookings.',
      });
    }

    if (booking.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'This booking is already marked as Paid.',
      });
    }

    if (paymentMethod === 'Bank Transfer' && !transactionReference.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a bank transaction reference number.',
      });
    }

    // Security: Always set Pending until verified by payment gateway webhook or authorized Admin
    const payment = await Payment.create({
      bookingId: booking._id,
      bookingCode: booking.bookingId,
      userId: req.user._id,
      amount: booking.totalAmount,
      paymentMethod,
      paymentStatus: 'Pending',
      transactionReference:
        transactionReference.trim() ||
        (paymentMethod === 'Cash'
          ? `CASH-REQ-${Date.now()}`
          : `ONLINE-INTENT-${Date.now()}`),
      notes: notes.trim(),
    });

    booking.paymentStatus = 'Pending';
    await booking.save();

    res.status(201).json({
      success: true,
      message:
        'Payment details submitted! Status is Pending until verified by our finance team or payment gateway.',
      payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's payment history
// @route   GET /api/payments/my-payments
// @access  Private (User)
const getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate({
        path: 'bookingId',
        select: 'bookingId travelDate totalAmount bookingStatus packageId',
        populate: { path: 'packageId', select: 'title destination' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments for Admin
// @route   GET /api/admin/payments
// @access  Private/Admin
const getAdminPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('userId', 'name email phone')
      .populate({
        path: 'bookingId',
        select: 'bookingId bookingStatus paymentStatus totalAmount packageId',
        populate: { path: 'packageId', select: 'title destination' },
      })
      .populate('verifiedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin verifies or updates a payment status
// @route   PUT /api/admin/payments/:id/verify
// @access  Private/Admin
const verifyPayment = async (req, res, next) => {
  try {
    const { paymentStatus, notes } = req.body;
    const allowed = ['Unpaid', 'Pending', 'Paid', 'Failed', 'Refunded'];

    if (!allowed.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment status.',
      });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found.',
      });
    }

    payment.paymentStatus = paymentStatus;
    if (notes !== undefined) payment.notes = notes;
    if (['Paid', 'Refunded', 'Failed'].includes(paymentStatus)) {
      payment.verifiedBy = req.user._id;
      payment.verifiedAt = new Date();
    }
    await payment.save();

    // Sync parent booking paymentStatus
    await Booking.findByIdAndUpdate(payment.bookingId, { paymentStatus });

    const populated = await Payment.findById(payment._id)
      .populate('userId', 'name email')
      .populate('verifiedBy', 'name');

    res.status(200).json({
      success: true,
      message: `Payment status verified as ${paymentStatus}.`,
      payment: populated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitPayment,
  getMyPayments,
  getAdminPayments,
  verifyPayment,
};
