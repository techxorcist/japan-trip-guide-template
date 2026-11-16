import { useState } from 'react';
import { Search } from 'lucide-react';
import topics from '../data/cultural-topics.json';
import { useTranslation } from '../i18n/useTranslation';

export default function TopicSearch() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  const filtered = query
    ? topics.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.content.toLowerCase().includes(query.toLowerCase())
      )
    : topics;

  return (
    <div>
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search.placeholder')}
          className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((topic) => (
          <div key={topic.id} className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-3">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">{topic.title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{topic.content}</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">
            {t('search.noResults', { query })}
          </p>
        )}
      </div>
    </div>
  );
}
