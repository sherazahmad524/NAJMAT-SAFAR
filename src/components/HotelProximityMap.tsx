import React, { useState } from 'react';
import { MapPin, Hotel, Navigation, X, Sparkles, Footprints, Clock, ArrowRight } from 'lucide-react';
import { HotelData } from '../types/booking';

interface HotelProximityMapProps {
  hotels: HotelData[];
  onSelectHotel: (hotel: HotelData) => void;
  language?: string;
}

export const HotelProximityMap: React.FC<HotelProximityMapProps> = ({
  hotels,
  onSelectHotel,
  language = 'en',
}) => {
  const [selectedCity, setSelectedCity] = useState<'Makkah' | 'Madinah'>('Makkah');
  const [activeHotel, setActiveHotel] = useState<HotelData | null>(null);
  const isAr = language === 'ar';

  const filteredHotels = hotels.filter((h) => h.city === selectedCity);

  return (
    <div className="p-5 rounded-2xl bg-[#091533] border border-[#234385] space-y-4 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1b3469]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#d4af37]">
            <MapPin className="w-5 h-5 animate-bounce" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white font-display">
              {isAr ? 'خريطة القرب التفاعلية للحرمين الشريفين' : 'Interactive Haram Proximity & Location Map'}
            </h3>
            <p className="text-xs text-slate-300">
              {isAr ? 'عرض مسافة الفنادق ووقت المشي إلى باب الحرم' : 'Visual proximity grid showing walking distance & time to Al-Haram / Prophet Mosque'}
            </p>
          </div>
        </div>

        {/* City Toggle */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0d1c3d] border border-[#1b3469]">
          <button
            type="button"
            onClick={() => setSelectedCity('Makkah')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              selectedCity === 'Makkah'
                ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Makkah (Al-Haram)
          </button>
          <button
            type="button"
            onClick={() => setSelectedCity('Madinah')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              selectedCity === 'Madinah'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Madinah (Al-Masjid An-Nabawi)
          </button>
        </div>
      </div>

      {/* Map visual representation grid */}
      <div className="relative p-6 rounded-2xl bg-[#060e22] border border-[#1b3469] overflow-hidden min-h-[320px] flex flex-col items-center justify-center">
        {/* Center Haram Landmark Beacon */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-2xl bg-gradient-to-r from-[#d4af37] via-amber-400 to-[#b8860b] text-slate-950 font-extrabold text-xs shadow-2xl flex items-center gap-2 border border-amber-200">
          <Navigation className="w-4 h-4 animate-spin" />
          <span>{selectedCity === 'Makkah' ? 'Al-Masjid Al-Haram (Kaaba Sanctuary)' : 'Al-Masjid An-Nabawi (Prophet’s Mosque & Green Dome)'}</span>
        </div>

        {/* Orbit rings */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full border border-dashed border-[#d4af37]/30 pointer-events-none" />
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full border border-dashed border-[#1b3469] pointer-events-none" />

        {/* Hotel Pins Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 w-full max-w-4xl z-10 pt-14">
          {filteredHotels.map((hotel) => (
            <div
              key={hotel.id}
              onClick={() => setActiveHotel(hotel)}
              className="p-3.5 rounded-xl bg-[#0d1c3d]/90 hover:bg-[#152e66] border border-[#234385] hover:border-[#d4af37] transition-all cursor-pointer shadow-lg space-y-2 group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] shrink-0 font-bold text-xs">
                    📍
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs group-hover:text-[#f3e5ab] transition-colors line-clamp-1">
                      {hotel.name}
                    </h4>
                    <span className="text-[10px] text-emerald-400 font-mono font-bold">
                      {hotel.distanceLabel}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#162a56] text-[#f3e5ab] border border-[#2b4c91]">
                  {hotel.classTier}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#1b3469] text-slate-300">
                <span className="font-mono text-[#d4af37] font-bold">SAR {hotel.pricePerNightSar}/night</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectHotel(hotel);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#d4af37] text-slate-950 font-bold text-[10px] hover:brightness-110 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>Select</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Hotel Proximity Modal */}
      {activeHotel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setActiveHotel(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-[#1b3469]">
              <div className="p-2.5 rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/50">
                <Hotel className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-white font-display">
                  {activeHotel.name}
                </h4>
                <p className="text-xs text-[#d4af37] font-semibold">{activeHotel.city} · {activeHotel.classTier}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-[#0c1836] border border-[#1b3469] flex items-center gap-3">
                <Footprints className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Walking Distance to Haram:</span>
                  <strong className="text-white text-sm">{activeHotel.distanceLabel}</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#0c1836] border border-[#1b3469] flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Estimated Walking Time:</span>
                  <strong className="text-white text-sm">
                    {activeHotel.distanceLabel.includes('meters') ? '2 - 4 Minutes' : '5 - 8 Minutes'} on foot
                  </strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-1">
                <span className="text-slate-400 text-[10px]">View & Amenities:</span>
                <p className="text-white font-semibold">{activeHotel.viewType} · {activeHotel.amenities.join(', ')}</p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onSelectHotel(activeHotel);
                  setActiveHotel(null);
                }}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-extrabold text-xs shadow-lg hover:brightness-110 transition-all cursor-pointer"
              >
                Book This Hotel (SAR {activeHotel.pricePerNightSar}/night)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
