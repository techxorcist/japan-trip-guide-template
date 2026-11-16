import { useState, useEffect } from 'react';
import { getTodayISO, isWithinTrip, TRIP_START } from '../utils/dates';

export function useCurrentDay() {
  const [today, setToday] = useState(getTodayISO);

  useEffect(() => {
    // Roll over at midnight in the trip timezone
    const check = () => setToday(getTodayISO());
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  const isTripActive = isWithinTrip(today);
  const currentDate = isTripActive ? today : TRIP_START;

  return { today, currentDate, isTripActive };
}
