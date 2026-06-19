import React, { useState, useEffect } from 'react';
import Seat from './Seat.jsx';
import { getSeats } from './seatApi';
import Spinner from '../../components/Spinner.jsx';
import ErrorBanner from '../../components/ErrorBanner.jsx';

const SeatGrid = ({ eventId, selectedSeats: selectedSeatsProp, onSeatsSelected, disabled, refreshKey = 0 }) => {
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch seats from backend — re-runs whenever eventId OR refreshKey changes
  useEffect(() => {
    const fetchSeats = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getSeats(eventId);
        setSeats(data.seats || []);
      } catch (err) {
        const message = err.response?.data?.message || 'Failed to fetch seats.';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    if (eventId) {
      fetchSeats();
    }
  }, [eventId, refreshKey]);

  // Sync local selectedSeats with parent prop (e.g., when parent resets on timer expire)
  useEffect(() => {
    if (selectedSeatsProp) {
      setSelectedSeats(selectedSeatsProp);
    }
  }, [selectedSeatsProp]);

  // Clear selection if eventId changes
  useEffect(() => {
    setSelectedSeats([]);
  }, [eventId]);

  const handleSeatClick = (seatNumber, status) => {
    if (disabled) return;
    if (status !== 'available') return;

    setSelectedSeats((prev) => {
      const updated = prev.includes(seatNumber)
        ? prev.filter((s) => s !== seatNumber)
        : [...prev, seatNumber];

      if (onSeatsSelected) {
        onSeatsSelected(updated);
      }
      return updated;
    });
  };

  if (loading) {
    return <Spinner size="md" className="py-6" />;
  }

  if (error) {
    return <ErrorBanner message={error} className="my-4" />;
  }

  if (seats.length === 0) {
    return <p className="text-slate-500 text-center py-6">No seats available for this event.</p>;
  }

  // Group seats by row (e.g. "A" from "A1")
  const rowsMap = {};
  seats.forEach((seat) => {
    const row = seat.seatNumber.charAt(0);
    if (!rowsMap[row]) {
      rowsMap[row] = [];
    }
    rowsMap[row].push(seat);
  });

  const sortedRows = Object.keys(rowsMap).sort();

  // Sort seats numerically within each row
  sortedRows.forEach((row) => {
    rowsMap[row].sort((a, b) => {
      const numA = parseInt(a.seatNumber.substring(1), 10);
      const numB = parseInt(b.seatNumber.substring(1), 10);
      return numA - numB;
    });
  });

  return (
    <div className="space-y-6 flex flex-col items-center">
      {/* Stage Indicator */}
      <div className="w-full max-w-md bg-slate-200 h-2 rounded-t-full shadow-inner text-center text-xs font-semibold text-slate-400 py-1 flex items-center justify-center">
        STAGE / SCREEN
      </div>

      {/* Grid */}
      <div className="grid gap-3 p-4 bg-slate-50 rounded-xl overflow-x-auto w-full max-w-2xl border border-slate-100">
        {sortedRows.map((row) => (
          <div key={row} className="flex gap-2 items-center justify-center min-w-max">
            {/* Row Label */}
            <span className="w-6 font-bold text-sm text-slate-400 text-center">{row}</span>

            {/* Seats */}
            {rowsMap[row].map((seat) => {
              const isSelected = selectedSeats.includes(seat.seatNumber);
              const displayStatus = isSelected ? 'selected' : seat.status;

              return (
                <Seat
                  key={seat._id}
                  seatNumber={seat.seatNumber}
                  status={displayStatus}
                  onClick={() => handleSeatClick(seat.seatNumber, seat.status)}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center text-sm font-medium text-slate-600 pt-2">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-seat-available rounded"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-seat-selected rounded"></div>
          <span>Selected</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-seat-reserved rounded"></div>
          <span>Reserved (Held)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-seat-booked rounded"></div>
          <span>Booked</span>
        </div>
      </div>
    </div>
  );
};

export default SeatGrid;
