import React from 'react';
import { Link } from 'react-router-dom';

const EventCard = ({ event }) => {
  // Format ISO date string from MongoDB into readable format
  const formattedDate = event.dateTime
    ? new Date(event.dateTime).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Date TBD';

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-32 flex items-center justify-center p-4">
        <h3 className="text-white text-xl font-bold text-center line-clamp-2">{event.name}</h3>
      </div>
      
      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          <div className="flex items-center text-sm text-slate-500">
            <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formattedDate}</span>
          </div>
          
          <div className="flex items-center text-sm text-slate-500">
            <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-50">
          <span className="text-xs text-slate-400 font-semibold">{event.totalSeats} seats total</span>
          <Link
            to={`/events/${event._id}`}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Book Seats &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;