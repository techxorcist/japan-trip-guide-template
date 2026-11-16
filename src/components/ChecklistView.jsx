import { useLocalStorage } from '../hooks/useLocalStorage';
import checklist from '../data/checklist.json';
import { useTranslation } from '../i18n/useTranslation';

const categories = [...new Set(checklist.map((item) => item.category))];

export default function ChecklistView() {
  const { t } = useTranslation();
  const [checked, setChecked] = useLocalStorage('checklist', {});

  const toggle = (id) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const total = checklist.length;
  const done = Object.values(checked).filter(Boolean).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-3">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300">{t('checklistView.title')}</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {t('checklistView.complete', { done, total })}
        </span>
      </div>

      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 mb-4">
        <div
          className="bg-blue-600 h-1.5 rounded-full transition-all"
          style={{ width: `${total ? (done / total) * 100 : 0}%` }}
        />
      </div>

      {categories.map((cat) => (
        <div key={cat} className="mb-4">
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider mb-2">
            {cat}
          </h3>
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
            {checklist
              .filter((item) => item.category === cat)
              .map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-3 p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={!!checked[item.id]}
                    onChange={() => toggle(item.id)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 dark:bg-slate-700"
                  />
                  <span
                    className={`text-sm ${
                      checked[item.id] ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {item.text}
                  </span>
                </label>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
