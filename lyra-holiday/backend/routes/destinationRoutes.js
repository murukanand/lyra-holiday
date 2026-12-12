const express = require('express');
const router = express.Router();
const { getPublicDestinations } = require('../controllers/destinationController');

router.get('/', getPublicDestinations);

module.exports = router;
