const express = require('express');
const router = express.Router();
const { getPublicPackages, getPackageById } = require('../controllers/packageController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.get('/', getPublicPackages);
router.get('/:id', optionalAuth, getPackageById);

module.exports = router;
