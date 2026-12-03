import React, { useState } from 'react';
import { Sparkles, Calendar, Compass, Hotel, Car, CheckCircle2, Printer, Download, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { COMPANY_NAME, OFFICE_LOCATION, WHATSAPP_HOTLINE } from '../utils/whatsapp';
import { sanitizePdfText, saveJsPdfDocument } from '../utils/fileDownload';

interface UmrahItineraryPlannerProps {
  language?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  location: 'Makkah Al-Mukarramah' | 'Al-Madinah Al-Munawwarah' | 'Jeddah Airport';
  activities: string[];
  hotelStay: string;
  transport: string;
}

export const UmrahItineraryPlanner: React.FC<UmrahItineraryPlannerProps> = ({ language = 'en' }) => {
  const [durationDays, setDurationDays] = useState<number>(7);
  const [pilgrimName, setPilgrimName] = useState('Valued Pilgrim / Group');
  const [tier, setTier] = useState<'Royal 5-Star' | 'Standard 4-Star' | 'Economy Smart'>('Royal 5-Star');
  const [isOpen, setIsOpen] = useState(false);

  const generateItinerary = (): ItineraryDay[] => {
    const days: ItineraryDay[] = [];
    days.push({
      dayNumber: 1,
      title: 'Arrival & Ihram Rituals at Miqat',
      location: 'Jeddah Airport',
      activities: [
        'Landing at King Abdulaziz International Airport (JED)',
        'Meet & Greet airport representative at arrival hall',
        'Boarding private GMC Yukon / VIP Coach transfer to Makkah Al-Mukarramah',
        'Hotel check-in at Makkah luxury accommodation & refreshment',
      ],
      hotelStay: tier === 'Royal 5-Star' ? 'Fairmont Makkah Clock Royal Tower (Kaaba View)' : 'Swissôtel Al Maqam Makkah',
      transport: 'VIP GMC Yukon XL Chauffeur Transfer',
    });

    days.push({
      dayNumber: 2,
      title: 'Performance of Umrah (Tawaf & Sai)',
      location: 'Makkah Al-Mukarramah',
      activities: [
        'Entering Al-Masjid Al-Haram in state of Ihram',
        'Performing Umrah Tawaf around the Holy Kaaba',
        'Praying 2 Rakaat behind Maqam Ibrahim & drinking Zamzam water',
        'Performing Sai between Safa and Marwa (7 circuits)',
        'Taqseer (hair clipping/shaving) & exiting Ihram',
      ],
      hotelStay: tier === 'Royal 5-Star' ? 'Fairmont Makkah Clock Royal Tower (Kaaba View)' : 'Swissôtel Al Maqam Makkah',
      transport: 'Walking distance (Steps from Haram courtyard)',
    });

    days.push({
      dayNumber: 3,
      title: 'Makkah Historical Ziyaraat Tour',
      location: 'Makkah Al-Mukarramah',
      activities: [
        'Guided Ziyaraat tour of Cave Hira (Jabal Al-Nour) & Cave Thor',
        'Visit to Jannat al-Mualla cemetery & Masjid Jinn',
        'Tour of Jabal Rahma in Arafat, Muzdalifah, and Mina tent city',
        'Optional evening prayers at Haram',
      ],
      hotelStay: tier === 'Royal 5-Star' ? 'Fairmont Makkah Clock Royal Tower (Kaaba View)' : 'Swissôtel Al Maqam Makkah',
      transport: 'Air-conditioned Private Ziyaraat Coach with Multilingual Guide',
    });

    for (let d = 4; d <= durationDays - 2; d++) {
      days.push({
        dayNumber: d,
        title: `Spiritual Reflection & Haram Prayers (Day ${d})`,
        location: 'Makkah Al-Mukarramah',
        activities: [
          'Attending 5 daily congregational prayers inside Al-Masjid Al-Haram',
          'Recitation of Holy Quran & Nafl prayers',
          'Optional Umrah performance for family members or departed souls',
        ],
        hotelStay: tier === 'Royal 5-Star' ? 'Fairmont Makkah Clock Royal Tower (Kaaba View)' : 'Swissôtel Al Maqam Makkah',
        transport: 'Self walk / Haram vicinity',
      });
    }

    days.push({
      dayNumber: durationDays - 1,
      title: 'Haramain High-Speed Train to Madinah Al-Munawwarah',
      location: 'Al-Madinah Al-Munawwarah',
      activities: [
        'Check-out from Makkah hotel & transfer to Makkah Haramain Railway Station',
        'Express 2-hour train journey to Al-Madinah Al-Munawwarah',
        'Hotel check-in in Madinah (Near Al-Masjid An-Nabawi)',
        'Maghrib & Isha prayers at Al-Masjid An-Nabawi & Rawdah Sharif visitation',
      ],
      hotelStay: tier === 'Royal 5-Star' ? 'The Oberoi, Madina (Green Dome View)' : 'Dar Al Taqwa Hotel Madinah',
      transport: 'Haramain High-Speed Business Class Train + Station Transfer',
    });

    days.push({
      dayNumber: durationDays,
      title: 'Madinah Ziyaraat & Departure from MED/JED',
      location: 'Al-Madinah Al-Munawwarah',
      activities: [
        'Morning Ziyaraat tour: Masjid Quba, Uhud Battlefield, Masjid Qiblatain, and Seven Mosques',
        'Final farewell prayers at Al-Masjid An-Nabawi',
        'Chauffeur transfer to Prince Mohammad bin Abdulaziz Airport (MED) for return flight',
      ],
      hotelStay: 'Check-out completed',
      transport: 'VIP Airport Transfer Van / GMC',
    });

    return days;
  };

  const itineraryDays = generateItinerary();

  const handleExportItineraryPdf = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      doc.setFillColor(6, 14, 34);
      doc.rect(0, 0, 210, 45, 'F');

      doc.setTextColor(212, 175, 55);
      doc.setFontSize(16);
      doc.text(COMPANY_NAME, 15, 16);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text(`Custom Umrah & Ziyaraat Itinerary (${durationDays} Days)`, 15, 24);
      doc.text(`Pilgrim / Group Name: ${sanitizePdfText(pilgrimName)} | Package Tier: ${sanitizePdfText(tier)}`, 15, 31);
      doc.text(`Head Office: ${sanitizePdfText(OFFICE_LOCATION)} | Hotline: ${WHATSAPP_HOTLINE}`, 15, 38);

      let y = 55;
      itineraryDays.forEach((day) => {
        if (y > 250) {
          doc.addPage();
          y = 20;
        }
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(15, y, 180, 8, 2, 2, 'F');
        doc.setTextColor(6, 14, 34);
        doc.setFontSize(11);
        doc.text(`Day ${day.dayNumber}: ${sanitizePdfText(day.title)} (${sanitizePdfText(day.location)})`, 18, y + 6);
        y += 11;

        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        day.activities.forEach((act) => {
          doc.text(`- ${sanitizePdfText(act)}`, 20, y);
          y += 5;
        });
        doc.setTextColor(100, 116, 139);
        doc.text(`Hotel: ${sanitizePdfText(day.hotelStay)} | Transport: ${sanitizePdfText(day.transport)}`, 20, y);
        y += 8;
      });

      const safeFileSuffix = sanitizePdfText(pilgrimName, 'Pilgrim').replace(/\s+/g, '_');
      saveJsPdfDocument(doc, `Umrah_Itinerary_${durationDays}Days_${safeFileSuffix}.pdf`);
    } catch (err) {
      console.error('Itinerary PDF error:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-xl font-bold">
            <Sparkles className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              AI-Powered Umrah & Ziyaraat Itinerary Planner
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Generate custom day-by-day spiritual and logistical itineraries for Makkah, Madinah, and high-speed rail transfers.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-extrabold text-xs shadow-xl hover:scale-105 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Configure & Generate Itinerary</span>
          </button>
        </div>
      </div>

      {/* Preview Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {itineraryDays.map((day) => (
          <div
            key={day.dayNumber}
            className="p-5 rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37] transition-all space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#1b3469]">
              <span className="px-3 py-1 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/40 text-[#d4af37] font-mono font-bold text-xs">
                Day {day.dayNumber}
              </span>
              <span className="text-[11px] font-semibold text-emerald-400">{day.location}</span>
            </div>

            <h3 className="font-bold text-white text-sm font-display">{day.title}</h3>

            <ul className="space-y-1.5 text-xs text-slate-300">
              {day.activities.map((act, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-[#d4af37] mt-0.5">•</span>
                  <span className="leading-snug">{act}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-[#1b3469] text-[11px] space-y-1 text-slate-400">
              <div>Stay: <strong className="text-white">{day.hotelStay}</strong></div>
              <div>Transport: <strong className="text-amber-300">{day.transport}</strong></div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Configuration */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-[#1b3469]">
              <div className="p-2.5 rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white font-display">
                  Configure AI Itinerary Generator
                </h3>
                <p className="text-xs text-slate-300">
                  Tailor trip duration, pilgrim name, and accommodation tier.
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-300">
              <div className="space-y-1.5">
                <label className="font-bold text-[#f3e5ab]">Pilgrim / Group Name:</label>
                <input
                  type="text"
                  value={pilgrimName}
                  onChange={(e) => setPilgrimName(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-[#f3e5ab]">Duration (Days):</label>
                <select
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value={5}>5 Days Express Umrah</option>
                  <option value={7}>7 Days Standard Umrah & Ziyaraat</option>
                  <option value={10}>10 Days Extended Royal Package</option>
                  <option value={14}>14 Days Comprehensive Pilgrim Tour</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-[#f3e5ab]">Accommodation Tier:</label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as any)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Royal 5-Star">Royal 5-Star (Fairmont Clock Tower & Oberoi Madinah)</option>
                  <option value="Standard 4-Star">Standard 4-Star (Swissôtel & Pullman Zamzam)</option>
                  <option value="Economy Smart">Economy Smart (Al-Aziziyah & Central Area)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  handleExportItineraryPdf();
                }}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Custom Itinerary PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
