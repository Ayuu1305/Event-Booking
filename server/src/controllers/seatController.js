// server/src/controllers/seatController.js
const Seat = require('../models/Seat');
const asyncHandler = require('../utils/asyncHandler');

exports.getSeatsByEvent = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const seats = await Seat.find({ eventId });
  return res.status(200).json({ seats });
});
