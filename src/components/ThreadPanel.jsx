import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';
import { formatDateShort } from '../utils/dates';

export default function ThreadPanel({ entries }) {
  const { t, locale } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  if (!entries?.length) return null;

  return (
    <div className="mt-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
      >
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {entries.length === 1 ? t('threads.entry', { count: 1 }) : t('threads.entries', { count: entries.length })}
      </button>

      {expanded && (
        <div className="mt-2 space-y-2">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-lg p-3 text-sm ${
                entry.author === 'claude'
                  ? 'bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800'
                  : 'bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[10px] font-semibold tracking-wide ${
                  entry.author === 'claude'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}>
                  {entry.author}
                </span>
                {entry.timestamp && (
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                    {entry.timestamp ? formatDateShort(entry.timestamp.slice(0, 10), locale) : ''}
                  </span>
                )}
              </div>
              <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0">
                <ReactMarkdown>{entry.content}</ReactMarkdown>
              </div>
            </div>
          ))}

        </div>
      )}
    </div>
  );
}
