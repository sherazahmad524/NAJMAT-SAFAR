import React, { useState, useEffect } from 'react';
import { Clock, Calendar, MapPin, Sparkles } from 'lucide-react';
import { AppLanguage } from '../types/booking';

export interface KsaRealTimeClockProps {
  language?: AppLanguage;
  variant?: 'compact' | 'detailed' | 'badge';
  className?: string;
  showDate?: boolean;
}

export const KsaRealTimeClock: React.FC<KsaRealTimeClockProps> = ({
  language = 'en',
  variant = 'compact',
  className = '',
  showDate = true,
}) => {
  const isAr = language === 'ar';
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [secondsStr, setSecondsStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();

        // Format Time in Asia/Riyadh (Makkah Al-Mukarramah Time, UTC+3)
        const timeFormatter = new Intl.DateTimeFormat(isAr ? 'ar-SA' : 'en-US', {
          timeZone: 'Asia/Riyadh',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        });

        const dateFormatter = new Intl.DateTimeFormat(isAr ? 'ar-SA' : 'en-US', {
          timeZone: 'Asia/Riyadh',
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });

        const formattedTime = timeFormatter.format(now);
        const formattedDate = dateFormatter.format(now);

        setTimeStr(formattedTime);
        setDateStr(formattedDate);
        setSecondsStr(now.getSeconds().toString().padStart(2, '0'));
      } catch {
        // High compatibility fallback
        const now = new Date();
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const ksaDate = new Date(utc + 3600000 * 3);
        setTimeStr(ksaDate.toLocaleTimeString());
        setDateStr(ksaDate.toDateString());
      }
    };

    updateTime();
    const intervalId = setInterval(updateTime, 1000);
    return () => clearInterval(intervalId);
  }, [isAr]);

  // Variant: Badge (for mobile drawers or compact bars)
  if (variant === 'badge') {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#060e22] to-[#0a1638] border border-[#d4af37]/50 text-xs shadow-md ${className}`}
        title={isAr ? 'توقيت مكة المكرمة المباشر (UTC+3)' : 'Live Makkah Al-Mukarramah Time (AST, UTC+3)'}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <Clock className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
        <div className="flex items-center gap-1.5 font-mono tabular-nums text-white font-bold">
          <span>{timeStr || '12:00:00 PM'}</span>
          <span className="text-[10px] text-amber-300 font-sans font-medium px-1 rounded bg-[#132349] border border-[#213b77]">
            {isAr ? 'مكة' : 'KSA'}
          </span>
        </div>
      </div>
    );
  }

  // Variant: Detailed (shows Date + Time + Makkah label)
  if (variant === 'detailed') {
    return (
      <div
        className={`flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#060d24] via-[#09153a] to-[#060d24] border border-[#1e3975] shadow-lg ${className}`}
        title={isAr ? 'توقيت مكة المكرمة المباشر (UTC+3)' : 'Live Makkah Al-Mukarramah Real-Time Clock (AST, UTC+3)'}
      >
        <div className="flex items-center gap-1.5 text-xs text-[#d4af37]">
          <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
          <span className="font-semibold text-slate-200">
            {isAr ? 'مكة المكرمة:' : 'Makkah:'}
          </span>
        </div>

        {showDate && dateStr && (
          <div className="flex items-center gap-1 text-[11px] text-slate-300 font-medium">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>{dateStr}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#040816] border border-[#1b3469] font-mono tabular-nums text-xs font-bold text-[#f3e5ab]">
          <Clock className="w-3 h-3 text-emerald-400 shrink-0" />
          <span>{timeStr || '12:00:00 PM AST'}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
          AST (UTC+3)
        </span>
      </div>
    );
  }

  // Default: Compact (optimized for Header top utility bar)
  return (
    <div
      className={`group relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#08132e] hover:bg-[#0c1a40] border border-[#1b366e] hover:border-[#d4af37]/60 text-[11px] text-[#f3e5ab] font-mono tabular-nums shadow-inner transition-all shrink-0 cursor-default ${className}`}
      title={isAr ? 'توقيت مكة المكرمة المباشر (المملكة العربية السعودية UTC+3)' : 'Official Kingdom of Saudi Arabia Real-Time Clock · Makkah Al-Mukarramah Time (UTC+3)'}
    >
      <Clock className="w-3.5 h-3.5 text-[#d4af37] shrink-0 group-hover:rotate-12 transition-transform" />

      {showDate && dateStr && (
        <span className="text-slate-300 font-sans text-[10px] hidden 2xl:inline font-medium">
          {dateStr} ·
        </span>
      )}

      <span className="text-slate-400 font-sans hidden xl:inline text-[10px]">
        {isAr ? 'توقيت مكة:' : 'KSA:'}
      </span>

      <span className="font-bold text-white tracking-wide">
        {timeStr || '12:00:00 PM'}
      </span>

      <span className="flex h-2 w-2 relative ml-0.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
      </span>

      <span className="text-[9px] text-[#d4af37] font-sans font-bold px-1 rounded bg-[#10224d] border border-[#213f82] hidden sm:inline">
        AST
      </span>
    </div>
  );
};
