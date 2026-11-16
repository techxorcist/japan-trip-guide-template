import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import phrases from '../data/phrases.json';

export default function PhraseGuide() {
  const categories = Object.keys(phrases);
  const [expanded, setExpanded] = useState(categories[0]);
  const [enlarged, setEnlarged] = useState(null);

  const toggle = (cat) => setExpanded(expanded === cat ? null : cat);

  return (
    <div className="space-y-1">
      {categories.map((category) => (
        <div key={category} className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          <button
            onClick={() => toggle(category)}
            className="w-full flex items-center justify-between p-3 text-left"
          >
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">{category}</span>
            {expanded === category ? (
              <ChevronDown size={16} className="text-slate-400" />
            ) : (
              <ChevronRight size={16} className="text-slate-400" />
            )}
          </button>

          {expanded === category && (
            <div className="px-3 pb-3 space-y-1">
              {phrases[category].map((phrase, i) => (
                <button
                  key={i}
                  onClick={() => setEnlarged(enlarged === `${category}-${i}` ? null : `${category}-${i}`)}
                  className="w-full text-left p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{phrase.english}</div>
                  <div
                    className={`font-medium text-slate-800 dark:text-slate-100 transition-all ${
                      enlarged === `${category}-${i}` ? 'text-2xl py-2' : 'text-sm'
                    }`}
                  >
                    {phrase.japanese}
                  </div>
                  {phrase.pronunciation && (
                    <div className={`text-indigo-600 dark:text-indigo-400 italic transition-all ${
                      enlarged === `${category}-${i}` ? 'text-base pt-1' : 'text-xs'
                    }`}>
                      {phrase.pronunciation}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
