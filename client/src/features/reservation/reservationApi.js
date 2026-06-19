// client/src/features/reservation/reservationApi.js
import api from '../../utils/axiosInstance';

/**
 * Reserve specific seats — userId is extracted server-side from JWT
 * POST /api/reserve
 * Body: { eventId, seatNumbers }
 * Returns: { reservation: { _id, expiresAt, seatNumbers } }
 */
export const reserveSeats = async (eventId, seatNumbers) => {
  const response = await api.post('/reserve', { eventId, seatNumbers });
  return response.data; // { reservation: { _id, expiresAt, seatNumbers } }
};

/**
 * Fetch active reservation for the user and event
 * GET /api/reserve/active/:eventId
 * Returns: { reservation: { _id, expiresAt, seatNumbers } | null }
 */
export const getActiveReservation = async (eventId) => {
  const response = await api.get(`/reserve/active/${eventId}`);
  return response.data;
};

