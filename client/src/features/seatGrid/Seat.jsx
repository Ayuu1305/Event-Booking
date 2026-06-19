import React from 'react';

/**
 * Seat Component - Pure Presentation
 * Accepts:
 *   - status: 'available' | 'selected' | 'reserved' | 'booked' | 'disabled'
 *   - seatNumber: string
 *   - onClick: function
 */
const Seat = ({ status, seatNumber, onClick }) => {
  // Mapping statuses to the Tailwind classes defined in our theme extension
  const statusClasses = {
    available: 'bg-seat-available hover:bg-green-600 text-white focus:ring-green-400',
    selected: 'bg-seat-selected hover:bg-blue-600 text-white focus:ring-blue-400',
    reserved: 'bg-seat-reserved text-slate-900 cursor-not-allowed focus:ring-yellow-400',
    booked: 'bg-seat-booked text-white cursor-not-allowed focus:ring-red-400',
    disabled: 'bg-seat-disabled text-slate-400 cursor-not-allowed',
  };

  const isDisabled = ['reserved', 'booked', 'disabled'].includes(status);

  return (
    <button
      type="button"
      onClick={!isDisabled ? onClick : undefined}
      disabled={isDisabled}
      className={`w-10 h-10 rounded-md font-semibold text-xs flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 ${statusClasses[status] || statusClasses.disabled}`}
      title={`Seat ${seatNumber} (${status})`}
    >
      {seatNumber}
    </button>
  );
};

export default Seat;
