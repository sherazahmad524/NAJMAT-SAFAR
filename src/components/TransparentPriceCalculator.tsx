import React, { useState } from 'react';
import { Calculator, ShieldCheck, CheckCircle2, Percent, ArrowRight } from 'lucide-react';
import { formatSar } from '../utils/whatsapp';

interface TransparentPriceCalculatorProps {
  language?: string;
}

export const TransparentPriceCalculator: React.FC<TransparentPriceCalculatorProps> = ({ language = 'en' }) => {
  const [baseAmount, setBaseAmount] = useState<number>(1500);
  const [paxCount, setPaxCount] = useState<number>(2);
  const isAr = language === 'ar';

  const subtotal = baseAmount * paxCount;
  const vatAmount = subtotal * 0.15; // 15% Saudi VAT
  const serviceFee = 0.00; // 0% Hidden Fees
  const grandTotal = subtotal + vatAmount + serviceFee;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#091533] via-[#0c1c42] to-[#060e22] border-2 border-[#d4af37]/60 shadow-2xl space-y-6 text-white">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1b3469]">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#d4af37]">
              <Calculator className="w-7 h-7" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% Transparent Pricing · 0% Hidden Fees</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-display">
                {isAr ? 'حاسبة الأسعار الشفافة' : 'Transparent Price & Tax Calculator'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {isAr ? 'عرض واضح للرسوم وضريبة القيمة المضافة 15% دون أي رسوم مخفية' : 'Crystal-clear breakdown of base tariffs, official 15% Saudi VAT, and zero hidden charges.'}
              </p>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          <div className="space-y-2">
            <label className="font-bold text-[#f3e5ab] flex items-center justify-between">
              <span>{isAr ? 'سعر الخدمة الأساسي (ريال سعودي)' : 'Base Service Tariff (SAR):'}</span>
              <span className="font-mono text-emerald-400">{formatSar(baseAmount)}</span>
            </label>
            <input
              type="range"
              min={300}
              max={10000}
              step={100}
              value={baseAmount}
              onChange={(e) => setBaseAmount(Number(e.target.value))}
              className="w-full accent-[#d4af37] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>SAR 300</span>
              <span>SAR 5,000</span>
              <span>SAR 10,000</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-bold text-[#f3e5ab] flex items-center justify-between">
              <span>{isAr ? 'عدد الأفراد / الحجاج' : 'Number of Travelers / Pilgrims:'}</span>
              <span className="font-mono text-emerald-400">{paxCount} Pax</span>
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPaxCount(n)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    paxCount === n
                      ? 'bg-[#d4af37] text-slate-950 shadow'
                      : 'bg-[#0d1d42] hover:bg-[#152e66] text-slate-200 border border-[#1b3469]'
                  }`}
                >
                  {n} {n === 1 ? 'Person' : 'People'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Breakdown Box */}
        <div className="p-5 rounded-2xl bg-[#070e22] border border-[#1b3469] space-y-3 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Base Service Subtotal ({paxCount} × {formatSar(baseAmount)}):</span>
            <span className="font-mono font-bold text-white">{formatSar(subtotal)}</span>
          </div>

          <div className="flex justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <span>Official Saudi VAT (15%):</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-900/50 text-blue-300">Mandatory Tax</span>
            </span>
            <span className="font-mono font-bold text-white">{formatSar(vatAmount)}</span>
          </div>

          <div className="flex justify-between text-slate-300 pb-3 border-b border-[#1b3469]">
            <span className="flex items-center gap-1.5">
              <span>Agent / Booking Service Fees:</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">0% Hidden Fees</span>
            </span>
            <span className="font-mono font-bold text-emerald-400">SAR 0.00 (Waived)</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-bold text-[#f3e5ab]">Total Transparent Payable Amount:</span>
            <span className="text-2xl font-extrabold font-mono text-[#d4af37] tabular-nums">
              {formatSar(grandTotal)}
            </span>
          </div>
        </div>

        {/* Guarantee Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-300 pt-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Ministry of Hajj & Umrah Licensed · Official Electronic Receipts Issued</span>
          </div>
          <span className="font-mono text-[#d4af37]">Najmat Safar Service Company</span>
        </div>
      </div>
    </div>
  );
};
