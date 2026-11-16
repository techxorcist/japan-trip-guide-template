import { useState } from 'react';
import { AlertCircle, Clock, Globe, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import ThreadIndicator from './ThreadIndicator';
import ThreadPanel from './ThreadPanel';
import ShareButton from './ShareButton';
import { useTranslation } from '../i18n/useTranslation';

const sections = [
  { key: 'behavioral', labelKey: 'briefing.behavioral', Icon: AlertCircle, color: 'amber', border: 'border-amber-300 dark:border-amber-600' },
  { key: 'practical', labelKey: 'briefing.practical', Icon: Clock, color: 'green', border: 'border-green-300 dark:border-green-600' },
  { key: 'regional', labelKey: 'briefing.regional', Icon: Globe, color: 'purple', border: 'border-purple-300 dark:border-purple-600' },
];

export default function CulturalBriefing({ briefing, threads, dateKey }) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <div>
          <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300">{briefing.title}</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">{t('briefing.culturalBriefing')}</span>
        </div>
        {collapsed ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronUp size={16} className="text-slate-400" />}
      </button>

      {!collapsed && (
        <div className="px-4 pb-4 space-y-4">
          {sections.map(({ key, labelKey, Icon, color, border }) => {
            const items = briefing[key];
            if (!items?.length) return null;
            const sectionThreads = threads?.[key];
            return (
              <div key={key}>
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  <Icon size={14} className={`text-${color}-600 dark:text-${color}-400`} />
                  {t(labelKey)}
                  <ThreadIndicator count={sectionThreads?.length} />
                </h4>
                <ul className="space-y-1.5">
                  {items.map((item, i) => (
                    <li key={i} className={`text-sm text-slate-700 dark:text-slate-300 pl-3 border-l-2 ${border}`}>
                      {item}
                    </li>
                  ))}
                </ul>
                <ThreadPanel entries={sectionThreads} />
                <ShareButton
                  dateKey={dateKey}
                  sectionKey={key}
                  briefingData={briefing}
                  entries={sectionThreads}
                />
              </div>
            );
          })}

          {briefing.insight && (
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 p-3 rounded-lg">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-purple-800 dark:text-purple-300 mb-1">
                <Lightbulb size={14} />
                {t('briefing.localsKnow')}
                <ThreadIndicator count={threads?.insight?.length} />
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 italic">{briefing.insight}</p>
              <ThreadPanel entries={threads?.insight} />
              <ShareButton
                dateKey={dateKey}
                sectionKey="insight"
                briefingData={briefing}
                entries={threads?.insight}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
