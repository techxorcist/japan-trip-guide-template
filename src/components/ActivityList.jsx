import { MapPin, Clock, AlertTriangle } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';

export default function ActivityList({ activities }) {
  const { t } = useTranslation();
  if (!activities?.length) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-4">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">{t('activities.title')}</h3>
      <ul className="space-y-2.5">
        {activities.map((activity, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 flex items-center justify-center text-xs font-medium shrink-0 mt-0.5">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                {activity.time && (
                  <span className="inline-flex items-center gap-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock size={10} />
                    {activity.time}
                  </span>
                )}
                <span className="text-slate-800 dark:text-slate-100">{activity.name}</span>
              </div>
              {activity.notes && (
                <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                  <AlertTriangle size={10} />
                  {activity.notes}
                </span>
              )}
              {activity.mapsQuery && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activity.mapsQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-xs text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 mt-0.5"
                >
                  <MapPin size={10} />
                  {t('activities.map')}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
