// server/src/routes/reservationRoutes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const reservationController = require('../controllers/reservationController');

router.post('/', authMiddleware, reservationController.reserveSeats);
router.get('/active/:eventId', authMiddleware, reservationController.getActiveReservation);

module.exports = router;