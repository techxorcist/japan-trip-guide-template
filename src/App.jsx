import { useState } from 'react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import DayView from './components/DayView';
import CalendarView from './components/CalendarView';
import ReferenceView from './components/ReferenceView';
import ChecklistView from './components/ChecklistView';
import UpdateBanner from './components/UpdateBanner';
import { useCurrentDay } from './hooks/useCurrentDay';
import { useTheme } from './hooks/useTheme';
import { useFreshness } from './hooks/useFreshness';

export default function App() {
  const [tab, setTab] = useState('today');
  const { today, currentDate, isTripActive } = useCurrentDay();
  const [selectedDate, setSelectedDate] = useState(currentDate);
  const { dark, toggle: toggleTheme } = useTheme();
  const { updateAvailable, refresh } = useFreshness();

  const navigateToDay = (date) => {
    setSelectedDate(date);
    setTab('today');
  };

  return (
    <div className="flex flex-col min-h-screen min-h-dvh">
      <Header selectedDate={selectedDate} isTripActive={isTripActive} today={today} dark={dark} onToggleTheme={toggleTheme} />

      <main className="flex-1 overflow-y-auto pb-20">
        {updateAvailable && <UpdateBanner onRefresh={refresh} />}
        {tab === 'today' && (
          <DayView
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            today={today}
          />
        )}
        {tab === 'calendar' && (
          <CalendarView
            selectedDate={selectedDate}
            onSelectDate={navigateToDay}
            today={today}
          />
        )}
        {tab === 'reference' && <ReferenceView />}
        {tab === 'notes' && <ChecklistView />}
      </main>

      <Navigation tab={tab} onTabChange={setTab} />
    </div>
  );
}
