import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import SeatGrid from '../features/seatGrid/SeatGrid.jsx';
import ReservationTimer from '../features/reservation/ReservationTimer.jsx';
import { getEventDetails } from '../features/events/eventApi';
import { reserveSeats, getActiveReservation } from '../features/reservation/reservationApi';
import { confirmBooking } from '../features/booking/bookingApi';
import Spinner from '../components/Spinner.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import Button from '../components/Button.jsx';

const EventDetailPage = () => {
  const { id } = useParams();

  // Event fetch state
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Seat selection state (managed here, passed down to SeatGrid)
  const [selectedSeats, setSelectedSeats] = useState([]);

  // Reservation state
  const [reservationId, setReservationId] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null); // ISO string from server
  const [reserving, setReserving] = useState(false);
  const [reserveError, setReserveError] = useState('');
  const [expiredError, setExpiredError] = useState('');

  // Booking confirmation state
  const [confirming, setConfirming] = useState(false);
  const [bookError, setBookError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [seatRefreshKey, setSeatRefreshKey] = useState(0);

  // Derived: is there an active unexpired reservation?
  const reservationActive = !!reservationId && !!expiresAt;

  // ── Fetch event ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getEventDetails(id);
        setEvent(data.event);

        // Check for an existing active reservation
        try {
          const resData = await getActiveReservation(id);
          if (resData && resData.reservation) {
            setReservationId(resData.reservation._id);
            setExpiresAt(resData.reservation.expiresAt);
            setSelectedSeats(resData.reservation.seatNumbers);
          }
        } catch (resErr) {
          console.error("Failed to check active reservation", resErr);
        }
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to fetch event details.';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchEventDetails();
  }, [id]);

  // ── Reserve seats ────────────────────────────────────────────────────────────
  const handleReserve = async () => {
    if (selectedSeats.length === 0) return;

    setReserving(true);
    setReserveError('');
    setExpiredError('');
    try {
      const data = await reserveSeats(id, selectedSeats);
      const { reservation } = data;
      setReservationId(reservation._id);
      setExpiresAt(reservation.expiresAt);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to reserve seats. Please try again.';
      setReserveError(message);
    } finally {
      setReserving(false);
    }
  };

  // ── Confirm booking ───────────────────────────────────────────────────────────
  const handleConfirm = async () => {
    setConfirming(true);
    setBookError('');
    try {
      const data = await confirmBooking(reservationId);
      // Success — clear reservation, store booked seats, refresh seat grid
      setBookingSuccess(true);
      setBookedSeats(data.seatNumbers || []);
      setReservationId(null);
      setExpiresAt(null);
      setSelectedSeats([]);
      setSeatRefreshKey((k) => k + 1); // triggers SeatGrid re-fetch
    } catch (err) {
      const raw = err.response?.data?.message || 'Booking failed. Please try again.';
      // Distinguish server-side error categories for a clearer UX message
      if (raw.toLowerCase().includes('expired')) {
        setBookError('Your reservation has expired. Please re-select your seats and try again.');
        setReservationId(null);
        setExpiresAt(null);
        setSelectedSeats([]);
      } else if (raw.toLowerCase().includes('booked') || raw.toLowerCase().includes('already')) {
        setBookError('Some seats were already booked by another user. Please choose different seats.');
      } else {
        setBookError(raw);
      }
    } finally {
      setConfirming(false);
    }
  };

  // ── Timer expiry ─────────────────────────────────────────────────────────────
  const handleTimerExpire = () => {
    setReservationId(null);
    setExpiresAt(null);
    setSelectedSeats([]);
    setExpiredError('Your reservation expired. Please re-select your seats.');
  };

  // ── Early returns ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <ErrorBanner message={error} />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="py-6">
        <ErrorBanner message="Event not found." />
      </div>
    );
  }

  const formattedDate = event.dateTime
    ? new Date(event.dateTime).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Date TBD';

  const pricePerSeat = event.pricePerSeat || 45;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 py-6">

      {/* ── Left: Event info + seat grid ───────────────────────────────── */}
      <div className="lg:col-span-2 space-y-6">

        {/* Event header */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded uppercase tracking-wider">
            Live Booking
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">{event.name}</h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600">
            <div>
              <p className="font-semibold text-slate-400 uppercase text-xs tracking-wider">Date &amp; Time</p>
              <p className="mt-1 font-medium">{formattedDate}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-400 uppercase text-xs tracking-wider">Venue</p>
              <p className="mt-1 font-medium">{event.venue}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-400 uppercase text-xs tracking-wider">Total Seats</p>
              <p className="mt-1 font-medium">{event.totalSeats}</p>
            </div>
          </div>
        </div>

        {/* Seat grid */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Select Your Seats</h3>
          <SeatGrid
            eventId={id}
            selectedSeats={selectedSeats}
            onSeatsSelected={setSelectedSeats}
            disabled={reservationActive}
            refreshKey={seatRefreshKey}
          />
        </div>
      </div>

      {/* ── Right: Timer + Booking summary ─────────────────────────────── */}
      <div className="space-y-6">

        {/* Reservation timer */}
        {reservationActive && (
          <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200 shadow-sm">
            <h3 className="text-yellow-800 font-semibold mb-3 text-center">Temporary Reservation Active</h3>
            <ReservationTimer expiresAt={expiresAt} onExpire={handleTimerExpire} />
          </div>
        )}

        {/* Booking success banner */}
        {bookingSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <svg className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <h3 className="text-green-800 font-bold text-base">Booking Confirmed!</h3>
            </div>
            <p className="text-green-700 text-sm">Your seats have been booked successfully.</p>
            <p className="text-green-800 font-semibold text-sm mt-1">Seats: {bookedSeats.join(', ')}</p>
          </div>
        )}

        {/* Expiry error */}
        {expiredError && <ErrorBanner message={expiredError} />}

        {/* Reserve error */}
        {reserveError && <ErrorBanner message={reserveError} />}

        {/* Booking error */}
        {bookError && <ErrorBanner message={bookError} />}

        {/* Booking summary panel */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Booking Summary</h3>

          {selectedSeats.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">
              No seats selected yet. Click on available seats to begin.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Seats chosen:</span>
                <span className="font-semibold text-slate-800">{selectedSeats.join(', ')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Price per seat:</span>
                <span className="font-medium text-slate-800">${pricePerSeat}</span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-base">
                <span>Total Due:</span>
                <span>${selectedSeats.length * pricePerSeat}</span>
              </div>

              {/* Reserve button — shown when no active reservation */}
              {!reservationActive && (
                <Button
                  onClick={handleReserve}
                  disabled={reserving || selectedSeats.length === 0}
                  className="w-full justify-center flex"
                >
                  {reserving ? 'Reserving seats…' : `Reserve ${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''}`}
                </Button>
              )}

              {/* Confirm Booking button — shown only during active reservation */}
              {reservationActive && (
                <Button
                  variant="success"
                  className="w-full justify-center flex"
                  disabled={confirming}
                  onClick={handleConfirm}
                >
                  {confirming ? 'Confirming booking…' : 'Confirm & Book Seats'}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;

