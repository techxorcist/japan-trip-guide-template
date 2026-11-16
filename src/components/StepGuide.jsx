import { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, AlertTriangle, Info } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTranslation } from '../i18n/useTranslation';

export default function StepGuide({ guide }) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [checked, setChecked] = useLocalStorage(`guide-${guide.id}`, {});

  const toggle = (stepId) => {
    setChecked((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const total = guide.steps.length;
  const done = guide.steps.filter((s) => checked[s.id]).length;
  const allDone = done === total;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Collapsible header */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <div>
          <h3 className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            {guide.title}
          </h3>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {guide.subtitle}
            </span>
            {guide.timeBudget && (
              <span className="inline-flex items-center gap-0.5 text-xs text-slate-400 dark:text-slate-500">
                <Clock size={10} />
                {guide.timeBudget}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {done}/{total}
          </span>
          {collapsed ? (
            <ChevronDown size={16} className="text-slate-400" />
          ) : (
            <ChevronUp size={16} className="text-slate-400" />
          )}
        </div>
      </button>

      {/* Progress bar */}
      <div className="px-4">
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${
              allDone ? 'bg-emerald-500' : 'bg-emerald-600'
            }`}
            style={{ width: `${total ? (done / total) * 100 : 0}%` }}
          />
        </div>
      </div>

      {!collapsed && (
        <div className="px-4 pb-4 pt-3 space-y-1">
          {/* Sequential steps */}
          {guide.steps.map((step, i) => {
            const isDone = !!checked[step.id];
            const isLast = i === guide.steps.length - 1;

            return (
              <div key={step.id} className="flex gap-3">
                {/* Step number / connecting line */}
                <div className="flex flex-col items-center">
                  <label className="cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggle(step.id)}
                      className="sr-only"
                    />
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {isDone ? '✓' : i + 1}
                    </div>
                  </label>
                  {!isLast && (
                    <div className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-700 my-1" />
                  )}
                </div>

                {/* Step content */}
                <div className={`pb-4 flex-1 ${isLast ? '' : ''}`}>
                  <label
                    className={`text-sm font-medium cursor-pointer ${
                      isDone
                        ? 'text-slate-400 dark:text-slate-500 line-through'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                    onClick={() => toggle(step.id)}
                  >
                    {step.title}
                  </label>

                  {step.detail && (
                    <p
                      className={`text-xs mt-1 ${
                        isDone
                          ? 'text-slate-400 dark:text-slate-600'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {step.detail}
                    </p>
                  )}

                  {step.items?.length > 0 && (
                    <ul className="mt-1.5 space-y-1">
                      {step.items.map((item, j) => (
                        <li
                          key={j}
                          className={`text-xs pl-2 border-l-2 border-emerald-200 dark:border-emerald-800 ${
                            isDone
                              ? 'text-slate-400 dark:text-slate-600'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}

          {/* Notes */}
          {guide.notes?.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                <Info size={12} />
                {t('guide.goodToKnow')}
              </h4>
              <ul className="space-y-1">
                {guide.notes.map((note, i) => (
                  <li
                    key={i}
                    className="text-xs text-slate-500 dark:text-slate-400 pl-2 border-l-2 border-slate-200 dark:border-slate-700"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Backup plan */}
          {guide.backup && (
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              <div className="flex gap-2 bg-amber-50 dark:bg-amber-900/20 p-2.5 rounded-md">
                <AlertTriangle size={14} className="text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-800 dark:text-amber-300">{guide.backup}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
