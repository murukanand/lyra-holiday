const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const {
  getAdminPackages,
  createPackage,
  updatePackage,
  updatePackageStatus,
  deletePackage,
} = require('../controllers/packageController');

const {
  getAdminDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
} = require('../controllers/destinationController');

const {
  getAdminBookings,
  updateBookingStatus,
} = require('../controllers/bookingController');

const {
  getAdminPayments,
  verifyPayment,
} = require('../controllers/paymentController');

const {
  getAdminUsers,
  toggleUserStatus,
  getAdminStats,
} = require('../controllers/userController');

const {
  getAdminEnquiries,
  updateEnquiry,
  deleteEnquiry,
} = require('../controllers/enquiryController');

const {
  getAdminTestimonials,
  createAdminTestimonial,
  updateTestimonial,
  deleteTestimonial,
} = require('../controllers/testimonialController');

const { updateSettings } = require('../controllers/settingController');

// All routes in this file require authenticated Admin
router.use(protect, adminOnly);

// Dashboard Stats
router.get('/stats', getAdminStats);

// Packages CRUD
router.get('/packages', getAdminPackages);
router.post('/packages', upload.array('images', 10), createPackage);
router.put('/packages/:id', upload.array('images', 10), updatePackage);
router.patch('/packages/:id/status', updatePackageStatus);
router.delete('/packages/:id', deletePackage);

// Standalone image upload helper
router.post('/upload', upload.array('images', 10), (req, res) => {
  const files = (req.files || []).map((f) => `/uploads/${f.filename}`);
  res.status(200).json({ success: true, images: files });
});

// Destinations CRUD
router.get('/destinations', getAdminDestinations);
router.post('/destinations', upload.single('image'), createDestination);
router.put('/destinations/:id', upload.single('image'), updateDestination);
router.delete('/destinations/:id', deleteDestination);

// Bookings management
router.get('/bookings', getAdminBookings);
router.put('/bookings/:id/status', updateBookingStatus);

// Payments verification
router.get('/payments', getAdminPayments);
router.put('/payments/:id/verify', verifyPayment);

// Users management
router.get('/users', getAdminUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);

// Enquiries management
router.get('/enquiries', getAdminEnquiries);
router.put('/enquiries/:id', updateEnquiry);
router.delete('/enquiries/:id', deleteEnquiry);

// Testimonials management
router.get('/testimonials', getAdminTestimonials);
router.post('/testimonials', createAdminTestimonial);
router.put('/testimonials/:id', updateTestimonial);
router.delete('/testimonials/:id', deleteTestimonial);

// Agency settings
router.put('/settings', updateSettings);

module.exports = router;
