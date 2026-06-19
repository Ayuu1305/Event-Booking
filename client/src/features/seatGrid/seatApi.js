import api from '../../utils/axiosInstance';

export const getSeats = async (eventId) => {
  const response = await api.get(`/seats/${eventId}`);
  return response.data; // { seats: [...] }
};
