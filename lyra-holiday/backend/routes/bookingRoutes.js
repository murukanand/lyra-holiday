const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  getBookingById,
  requestCancellation,
} = require('../controllers/bookingController');
const { protect, userOnly } = require('../middleware/authMiddleware');

router.post('/', protect, userOnly, createBooking);
router.get('/my-bookings', protect, userOnly, getMyBookings);
router.get('/:id', protect, getBookingById);
router.put('/:id/cancel-request', protect, userOnly, requestCancellation);

module.exports = router;
