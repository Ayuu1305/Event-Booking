# SortMyScene - Event Seat Booking System

SortMyScene is a full-stack MERN (MongoDB, Express, React, Node.js) application that allows users to view live events, select interactive seats, reserve them temporarily, and confirm bookings.

## 🚀 Features Integrated

- **User Authentication**: Secure Login & Registration using JWT (JSON Web Tokens) and bcrypt password hashing. Includes robust frontend validation.
- **Protected Routes**: Core application routes (Home, Event Details) are protected and require the user to be logged in. Unauthenticated users are shown a clean "Authentication Required" prompt.
- **Interactive Seat Grid**: Visual seating plan where users can select seats. Colors denote seat statuses (Available, Selected, Reserved, Booked).
- **Concurrency & Temporary Reservations**:
  - When seats are selected and "Reserve" is clicked, the server holds them for 10 minutes.
  - A countdown timer handles the 10-minute hold.
  - If a user navigates away and comes back within 10 minutes, their active reservation and timer are automatically restored.
  - If the timer hits zero, the seats are released back to the public pool automatically.
- **Booking Confirmation**: Converts a temporary reservation into a final booking, marking the seats as officially "booked".

---

## 🧠 Assumptions & Design Decisions

### Avoiding Double Booking (Concurrency Control)
To prevent two users from booking the same seat simultaneously, the system uses **Atomic Operations** in MongoDB. 
When a user attempts to reserve seats, the backend uses `findOneAndUpdate` with a strict filter: `{ eventId, seatNumber, status: 'available' }`. 
- If another user has already reserved or booked the seat, the `status` will no longer be `'available'`, and the database will return `null` instead of updating it. 
- If this happens, the entire reservation is rolled back, and an error is sent to the frontend informing the user that the seat is no longer available. This ensures complete data integrity without needing heavy external locking mechanisms.

### Other Assumptions
- **User Authentication**: Assumed that the system requires users to have an account to book tickets. This ensures reservations can be tied to a specific user identity.
- **Seat Auto-Release**: Instead of a background cron job checking for expired reservations continuously, the system evaluates and releases expired seats *on-demand* whenever a user attempts to fetch or reserve seats. This keeps the backend lightweight.
- **Event Management**: Assumed that events are created by admins via a seed script for the scope of this assignment, rather than building a full admin dashboard.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, React Router DOM, Axios, JWT-Decode.
- **Backend**: Node.js, Express, MongoDB (Mongoose).

---

## 🚦 Getting Started

### 1. Start the Backend Server

Open a terminal in the `server` directory and install dependencies, then start the dev server:

```bash
cd server
npm install
npm run dev
```

_The server runs on `http://localhost:5000` by default (configurable via `.env`)._

### 2. Start the Frontend Client

Open a new terminal in the `client` directory and install dependencies, then start the Vite dev server:

```bash
cd client
npm install
npm run dev
```

_The client runs on `http://localhost:3000` by default._

---

## 🗺️ Application Architecture & Pages

### Frontend Pages

- `/` (**Protected**): **Home / Events Page** - Displays a list of all upcoming live events.
- `/events/:id` (**Protected**): **Event Details Page** - The core booking interface. Displays event info, the interactive seat grid, the reservation timer, and the final booking summary checkout.
- `/login` (**Public**): **Login Page** - Standard sign-in page with email/password validation.
- `/register` (**Public**): **Registration Page** - Standard sign-up page with name, email, password, and password confirmation validation.

### Backend API Routes

All routes are prefixed with `/api`.

**Auth (`/api/auth`)**

- `POST /register` - Register a new user.
- `POST /login` - Authenticate an existing user and return a JWT.
- `GET /me` - Fetch the currently logged-in user's data (requires JWT).

**Events (`/api/events`)**

- `GET /` - Fetch all events.
- `GET /:id` - Fetch details for a specific event.

**Seats (`/api/seats`)**

- `GET /:eventId` - Fetch all seats and their current status (available, reserved, booked) for a specific event.

**Reservations (`/api/reserve`)**

- `POST /` - Creates a temporary 10-minute hold on selected seats. (Requires JWT).
- `GET /active/:eventId` - Checks if the current user has an active, unexpired reservation for an event and restores it. (Requires JWT).

**Bookings (`/api/bookings`)**

- `POST /` - Confirms an active reservation and permanently books the seats. (Requires JWT).
- `GET /my-bookings` - Fetch the booking history for the logged-in user. (Requires JWT).

---

## 🎟️ How to Add More Events

Because there is no "Admin UI" implemented yet, events and their seating arrangements must be added directly to the database. We have provided a handy script to do this automatically.

1. Open `server/scripts/seed.js` in your code editor.
2. Modify the details of the event you wish to create:
   ```javascript
   const newEvent = await Event.create({
     name: "SortMyScene Launch Night",
     dateTime: new Date("2026-08-15T19:00:00Z"),
     venue: "Mumbai Convention Hall",
     totalSeats: 30,
     pricePerSeat: 45,
   });
   ```
3. Adjust the grid layout. If you want 3 rows of 10 seats, leave it as is. If you want 5 rows (`A` through `E`) of 20 seats, adjust the variables:
   ```javascript
   const rows = ["A", "B", "C", "D", "E"];
   const seatsPerRow = 20;
   ```
4. Run the script from the `server` directory:
   ```bash
   cd server
   node scripts/seed.js
   ```
   The script will output the new Event's ID and confirm the seats have been generated. Refresh the React app home page to see your new event!
