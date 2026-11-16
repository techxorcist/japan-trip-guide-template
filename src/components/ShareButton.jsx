import { useState } from 'react';
import { Share2, Clipboard, Check } from 'lucide-react';
import { formatShareContext } from '../utils/shareContext';
import { useTranslation } from '../i18n/useTranslation';

const canNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

export default function ShareButton({ dateKey, sectionKey, briefingData, entries }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const text = formatShareContext(dateKey, sectionKey, briefingData, entries);

    if (canNativeShare) {
      try {
        await navigator.share({ title: t('share.shareTitle'), text });
        return;
      } catch (err) {
        // User cancelled or share failed — fall through to clipboard
        if (err.name === 'AbortError') return;
      }
    }

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const Icon = canNativeShare ? Share2 : Clipboard;
  const label = copied ? t('share.copied') : t('share.shareWithClaude');

  return (
    <button
      onClick={handleShare}
      className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 mt-2"
    >
      {copied ? <Check size={12} /> : <Icon size={12} />}
      {label}
    </button>
  );
}
