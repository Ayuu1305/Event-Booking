import React, { useState } from 'react';
import Button from '../../components/Button.jsx';
import ErrorBanner from '../../components/ErrorBanner.jsx';
import { holdSeats } from '../reservation/reservationApi';
import { confirmBooking } from './bookingApi';

const BookingConfirm = ({
  eventId,
  selectedSeats,
  reservationId,
  reservationActive,
  onReservationSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleHoldSeats = async () => {
    setLoading(true);
    setError('');
    try {
      // TODO: replace with custom hook triggers or context actions
      const response = await holdSeats(eventId, selectedSeats);
      onReservationSuccess(response.data.reservationId);
    } catch (err) {
      setError('Failed to hold selected seats. They might have been taken.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    setError('');
    try {
      // TODO: replace with actual booking payment processing
      await confirmBooking(reservationId);
      setSuccess(true);
    } catch (err) {
      setError('Checkout failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
        <h4 className="text-green-800 font-bold text-lg">Booking Confirmed!</h4>
        <p className="text-sm text-green-700 mt-1">Your seats have been booked successfully. Enjoy the event!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error} />}

      {!reservationActive ? (
        <Button
          onClick={handleHoldSeats}
          disabled={loading || selectedSeats.length === 0}
          className="w-full justify-center flex"
        >
          {loading ? 'Holding seats...' : 'Hold Selected Seats'}
        </Button>
      ) : (
        <Button
          onClick={handleConfirmBooking}
          disabled={loading}
          variant="success"
          className="w-full justify-center flex"
        >
          {loading ? 'Processing payment...' : 'Confirm & Book Seats'}
        </Button>
      )}
    </div>
  );
};

export default BookingConfirm;
