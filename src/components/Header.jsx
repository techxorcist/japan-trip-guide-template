import { Sun, Moon } from 'lucide-react';
import { formatDateFull, getTripDayNumber, isWithinTrip } from '../utils/dates';
import { useTranslation } from '../i18n/useTranslation';
import LanguageSelector from './LanguageSelector';
import trip from '../data/trip.json';

export default function Header({ selectedDate, isTripActive, today, dark, onToggleTheme }) {
  const { t, locale } = useTranslation();
  const dayNum = getTripDayNumber(selectedDate);
  const isToday = selectedDate === today;
  const withinTrip = isWithinTrip(selectedDate);

  return (
    <header className="bg-slate-800 text-white px-4 py-3 safe-top">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">{trip.name || t('app.title')}</h1>
          <p className="text-slate-300 text-sm">
            {withinTrip && `${t('header.day', { dayNum })} · `}
            {formatDateFull(selectedDate, locale)}
            {isToday && isTripActive && (
              <span className="inline-block ml-2 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSelector />
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-full hover:bg-slate-700 transition-colors"
            aria-label={dark ? t('header.switchToLight') : t('header.switchToDark')}
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
