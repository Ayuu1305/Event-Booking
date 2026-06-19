import React from 'react';
import EventList from '../features/events/EventList.jsx';

const EventsPage = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Explore Live Events</h1>
        <p className="text-slate-500 mt-1">Select an event below to book your seats.</p>
      </div>
      
      {/* Event List Feature Component */}
      <EventList />
    </div>
  );
};

export default EventsPage;
