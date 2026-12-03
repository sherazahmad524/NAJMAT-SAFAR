import React, { useState, useMemo } from 'react';
import {
  Building2,
  Calculator,
  Download,
  FileSpreadsheet,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
  Hotel,
  Car,
  FileText,
  Compass,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { HotelData, TransportPackageData, VisaPackageData, TourPackage, UmrahPackageData, AppLanguage } from '../types/booking';
import {
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  RESERVATIONS_MANAGER_NAME,
  createWhatsAppUrl,
  formatSar,
} from '../utils/whatsapp';

interface AgentWholesaleHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: AppLanguage;
  hotels: HotelData[];
  transportPackages: TransportPackageData[];
  visaPackages: VisaPackageData[];
  tours: TourPackage[];
  umrahPackages: UmrahPackageData[];
}

export const AgentWholesaleHubModal: React.FC<AgentWholesaleHubModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  hotels,
  transportPackages,
  visaPackages,
  tours,
  umrahPackages,
}) => {
  const isAr = language === 'ar';

  // Calculator State
  const [calcRooms, setCalcRooms] = useState<number>(5);
  const [calcNights, setCalcNights] = useState<number>(7);
  const [calcPassengers, setCalcPassengers] = useState<number>(20);
  const [calcVisas, setCalcVisas] = useState<number>(20);
  const [calcTrainSeats, setCalcTrainSeats] = useState<number>(20);

  // Agency Profit Calculations based on 10 SAR difference
  const hotelProfit = calcRooms * calcNights * 10;
  const transportProfit = calcPassengers * 10;
  const visaProfit = calcVisas * 10;
  const trainProfit = calcTrainSeats * 5; // 250 retail vs 245 agent = 5 SAR flat difference
  const totalEstimatedProfit = hotelProfit + transportProfit + visaProfit + trainProfit;

  // Export full B2B rate sheet as CSV
  const handleExportRateSheet = () => {
    const rows: string[][] = [
      ['NAJMAT SAFAR SERVICE COMPANY - B2B WHOLESALE RATE SHEET'],
      ['Head Office: Makkah Al-Mukarramah, KSA'],
      ['Hotline: ' + CONTACT_WHATSAPP + ' | Reservations Manager: ' + RESERVATIONS_MANAGER_NAME],
      ['Date Exported: ' + new Date().toISOString().slice(0, 10)],
      ['Policy: Travel Agent Wholesale Rates are strictly discounted (10 SAR less per room/pax)'],
      [],
      ['CATEGORY', 'ITEM NAME', 'CITY / SPEC', 'RETAIL RATE (SAR)', 'AGENT WHOLESALE (SAR)', 'AGENT SAVINGS / MARGIN (SAR)'],
    ];

    // Hotels
    hotels.forEach((h) => {
      rows.push([
        'Hotels & Suites',
        h.name,
        h.city + ' (' + h.classTier + ')',
        h.pricePerNightSar.toString(),
        h.agentRateSar.toString(),
        (h.pricePerNightSar - h.agentRateSar).toString(),
      ]);
    });

    // Transport
    transportPackages.forEach((t) => {
      rows.push([
        'Fleet & Transit',
        t.title,
        t.vehicleExamples,
        t.baseFareSar.toString(),
        t.agentFareSar.toString(),
        (t.baseFareSar - t.agentFareSar).toString(),
      ]);
    });

    // Visas
    visaPackages.forEach((v) => {
      rows.push([
        'Visa MOFA Processing',
        v.type,
        v.turnaround || v.validity,
        v.retailPriceSar.toString(),
        v.agentPriceSar.toString(),
        (v.retailPriceSar - v.agentPriceSar).toString(),
      ]);
    });

    // Tours
    tours.forEach((tr) => {
      rows.push([
        'Heritage Tours',
        tr.title,
        tr.region,
        tr.priceSar.toString(),
        (tr.agentRateSar || tr.priceSar - 10).toString(),
        (tr.priceSar - (tr.agentRateSar || tr.priceSar - 10)).toString(),
      ]);
    });

    // Umrah Packages
    umrahPackages.forEach((p) => {
      rows.push([
        'Umrah Packages',
        p.title,
        p.duration,
        p.retailPriceSar.toString(),
        p.agentPriceSar.toString(),
        (p.retailPriceSar - p.agentPriceSar).toString(),
      ]);
    });

    const csvBody = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Najmat_Safar_B2B_Wholesale_Rate_Sheet_${new Date().toISOString().slice(0, 10)}.csv`);
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
      <div className="bg-[#091533] border-2 border-[#d4af37] rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#142854] text-slate-300 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-3.5 pb-5 border-b border-[#1b3469]">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#d4af37] to-amber-600 flex items-center justify-center text-[#070e22] shadow-lg shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/60 text-[#f3e5ab] text-[10px] font-extrabold uppercase tracking-wider">
                {isAr ? 'طبقة وكلاء السفر B2B' : 'B2B Travel Agent Layer Hub'}
              </span>
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isAr ? 'هامش خصم 10 ر.س مضمون' : 'Strict 10 SAR Discount Policy Active'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display mt-1">
              {isAr ? 'مركز وكلاء السفر وحساب الأرباح بالجملة' : 'Travel Agent Wholesale Center & Profit Calculator'}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              {isAr
                ? 'لوحة مخصصة لوكالات السفر ومنظمي الرحلات الدوليين للاستفادة من أسعار الجملة المباشرة في مكة والمدينة وحساب هوامش الربح.'
                : 'Dedicated toolkit for accredited IATA and local travel agents to calculate wholesale margins, export rate sheets, and lock group allocations.'}
            </p>
          </div>
        </div>

        {/* 1. Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#060e22] border border-[#1a3162] space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">B2B Margin Policy</span>
            <p className="text-lg font-extrabold text-[#d4af37] font-display">10 SAR Less</p>
            <span className="text-[10px] text-emerald-400 block font-semibold">Per room/night/seat</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#060e22] border border-[#1a3162] space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">Haramain Train Flat</span>
            <p className="text-lg font-extrabold text-emerald-300 font-display">245 SAR Net</p>
            <span className="text-[10px] text-slate-300 block">Retail: 250 SAR</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#060e22] border border-[#1a3162] space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">Direct Hotels Access</span>
            <p className="text-lg font-extrabold text-white font-display">{hotels.length} Properties</p>
            <span className="text-[10px] text-slate-400 block">Makkah & Madinah</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#060e22] border border-[#1a3162] space-y-1">
            <span className="text-[11px] text-slate-400 font-medium">Fleet Availability</span>
            <p className="text-lg font-extrabold text-white font-display">Staria / GMC / Bus</p>
            <span className="text-[10px] text-slate-400 block">Immediate dispatch</span>
          </div>
        </div>

        {/* 2. Interactive B2B Group Profit Calculator */}
        <div className="p-5 rounded-2xl bg-[#071129] border border-[#1e3c79] space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#d4af37]" />
              <h3 className="text-sm font-bold text-white">
                {isAr ? 'حاسبة أرباح المجموعات السياحية (هامش الوكالة)' : 'Group Allocation Profit & Commission Estimator'}
              </h3>
            </div>
            <span className="text-xs text-amber-300 font-medium">
              Formula: Strictly 10 SAR profit per unit
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="space-y-1">
              <label className="text-slate-300 font-medium">Hotel Rooms</label>
              <input
                type="number"
                min="0"
                value={calcRooms}
                onChange={(e) => setCalcRooms(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium">Stay Nights</label>
              <input
                type="number"
                min="0"
                value={calcNights}
                onChange={(e) => setCalcNights(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium">Visa Applicants</label>
              <input
                type="number"
                min="0"
                value={calcVisas}
                onChange={(e) => setCalcVisas(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-slate-300 font-medium">Transport Pax</label>
              <input
                type="number"
                min="0"
                value={calcPassengers}
                onChange={(e) => setCalcPassengers(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono font-bold"
              />
            </div>

            <div className="space-y-1 col-span-2 sm:col-span-1">
              <label className="text-slate-300 font-medium">Train Seats</label>
              <input
                type="number"
                min="0"
                value={calcTrainSeats}
                onChange={(e) => setCalcTrainSeats(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono font-bold"
              />
            </div>
          </div>

          {/* Calculator Output Card */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-[#0c1f4a] to-[#0d2861] border border-[#2b519e] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-300">
                Estimated Net Agency Savings / Profit on this Group:
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#f3e5ab] font-display mt-0.5">
                {formatSar(totalEstimatedProfit)}
              </div>
              <p className="text-[11px] text-slate-300">
                (Hotels: {formatSar(hotelProfit)} + Visas: {formatSar(visaProfit)} + Transport: {formatSar(transportProfit)} + Train: {formatSar(trainProfit)})
              </p>
            </div>

            <a
              href={createWhatsAppUrl(
                `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar)*\n` +
                `I am reviewing the *B2B Travel Agent Layer* and want to lock a group quotation:\n` +
                `• Rooms: ${calcRooms} rooms x ${calcNights} nights\n` +
                `• Visa Processing: ${calcVisas} Applicants\n` +
                `• Transport Delegation: ${calcPassengers} Pax\n` +
                `• Train Tickets: ${calcTrainSeats} Seats\n` +
                `• Estimated Agency Group Volume: SAR ${totalEstimatedProfit.toLocaleString()} profit margin\n` +
                `Please share wholesale invoice and voucher confirmation. Shukran!`,
                CONTACT_WHATSAPP_DIGITS
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Quote this Group on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* 3. Action Buttons Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportRateSheet}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-amber-500 text-[#070e22] font-extrabold text-xs shadow-lg hover:brightness-110 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Complete B2B Rate Sheet (CSV)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-xl bg-[#142956] hover:bg-[#1f3e82] text-slate-200 font-bold text-xs transition-colors border border-[#274889]"
          >
            Close Wholesale Hub
          </button>
        </div>
      </div>
    </div>
  );
};
