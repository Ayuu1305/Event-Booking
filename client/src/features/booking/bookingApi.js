// client/src/features/booking/bookingApi.js
import api from '../../utils/axiosInstance';

/**
 * Confirm a reservation — converts active reservation into a completed booking.
 * POST /api/bookings
 * Body: { reservationId }
 * Returns: { message, reservationId, seatNumbers }
 */
export const confirmBooking = async (reservationId) => {
  const response = await api.post('/bookings', { reservationId });
  return response.data; // { message, reservationId, seatNumbers }
};

/**
 * Get booking history for the current authenticated user
 */
export const getMyBookings = async () => {
  const response = await api.get('/bookings/my-bookings');
  return response.data;
};

