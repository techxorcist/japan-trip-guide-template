import { useState } from 'react';
import TopicSearch from './TopicSearch';
import PhraseGuide from './PhraseGuide';
import { useTranslation } from '../i18n/useTranslation';

export default function ReferenceView() {
  const { t } = useTranslation();
  const [section, setSection] = useState('topics');

  return (
    <div className="max-w-2xl mx-auto px-4 py-3">
      <div className="flex gap-1 mb-4 bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
        <button
          onClick={() => setSection('topics')}
          className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${
            section === 'topics' ? 'bg-white dark:bg-slate-700 shadow-sm font-medium' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {t('reference.etiquette')}
        </button>
        <button
          onClick={() => setSection('phrases')}
          className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${
            section === 'phrases' ? 'bg-white dark:bg-slate-700 shadow-sm font-medium' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {t('reference.phrases')}
        </button>
      </div>

      {section === 'topics' && <TopicSearch />}
      {section === 'phrases' && <PhraseGuide />}
    </div>
  );
}
