import { MessageCircle } from 'lucide-react';

export default function ThreadIndicator({ count }) {
  if (!count) return null;

  return (
    <span className="inline-flex items-center gap-1 ml-2 text-blue-600 dark:text-blue-400">
      <MessageCircle size={12} />
      <span className="text-[10px] font-medium">{count}</span>
    </span>
  );
}
