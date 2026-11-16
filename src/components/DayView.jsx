import { ChevronLeft, ChevronRight } from 'lucide-react';
import AccommodationCard from './AccommodationCard';
import ActivityList from './ActivityList';
import StepGuide from './StepGuide';
import CulturalBriefing from './CulturalBriefing';
import DayNotes from './DayNotes';
import ThreadPanel from './ThreadPanel';
import ShareButton from './ShareButton';
import itinerary from '../data/itinerary.json';
import accommodations from '../data/accommodations.json';
import guides from '../data/guides.json';
import briefings from '../data/cultural-briefings.json';
import threads from '../data/threads.json';
import { getTripDates } from '../utils/dates';
import { useTranslation } from '../i18n/useTranslation';

const tripDates = getTripDates();
const accomMap = Object.fromEntries(accommodations.map((a) => [a.id, a]));

export default function DayView({ selectedDate, onDateChange, today }) {
  const { t } = useTranslation();
  const dayIdx = tripDates.indexOf(selectedDate);
  const day = itinerary.find((d) => d.date === selectedDate);
  const briefing = briefings[selectedDate];
  const guide = guides[selectedDate];
  const accom = day?.accommodation ? accomMap[day.accommodation] : null;
  const dayThreads = threads[selectedDate];

  const goPrev = () => {
    if (dayIdx > 0) onDateChange(tripDates[dayIdx - 1]);
  };
  const goNext = () => {
    if (dayIdx < tripDates.length - 1) onDateChange(tripDates[dayIdx + 1]);
  };

  if (!day) {
    return (
      <div className="p-4 text-center text-slate-500 dark:text-slate-400 mt-8">
        {t('dayView.noData')}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Day nav */}
      <div className="flex items-center justify-between px-4 py-3">
        <button
          onClick={goPrev}
          disabled={dayIdx <= 0}
          aria-label={t('dayView.previousDay')}
          className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{day.region}</span>
        </div>
        <button
          onClick={goNext}
          disabled={dayIdx >= tripDates.length - 1}
          aria-label={t('dayView.nextDay')}
          className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="px-4 space-y-4 pb-4">
        {accom && <AccommodationCard accommodation={accom} />}
        <ActivityList activities={day.activities} />
        {guide && <StepGuide guide={guide} />}
        {briefing && <CulturalBriefing briefing={briefing} threads={dayThreads} dateKey={selectedDate} />}

        {dayThreads?.general?.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-4">
            <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-1">{t('dayView.discussion')}</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t('dayView.generalThread')}</span>
            <ThreadPanel entries={dayThreads.general} />
            <ShareButton
              dateKey={selectedDate}
              sectionKey="general"
              briefingData={briefing}
              entries={dayThreads.general}
            />
          </div>
        )}

        <DayNotes dateKey={selectedDate} />
      </div>
    </div>
  );
}
