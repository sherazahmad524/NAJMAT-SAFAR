import React, { useState } from 'react';
import { Compass, Volume2, Play, Pause, MapPin, Sparkles, BookOpen, CheckCircle2, X } from 'lucide-react';

interface LandmarkSite {
  id: string;
  name: string;
  arabicName: string;
  city: 'Makkah' | 'Madinah' | 'Jeddah';
  description: string;
  historicalSignificance: string;
  audioDuration: string;
  coordinates: string;
}

const LANDMARKS: LandmarkSite[] = [
  {
    id: 'l-1',
    name: 'Cave Hira (Jabal Al-Nour)',
    arabicName: 'غار حراء (جبل النور)',
    city: 'Makkah',
    description: 'The sacred cave on Jabal Al-Nour where Prophet Muhammad (PBUH) received the first divine revelations of Quranic verses (Surah Al-Alaq) through Angel Jibril.',
    historicalSignificance: 'Birthplace of Islamic revelation and spiritual milestone for every pilgrim visiting Makkah.',
    audioDuration: '4:45 mins',
    coordinates: '21.4562° N, 39.8584° E',
  },
  {
    id: 'l-2',
    name: 'Mount Uhud & Cemetery of Martyrs',
    arabicName: 'جبل أحد ومقبرة الشهداء',
    city: 'Madinah',
    description: 'The site of the historic Battle of Uhud. Prophet Muhammad (PBUH) loved Uhud and stated it is a mountain that loves us and we love it.',
    historicalSignificance: 'Final resting place of 70 brave companions including Hamza ibn Abd al-Muttalib (RA).',
    audioDuration: '6:12 mins',
    coordinates: '24.5135° N, 39.6132° E',
  },
  {
    id: 'l-3',
    name: 'Masjid Quba',
    arabicName: 'مسجد قباء',
    city: 'Madinah',
    description: 'The very first mosque built in Islamic history, founded by Prophet Muhammad (PBUH) upon his migration from Makkah.',
    historicalSignificance: 'Hadith notes that performing Wudu at home and praying two Rakats in Masjid Quba yields the reward of an Umrah.',
    audioDuration: '5:30 mins',
    coordinates: '24.4393° N, 39.6171° E',
  },
  {
    id: 'l-4',
    name: 'Historic Al-Balad (Old Jeddah)',
    arabicName: 'منطقة التاريخية بالبد',
    city: 'Jeddah',
    description: 'UNESCO World Heritage site featuring 16th-century coral-stone merchant tower houses, ancient gates, and traditional souqs.',
    historicalSignificance: 'The historic gateway port for centuries of pilgrims arriving by sea for Hajj and Umrah.',
    audioDuration: '5:15 mins',
    coordinates: '21.4858° N, 39.1925° E',
  },
];

export const ZiyaraatAudioTour: React.FC<{ language?: string }> = ({ language = 'en' }) => {
  const [activeSite, setActiveSite] = useState<LandmarkSite | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl">
            <Compass className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              Ziyaraat Historical Audio Guide & Landmark Tour
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Explore sacred Islamic heritage sites in Makkah, Madinah, and Jeddah with interactive audio guides and history.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {LANDMARKS.map((site) => (
          <div
            key={site.id}
            className="p-5 rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37] transition-all space-y-4 shadow-xl flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded bg-[#142956] text-[#f3e5ab] border border-[#2a4d96]">
                  {site.city}
                </span>
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5 text-[#d4af37]" />
                  {site.audioDuration}
                </span>
              </div>
              <h3 className="font-extrabold text-white text-base font-display">{site.name}</h3>
              <p className="text-xs text-[#d4af37] font-semibold">{site.arabicName}</p>
              <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{site.description}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveSite(site);
                setIsPlaying(true);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow hover:brightness-110 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Audio Guide & Details</span>
            </button>
          </div>
        ))}
      </div>

      {activeSite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => {
                setActiveSite(null);
                setIsPlaying(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="text-xs font-bold text-[#d4af37] uppercase tracking-wider">{activeSite.city} Landmark</span>
              <h3 className="text-xl font-extrabold text-white font-display">{activeSite.name}</h3>
              <p className="text-sm font-bold text-amber-300">{activeSite.arabicName}</p>
            </div>

            {/* Audio Player simulation */}
            <div className="p-4 rounded-2xl bg-[#0c1836] border border-[#1b3469] space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-2 font-mono text-[#f3e5ab]">
                  <Volume2 className="w-4 h-4 text-[#d4af37] animate-pulse" />
                  <span>Audio Narration Active ({activeSite.audioDuration})</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400">{activeSite.coordinates}</span>
              </div>
              <div className="w-full bg-[#142956] h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-[#d4af37] to-amber-400 h-full w-2/3 animate-pulse" />
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="space-y-1">
                <strong className="text-white font-display">Historical Overview:</strong>
                <p className="leading-relaxed">{activeSite.description}</p>
              </div>
              <div className="space-y-1">
                <strong className="text-[#f3e5ab] font-display">Spiritual & Cultural Significance:</strong>
                <p className="leading-relaxed">{activeSite.historicalSignificance}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isPlaying ? 'Pause Narration' : 'Resume Narration'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
