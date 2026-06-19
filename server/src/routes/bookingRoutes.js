// server/src/routes/bookingRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const bookingController = require('../controllers/bookingController');

router.post('/', authMiddleware, bookingController.confirmBooking);

module.exports = router;