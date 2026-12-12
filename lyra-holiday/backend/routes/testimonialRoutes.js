const express = require('express');
const router = express.Router();
const { getPublicTestimonials, submitTestimonial } = require('../controllers/testimonialController');

router.get('/', getPublicTestimonials);
router.post('/', submitTestimonial);

module.exports = router;
