// server/src/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const env = require('./config/env');
const Event = require('./models/Event');
const Seat = require('./models/Seat');
const Reservation = require('./models/Reservation');

const TOTAL_SEATS = 10;

async function seed() {
  await mongoose.connect(env.MONGO_URI);
  console.log('Connected for seeding...');

  // wipe existing data so this script is safely re-runnable
  await Event.deleteMany({});
  await Seat.deleteMany({});
  await Reservation.deleteMany({});

  const event = await Event.create({
    name: 'SortMyScene Launch Night',
    dateTime: new Date('2026-08-15T19:00:00'),
    venue: 'Mumbai Convention Hall',
    totalSeats: TOTAL_SEATS,
  });

  const seatDocs = [];
  for (let i = 1; i <= TOTAL_SEATS; i++) {
    seatDocs.push({
      eventId: event._id,
      seatNumber: `A${i}`,
      status: 'available',
    });
  }

  await Seat.insertMany(seatDocs);

  console.log('Seed complete.');
  console.log('Event ID:', event._id.toString());
  console.log(`Created ${TOTAL_SEATS} seats: A1 - A${TOTAL_SEATS}`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});