import { useTranslation } from '../i18n/useTranslation';

export default function UpdateBanner({ onRefresh }) {
  const { t } = useTranslation();

  return (
    <div className="mx-4 mt-3 flex items-center justify-between rounded-lg bg-amber-50 px-4 py-3 shadow-sm dark:bg-amber-900/30">
      <span className="text-sm font-medium text-amber-800 dark:text-amber-200">
        {t('update.newContent')}
      </span>
      <button
        onClick={onRefresh}
        className="rounded-md bg-amber-600 px-3 py-1 text-sm font-medium text-white shadow-sm hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600"
      >
        {t('update.refresh')}
      </button>
    </div>
  );
}
