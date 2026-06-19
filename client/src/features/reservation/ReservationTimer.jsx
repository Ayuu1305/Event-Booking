import React, { useState, useEffect, useRef } from 'react';

/**
 * ReservationTimer
 * Props:
 *   expiresAt — ISO string from server (e.g. reservation.expiresAt)
 *   onExpire  — callback fired when countdown hits 0
 */
const ReservationTimer = ({ expiresAt, onExpire }) => {
  const getSecondsLeft = () => {
    const diff = Math.floor((new Date(expiresAt) - Date.now()) / 1000);
    return diff > 0 ? diff : 0;
  };

  const [timeLeft, setTimeLeft] = useState(getSecondsLeft);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (timeLeft <= 0) {
      onExpireRef.current?.();
      return;
    }

    const timer = setInterval(() => {
      const remaining = getSecondsLeft();
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        onExpireRef.current?.();
      }
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const isUrgent = timeLeft <= 60;

  return (
    <div className={`flex flex-col items-center justify-center p-3 rounded-lg ${isUrgent ? 'bg-red-100' : 'bg-yellow-100'}`}>
      <div className={`text-xs font-semibold uppercase tracking-wider ${isUrgent ? 'text-red-700' : 'text-yellow-800'}`}>
        Seats held — complete checkout in
      </div>
      <div className={`text-3xl font-extrabold font-mono mt-1 ${isUrgent ? 'text-red-700 animate-pulse' : 'text-yellow-800'}`}>
        {formatTime(timeLeft)}
      </div>
    </div>
  );
};

export default ReservationTimer;

