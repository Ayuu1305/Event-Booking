import { useState } from 'react';
import { holdSeats, releaseSeats } from './reservationApi';

/**
 * Custom Hook: useReservation
 * Manages states for temporary seat hold reservations
 */
const useReservation = () => {
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createHold = async (eventId, seatNumbers) => {
    // TODO: implement actual state updates and error handling with reservationApi holdSeats
    setLoading(true);
    setError(null);
    try {
      console.log('Hook useReservation: hold seats stub triggered');
      const response = await holdSeats(eventId, seatNumbers);
      setReservation(response.data);
      setLoading(false);
      return response.data;
    } catch (err) {
      setError('Failed to hold seats');
      setLoading(false);
      throw err;
    }
  };

  const cancelHold = async (resId) => {
    // TODO: implement state cleanup and api triggers with reservationApi releaseSeats
    setLoading(true);
    try {
      console.log('Hook useReservation: cancel seats stub triggered');
      await releaseSeats(resId);
      setReservation(null);
      setLoading(false);
    } catch (err) {
      setError('Failed to cancel hold');
      setLoading(false);
    }
  };

  return {
    reservation,
    loading,
    error,
    createHold,
    cancelHold,
  };
};

export default useReservation;
