import { useState } from 'react';
import { StickyNote } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTranslation } from '../i18n/useTranslation';

export default function DayNotes({ dateKey }) {
  const { t } = useTranslation();
  const [notes, setNotes] = useLocalStorage(`notes-${dateKey}`, '');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(notes);

  const save = () => {
    setNotes(draft);
    setEditing(false);
  };

  if (!editing && !notes) {
    return (
      <button
        onClick={() => { setDraft(''); setEditing(true); }}
        className="flex items-center gap-2 text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 py-2"
      >
        <StickyNote size={14} />
        {t('notes.addNote')}
      </button>
    );
  }

  if (!editing) {
    return (
      <div
        onClick={() => { setDraft(notes); setEditing(true); }}
        className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-lg p-3 cursor-pointer"
      >
        <div className="flex items-center gap-1.5 text-xs text-yellow-700 dark:text-yellow-400 mb-1">
          <StickyNote size={12} />
          {t('notes.title')}
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{notes}</p>
      </div>
    );
  }

  return (
    <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-lg p-3">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={t('notes.placeholder')}
        autoFocus
        rows={3}
        className="w-full bg-transparent text-sm text-slate-700 dark:text-slate-200 resize-none outline-none placeholder:text-yellow-400 dark:placeholder:text-yellow-600"
      />
      <div className="flex justify-end gap-2 mt-2">
        <button
          onClick={() => setEditing(false)}
          className="text-xs text-slate-500 dark:text-slate-400 px-3 py-1"
        >
          {t('notes.cancel')}
        </button>
        <button
          onClick={save}
          className="text-xs bg-yellow-600 dark:bg-yellow-700 text-white px-3 py-1.5 rounded"
        >
          {t('notes.save')}
        </button>
      </div>
    </div>
  );
}
