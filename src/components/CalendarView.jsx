import itinerary from '../data/itinerary.json';
import trip from '../data/trip.json';
import { regionClasses } from '../utils/regions';
import { getTripDates, getDayOfWeek, formatMonthYear } from '../utils/dates';
import { useTranslation } from '../i18n/useTranslation';

const tripDates = getTripDates();
const dayMap = Object.fromEntries(itinerary.map((d) => [d.date, d]));


export default function CalendarView({ selectedDate, onSelectDate, today }) {
  const { locale } = useTranslation();
  let lastMonth = null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-3">
      <div className="grid grid-cols-1 gap-1.5">
        {tripDates.map((date) => {
          const day = dayMap[date];
          if (!day) return null;
          const isToday = date === today;
          const isSelected = date === selectedDate;
          const colorClass = regionClasses(day.region, trip.regionColors);
          const currentMonth = date.slice(0, 7);
          const showMonthHeader = currentMonth !== lastMonth;
          lastMonth = currentMonth;

          return (
            <div key={date}>
              {showMonthHeader && (
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2 mt-3 first:mt-0">
                  {formatMonthYear(date, locale)}
                </h2>
              )}
              <button
                onClick={() => onSelectDate(date)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left transition-all ${colorClass} ${
                  isSelected ? 'ring-2 ring-blue-500' : ''
                } ${isToday ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className="w-10 text-center shrink-0">
                  <div className="text-xs opacity-60">{getDayOfWeek(date, locale)}</div>
                  <div className="text-lg font-bold leading-tight">{parseInt(date.slice(8))}</div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium opacity-70">{day.region}</div>
                  <div className="text-xs truncate opacity-80">
                    {day.activities.slice(0, 2).map((a) => a.name).join(' / ')}
                  </div>
                </div>
                {isToday && (
                  <span className="w-2 h-2 bg-emerald-500 rounded-full shrink-0 animate-pulse" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
