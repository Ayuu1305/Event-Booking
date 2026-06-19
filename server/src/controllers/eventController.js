// server/src/controllers/eventController.js
const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');

exports.getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({}).sort({ dateTime: 1 }); // soonest first
  return res.status(200).json({ events });
});

exports.getEventById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const event = await Event.findById(id);

  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  return res.status(200).json({ event });
});