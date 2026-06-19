// client/src/features/events/eventApi.js
import api from '../../utils/axiosInstance';

export const getEvents = async () => {
  const response = await api.get('/events');
  return response.data; // { events: [...] }
};

export const getEventDetails = async (eventId) => {
  const response = await api.get(`/events/${eventId}`);
  return response.data; // { event: {...} }
};