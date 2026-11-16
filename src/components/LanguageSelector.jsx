import { useTranslation } from '../i18n/useTranslation';
import { Globe } from 'lucide-react';

const localeNames = {
  en: 'EN',
  ja: 'JA',
  'zh-TW': 'ZH',
};

export default function LanguageSelector() {
  const { locale, setLocale, availableLocales } = useTranslation();

  if (availableLocales.length <= 1) return null;

  return (
    <div className="flex items-center gap-1">
      <Globe size={14} className="text-slate-400" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
        className="bg-transparent text-xs text-slate-300 border-none outline-none cursor-pointer"
      >
        {availableLocales.map((code) => (
          <option key={code} value={code} className="bg-slate-800 text-white">
            {localeNames[code] || code.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}
