const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const Event = require('../src/models/Event');
const Seat = require('../src/models/Seat');

const seedEvent = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    // 1. Create a new event
    // You can modify these details to create different events
    const newEvent = await Event.create({
      name: 'Summer Music Festival 2026',
      dateTime: new Date('2026-08-20T18:00:00Z'),
      venue: 'Open Air Arena',
      totalSeats: 30, // We will create 30 seats (3 rows of 10)
      pricePerSeat: 75, 
    });

    console.log(`Event Created: ${newEvent.name} (ID: ${newEvent._id})`);

    // 2. Generate Seats for this event
    const seatDocs = [];
    const rows = ['A', 'B', 'C']; // 3 rows
    const seatsPerRow = 10; // 10 seats per row = 30 total seats

    for (let row of rows) {
      for (let i = 1; i <= seatsPerRow; i++) {
        seatDocs.push({
          eventId: newEvent._id,
          seatNumber: `${row}${i}`, // e.g., A1, A2, B1, etc.
          status: 'available'
        });
      }
    }

    // Insert all seats in bulk
    await Seat.insertMany(seatDocs);
    console.log(`Successfully generated ${seatDocs.length} seats for the event.`);

    process.exit();
  } catch (err) {
    console.error('Error seeding event:', err);
    process.exit(1);
  }
};

seedEvent();
