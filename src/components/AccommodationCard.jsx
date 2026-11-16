import { Building2, MapPin, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from '../i18n/useTranslation';

export default function AccommodationCard({ accommodation }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(null);

  const copyText = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // clipboard not available
    }
  };

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(accommodation.address)}`;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-4">
      <div className="flex items-start gap-3">
        <Building2 size={18} className="text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{accommodation.name}</h3>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mt-1"
          >
            <MapPin size={12} />
            <span className="truncate">{accommodation.address}</span>
          </a>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-600 dark:text-slate-400">
            {accommodation.confirmation && (
              <button
                onClick={() => copyText(accommodation.confirmation, 'conf')}
                className="flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200"
              >
                {copied === 'conf' ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                <span>{t('accommodation.confirmation', { number: accommodation.confirmation })}</span>
              </button>
            )}
            {accommodation.cost && <span>{accommodation.cost}</span>}
            {accommodation.checkInTime && <span>{t('accommodation.checkIn', { time: accommodation.checkInTime })}</span>}
          </div>

          {accommodation.notes && (
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">{accommodation.notes}</p>
          )}
        </div>
      </div>
    </div>
  );
}
