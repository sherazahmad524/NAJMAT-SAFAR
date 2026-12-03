import React, { useEffect, useState } from 'react';
import { WifiOff, ShieldCheck } from 'lucide-react';

export const OfflineIndicator: React.FC<{ language?: 'en' | 'ar' }> = ({ language = 'en' }) => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const isAr = language === 'ar';

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-4 left-4 z-40 max-w-sm flex items-center gap-2.5 rounded-xl bg-amber-500 text-slate-950 px-3.5 py-2.5 shadow-2xl font-medium text-xs border border-amber-300 animate-in slide-in-from-bottom duration-300">
      <div className="flex h-2 w-2 rounded-full bg-slate-950 shrink-0" />
      <WifiOff className="w-4 h-4 shrink-0 text-slate-950" />
      <div>
        <p className="font-bold text-[11px] leading-tight">
          {isAr ? 'وضع عدم الاتصال بالإنترنت نشط' : 'Offline Mode Active'}
        </p>
        <p className="text-[10px] text-slate-900 leading-tight flex items-center gap-1 mt-0.5">
          <ShieldCheck className="w-3 h-3 shrink-0" />
          {isAr
            ? 'البيانات والحجوزات محفوظة ومحمية بالتشفير المحلي'
            : 'All bookings & catalog cached in encrypted storage.'}
        </p>
      </div>
    </div>
  );
};
