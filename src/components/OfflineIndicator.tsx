import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-50 flex items-center gap-2.5 rounded-xl bg-[#064E3B] border border-[#E9C85D]/60 px-4 py-2.5 text-xs font-semibold text-white shadow-xl"
    >
      <WifiOff className="w-4 h-4 text-[#E9C85D] shrink-0" />
      <span>وضع عدم الاتصال — يتم عرض النسخة المحفوظة من الموقع.</span>
    </div>
  );
}
