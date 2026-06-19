// server/src/controllers/reservationController.js
const mongoose = require('mongoose');
const Seat = require('../models/Seat');
const Reservation = require('../models/Reservation');
const asyncHandler = require('../utils/asyncHandler');

const RESERVATION_TTL_MS = 10 * 60 * 1000; // 10 minutes

// Step A: release any expired reservations for this event before checking availability
async function releaseExpiredSeats(eventId) {
  const now = new Date();

  const expired = await Reservation.find({
    eventId,
    status: 'active',
    expiresAt: { $lt: now },
  });

  if (expired.length === 0) return;

  const expiredIds = expired.map((r) => r._id);

  // Free the seats tied to expired reservations
  await Seat.updateMany(
    { reservationId: { $in: expiredIds } },
    { $set: { status: 'available', reservedBy: null, reservationId: null } }
  );

  // Mark reservations as expired so we don't reprocess them
  await Reservation.updateMany(
    { _id: { $in: expiredIds } },
    { $set: { status: 'expired' } }
  );
}

exports.reserveSeats = asyncHandler(async (req, res) => {
  const { eventId, seatNumbers } = req.body;
  const userId = req.user.id; // set by authMiddleware from the JWT — never trust req.body for this

  if (!eventId || !Array.isArray(seatNumbers) || seatNumbers.length === 0) {
    return res.status(400).json({ message: 'eventId and seatNumbers[] are required' });
  }

  // Step A
  await releaseExpiredSeats(eventId);

  // Step B: pre-generate the reservation ID, don't write Reservation doc yet
  const reservationId = new mongoose.Types.ObjectId();
  const lockedSeats = [];
  let failedSeat = null;

  // Step C: try to atomically lock each seat
  for (const seatNumber of seatNumbers) {
    const updated = await Seat.findOneAndUpdate(
      { eventId, seatNumber, status: 'available' },
      { $set: { status: 'reserved', reservedBy: userId, reservationId } },
      { new: true }
    );

    if (!updated) {
      failedSeat = seatNumber;
      break; // stop trying further seats, go straight to rollback
    }

    lockedSeats.push(updated);
  }

  // Step D: rollback on partial failure
  if (failedSeat) {
    if (lockedSeats.length > 0) {
      await Seat.updateMany(
        { _id: { $in: lockedSeats.map((s) => s._id) } },
        { $set: { status: 'available', reservedBy: null, reservationId: null } }
      );
    }

    return res.status(409).json({
      message: `Seat ${failedSeat} is no longer available. Please reselect your seats.`,
    });
  }

  // Step E: all seats locked successfully — now create the Reservation doc
  const expiresAt = new Date(Date.now() + RESERVATION_TTL_MS);

  const reservation = await Reservation.create({
    _id: reservationId, // use the pre-generated id, keeping seats and reservation in sync
    userId,
    eventId,
    seatNumbers,
    expiresAt,
    status: 'active',
  });

  return res.status(201).json({ reservation });
});

exports.getActiveReservation = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user.id;

  if (!eventId) {
    return res.status(400).json({ message: 'eventId is required' });
  }

  // Release expired ones first so we don't accidentally return an expired one
  await releaseExpiredSeats(eventId);

  const now = new Date();
  const reservation = await Reservation.findOne({
    eventId,
    userId,
    status: 'active',
    expiresAt: { $gt: now },
  });

  if (!reservation) {
    return res.status(200).json({ reservation: null });
  }

  return res.status(200).json({ reservation });
});