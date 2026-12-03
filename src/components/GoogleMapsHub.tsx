import React, { useState } from 'react';
import { MapPin, Navigation, ExternalLink, Hotel, Car, Compass, Building2, Search } from 'lucide-react';

interface MapLocationItem {
  id: string;
  name: string;
  arabicName: string;
  category: 'makkah_hotel' | 'madinah_hotel' | 'transport' | 'ziyaraat';
  address: string;
  coordinates: string;
  embedQuery: string;
  description: string;
}

const MAP_LOCATIONS: MapLocationItem[] = [
  {
    id: 'loc-1',
    name: 'Fairmont Makkah Clock Royal Tower',
    arabicName: 'فندق مكة رويال كلور تاور (فيرمونت)',
    category: 'makkah_hotel',
    address: 'Abraj Al Bait Complex, Ajyad St, Makkah',
    coordinates: '21.4187° N, 39.8262° E',
    embedQuery: 'Fairmont+Makkah+Clock+Royal+Tower',
    description: 'Directly overlooking Al-Masjid Al-Haram with private elevator access to Haram courtyard.',
  },
  {
    id: 'loc-2',
    name: 'Swissôtel Al Maqam Makkah',
    arabicName: 'سويسوتيل المقام مكة',
    category: 'makkah_hotel',
    address: 'King Abdul Aziz Endowment, Makkah',
    coordinates: '21.4179° N, 39.8258° E',
    embedQuery: 'Swissotel+Al+Maqam+Makkah',
    description: 'Luxury 5-star hotel in the Abraj Al Bait complex with direct Kaaba view options.',
  },
  {
    id: 'loc-3',
    name: 'The Oberoi, Madina',
    arabicName: 'فندق أوبروي المدينة المنورة',
    category: 'madinah_hotel',
    address: 'Central Area, Al-Madinah Al-Munawwarah',
    coordinates: '24.4672° N, 39.6112° E',
    embedQuery: 'The+Oberoi+Madina',
    description: 'Front-row luxury property with unobstructed views of Al-Masjid An-Nabawi and Green Dome.',
  },
  {
    id: 'loc-4',
    name: 'King Abdulaziz International Airport (JED)',
    arabicName: 'مطار الملك عبدالعزيز الدولي (جدة)',
    category: 'transport',
    address: 'Hajj Terminal & Terminal 1, Jeddah',
    coordinates: '21.6804° N, 39.1485° E',
    embedQuery: 'King+Abdulaziz+International+Airport+Jeddah',
    description: 'Primary arrival hub for pilgrims with dedicated VIP chauffeur pick & drop dispatch.',
  },
  {
    id: 'loc-5',
    name: 'Makkah Haramain High-Speed Railway Station',
    arabicName: 'محطة قطار الحرمين السريع (مكة)',
    category: 'transport',
    address: 'Rusaifah District, Makkah',
    coordinates: '21.4321° N, 39.7945° E',
    embedQuery: 'Haramain+High+Speed+Railway+Station+Makkah',
    description: 'High-speed electric train connecting Makkah to Madinah in just 2 hours.',
  },
  {
    id: 'loc-6',
    name: 'Cave Hira (Jabal Al-Nour)',
    arabicName: 'غار حراء (جبل النور)',
    category: 'ziyaraat',
    address: 'Jabal Al-Nour, Makkah Al-Mukarramah',
    coordinates: '21.4562° N, 39.8584° E',
    embedQuery: 'Jabal+Al+Nour+Makkah',
    description: 'Historic mountain and cave where the first Quranic revelations descended.',
  },
  {
    id: 'loc-7',
    name: 'Masjid Quba & Mount Uhud',
    arabicName: 'مسجد قباء وجبل أحد',
    category: 'ziyaraat',
    address: 'Al-Madinah Al-Munawwarah',
    coordinates: '24.4393° N, 39.6171° E',
    embedQuery: 'Masjid+Quba+Madinah',
    description: 'The first mosque in Islamic history and the historic battlefield site of Uhud.',
  },
];

export const GoogleMapsHub: React.FC<{ language?: string }> = ({ language = 'en' }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeLocation, setActiveLocation] = useState<MapLocationItem>(MAP_LOCATIONS[0]);
  const isAr = language === 'ar';

  const filteredLocations = MAP_LOCATIONS.filter((loc) => {
    const matchCat = selectedCategory === 'all' || loc.category === selectedCategory;
    const matchSearch =
      !searchQuery ||
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-xl">
            <MapPin className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
              {isAr ? 'خريطة جوجل وتوجيهات الحرمين' : 'Google Maps Hub & Holy Sites Navigation'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {isAr ? 'تحديد مواقع الفنادق ومحطات النقل والمزارات التاريخية بدقة عالية' : 'Explore precise locations for Makkah & Madinah hotels, transport pick & drop, and Ziyaraat landmarks.'}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search hotel, airport, or landmark..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: 'All Locations', icon: MapPin },
          { id: 'makkah_hotel', label: 'Makkah Hotels', icon: Hotel },
          { id: 'madinah_hotel', label: 'Madinah Hotels', icon: Hotel },
          { id: 'transport', label: 'Pick & Drop / Transport', icon: Car },
          { id: 'ziyaraat', label: 'Ziyaraat Landmarks', icon: Compass },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 shadow'
                  : 'bg-[#091533] hover:bg-[#152e66] text-slate-200 border border-[#1b3469]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Map Viewer & Location List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Map Embed (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl bg-[#091533] border border-[#1b3469] overflow-hidden shadow-2xl flex flex-col">
          <div className="p-4 bg-[#070e22] border-b border-[#1b3469] flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#d4af37]" />
                <span>{activeLocation.name}</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">{activeLocation.address} ({activeLocation.coordinates})</p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeLocation.name + ' ' + activeLocation.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-[#d4af37] text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:brightness-110 transition-all shadow"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open in Google Maps</span>
            </a>
          </div>

          <div className="relative w-full h-[450px] bg-[#060e22]">
            <iframe
              title={activeLocation.name}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              src={`https://maps.google.com/maps?q=${activeLocation.embedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
            />
          </div>

          <div className="p-4 bg-[#070e22] border-t border-[#1b3469] text-xs text-slate-300">
            <span className="text-[#f3e5ab] font-bold">Location Details:</span> {activeLocation.description}
          </div>
        </div>

        {/* Right: Location Cards (4 cols) */}
        <div className="lg:col-span-4 space-y-3 max-h-[550px] overflow-y-auto pr-1">
          {filteredLocations.map((loc) => {
            const isSelected = activeLocation.id === loc.id;
            return (
              <div
                key={loc.id}
                onClick={() => setActiveLocation(loc)}
                className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 shadow-lg ${
                  isSelected
                    ? 'bg-[#142956] border-[#d4af37] shadow-amber-500/10'
                    : 'bg-[#091533] hover:bg-[#0d1e44] border-[#1b3469]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#070e22] text-[#f3e5ab] border border-[#1b3469] uppercase">
                      {loc.category.replace('_', ' ')}
                    </span>
                    <h4 className="font-bold text-white text-xs mt-1.5">{loc.name}</h4>
                  </div>
                  <MapPin className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#d4af37]' : 'text-slate-400'}`} />
                </div>
                <p className="text-[11px] text-slate-300 line-clamp-2">{loc.description}</p>
                <div className="flex items-center justify-between pt-1 border-t border-[#1b3469] text-[10px] text-slate-400 font-mono">
                  <span>{loc.coordinates}</span>
                  <span className="text-[#d4af37] font-bold">View Pin →</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
