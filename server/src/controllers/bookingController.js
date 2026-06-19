// server/src/controllers/bookingController.js
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const asyncHandler = require('../utils/asyncHandler');

exports.confirmBooking = asyncHandler(async (req, res) => {
  const { reservationId } = req.body;
  const userId = req.user.id; // from JWT middleware, not trusted from body

  if (!reservationId) {
    return res.status(400).json({ message: 'reservationId is required' });
  }

  const now = new Date();

  // Step 1: find the reservation matching ALL required conditions in one query.
  // If ANY of these is false, reservation will be null — same atomic-filter trick as before.
  const reservation = await Reservation.findOne({
    _id: reservationId,
    userId,
    status: 'active',
    expiresAt: { $gt: now }, // strictly greater than now = not expired
  });

  if (!reservation) {
    // Could be: doesn't exist, belongs to someone else, already completed, or expired.
    // We don't reveal which one, to avoid leaking info about other users' reservations.
    return res.status(409).json({
      message: 'Reservation is invalid or has expired. Please reserve your seats again.',
    });
  }

  // Step 2: mark the seats as booked.
  // We filter by reservationId too, not just _id list, as a defensive double-check
  // that these seats actually still point to THIS reservation.
  await Seat.updateMany(
    { reservationId: reservation._id, status: 'reserved' },
    { $set: { status: 'booked' } }
    // note: we KEEP reservedBy as the booking owner, only reservationId could be cleared if desired
  );

  // Step 3: mark the reservation as completed instead of deleting it outright —
  // keeping a record is usually better than hard-deleting (spec says "removes the
  // reservation" — interpreted here as removing it from "active/pending" state,
  // not destroying the booking record entirely. Document this choice in the README.)
  reservation.status = 'completed';
  await reservation.save();

  return res.status(200).json({
    message: 'Booking confirmed',
    reservationId: reservation._id,
    seatNumbers: reservation.seatNumbers,
  });
});