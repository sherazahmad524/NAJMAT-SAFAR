import React, { useState, useEffect } from 'react';
import { Clock, Sun, Cloud, CloudSun, MapPin, Sparkles } from 'lucide-react';

export const PrayerTimesWeatherWidget: React.FC<{ language?: string }> = ({ language = 'en' }) => {
  const [city, setCity] = useState<'Makkah' | 'Madinah'>('Makkah');
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const prayerTimes = city === 'Makkah' ? {
    fajr: '05:12 AM',
    sunrise: '06:34 AM',
    dhuhr: '12:05 PM',
    asr: '03:15 PM',
    maghrib: '05:36 PM',
    isha: '07:06 PM',
    temp: '34°C',
    weather: 'Sunny & Clear',
    humidity: '42%',
  } : {
    fajr: '05:08 AM',
    sunrise: '06:30 AM',
    dhuhr: '12:02 PM',
    asr: '03:12 PM',
    maghrib: '05:34 PM',
    isha: '07:04 PM',
    temp: '32°C',
    weather: 'Mild & Sunny',
    humidity: '38%',
  };

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-[#091533] via-[#0d1e44] to-[#060e22] border border-[#234385] space-y-5 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1b3469]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#d4af37]">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white font-display flex items-center gap-2">
              <span>Islamic Prayer Times & Holy Cities Weather</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">AST (KSA Time)</span>
            </h3>
            <p className="text-xs text-slate-300 font-mono">Live KSA Clock: <strong className="text-[#d4af37]">{currentTime}</strong></p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#060e22] border border-[#1b3469]">
          <button
            type="button"
            onClick={() => setCity('Makkah')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              city === 'Makkah' ? 'bg-[#d4af37] text-slate-950 shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            Makkah Al-Mukarramah
          </button>
          <button
            type="button"
            onClick={() => setCity('Madinah')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              city === 'Madinah' ? 'bg-emerald-600 text-white shadow' : 'text-slate-300 hover:text-white'
            }`}
          >
            Al-Madinah Al-Munawwarah
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {/* Weather Card */}
        <div className="md:col-span-2 p-4 rounded-xl bg-[#060e22] border border-[#1b3469] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#f3e5ab]">{city} Weather</span>
            <Sun className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-3xl font-extrabold text-white font-display">{prayerTimes.temp}</p>
            <p className="text-xs text-slate-300">{prayerTimes.weather}</p>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">Humidity: {prayerTimes.humidity}</div>
        </div>

        {/* Prayer Times Grid */}
        <div className="md:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { name: 'Fajr', time: prayerTimes.fajr },
            { name: 'Sunrise', time: prayerTimes.sunrise },
            { name: 'Dhuhr', time: prayerTimes.dhuhr },
            { name: 'Asr', time: prayerTimes.asr },
            { name: 'Maghrib', time: prayerTimes.maghrib },
            { name: 'Isha', time: prayerTimes.isha },
          ].map((p, i) => (
            <div key={i} className="p-3 rounded-xl bg-[#071026] border border-[#182f5d] text-center space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{p.name}</span>
              <p className="text-sm font-bold font-mono text-[#f3e5ab]">{p.time}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
