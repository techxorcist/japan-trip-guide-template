import { Calendar, Sun, BookOpen, CheckSquare } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';

const tabs = [
  { id: 'today', labelKey: 'nav.today', Icon: Sun },
  { id: 'calendar', labelKey: 'nav.calendar', Icon: Calendar },
  { id: 'reference', labelKey: 'nav.reference', Icon: BookOpen },
  { id: 'notes', labelKey: 'nav.checklist', Icon: CheckSquare },
];

export default function Navigation({ tab, onTabChange }) {
  const { t } = useTranslation();

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 safe-bottom z-50">
      <div className="max-w-2xl mx-auto flex">
        {tabs.map(({ id, labelKey, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`flex-1 flex flex-col items-center py-2 pt-2.5 text-xs transition-colors ${
                active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
              <span className={`mt-0.5 ${active ? 'font-medium' : ''}`}>{t(labelKey)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
