const express = require('express');
const router = express.Router();
const { submitPayment, getMyPayments } = require('../controllers/paymentController');
const { protect, userOnly } = require('../middleware/authMiddleware');

router.post('/submit', protect, userOnly, submitPayment);
router.get('/my-payments', protect, userOnly, getMyPayments);

module.exports = router;
