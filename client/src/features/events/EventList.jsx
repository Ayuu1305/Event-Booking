// client/src/features/events/EventList.jsx
import React, { useState, useEffect } from 'react';
import EventCard from './EventCard.jsx';
import Spinner from '../../components/Spinner.jsx';
import ErrorBanner from '../../components/ErrorBanner.jsx';
import { getEvents } from './eventApi';

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getEvents(); // { events: [...] }
        setEvents(data.events);
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to fetch events.';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) return <Spinner size="lg" className="py-12" />;
  if (error) return <ErrorBanner message={error} className="my-4" />;

  if (events.length === 0) {
    return <p className="text-slate-500 text-center py-12">No events available right now.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </div>
  );
};

export default EventList;