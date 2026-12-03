import React, { useState, useEffect } from 'react';
import { Coins, Globe, ArrowRightLeft, Wifi } from 'lucide-react';

export type CurrencyCode = 'SAR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'PKR' | 'INR';

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  rateToSar: number; // 1 SAR = X Currency
  name: string;
}

const STATIC_CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  SAR: { code: 'SAR', symbol: 'SAR ', rateToSar: 1.0, name: 'Saudi Riyal' },
  USD: { code: 'USD', symbol: '$', rateToSar: 0.2667, name: 'US Dollar' },
  EUR: { code: 'EUR', symbol: '€', rateToSar: 0.2469, name: 'Euro' },
  GBP: { code: 'GBP', symbol: '£', rateToSar: 0.2062, name: 'British Pound' },
  AED: { code: 'AED', symbol: 'AED ', rateToSar: 0.9800, name: 'UAE Dirham' },
  PKR: { code: 'PKR', symbol: 'Rs ', rateToSar: 75.0, name: 'Pakistani Rupee' },
  INR: { code: 'INR', symbol: '₹', rateToSar: 22.5, name: 'Indian Rupee' },
};

const CACHE_KEY = 'najmat_safar_exchange_rates_cache_v1';
const TIME_KEY = 'najmat_safar_exchange_rates_time_v1';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

let liveRatesCache: Record<CurrencyCode, number> | null = null;
let currentActiveCurrency: CurrencyCode = 'SAR';

// Initialize cache from localStorage on load
try {
  const savedTime = localStorage.getItem(TIME_KEY);
  const savedRates = localStorage.getItem(CACHE_KEY);
  if (savedTime && savedRates) {
    const age = Date.now() - parseInt(savedTime, 10);
    if (age < CACHE_DURATION_MS) {
      liveRatesCache = JSON.parse(savedRates);
    }
  }
} catch {
  // ignore
}

export function setActiveCurrency(c: CurrencyCode) {
  currentActiveCurrency = c;
}

export function getActiveCurrency(): CurrencyCode {
  return currentActiveCurrency;
}

export function convertSar(amountSar: number, currency: CurrencyCode): string {
  const rates = liveRatesCache || {
    SAR: 1.0,
    USD: 0.2667,
    EUR: 0.2469,
    GBP: 0.2062,
    AED: 0.9800,
    PKR: 75.0,
    INR: 22.5,
  };
  const info = STATIC_CURRENCIES[currency] || STATIC_CURRENCIES.SAR;
  const rate = rates[currency] ?? info.rateToSar;
  const converted = amountSar * rate;
  return `${info.symbol}${converted.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

interface CurrencyConverterWidgetProps {
  currentCurrency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  language?: string;
}

export const CurrencyConverterWidget: React.FC<CurrencyConverterWidgetProps> = ({
  currentCurrency,
  onCurrencyChange,
  language = 'en',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const isAr = language === 'ar';

  useEffect(() => {
    async function fetchLiveRates() {
      try {
        const savedTime = localStorage.getItem(TIME_KEY);
        const savedRates = localStorage.getItem(CACHE_KEY);
        if (savedTime && savedRates) {
          const age = Date.now() - parseInt(savedTime, 10);
          if (age < CACHE_DURATION_MS) {
            liveRatesCache = JSON.parse(savedRates);
            setIsLive(true);
            return;
          }
        }

        const res = await fetch('https://open.er-api.com/v6/latest/SAR');
        if (res.ok) {
          const data = await res.json();
          if (data && data.rates) {
            const newRates = {
              SAR: 1.0,
              USD: data.rates.USD || 0.2667,
              EUR: data.rates.EUR || 0.2469,
              GBP: data.rates.GBP || 0.2062,
              AED: data.rates.AED || 0.9800,
              PKR: data.rates.PKR || 75.0,
              INR: data.rates.INR || 22.5,
            };
            liveRatesCache = newRates;
            localStorage.setItem(CACHE_KEY, JSON.stringify(newRates));
            localStorage.setItem(TIME_KEY, Date.now().toString());
            setIsLive(true);
          }
        }
      } catch {
        if (liveRatesCache) {
          setIsLive(true);
        }
      }
    }
    fetchLiveRates();
  }, []);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#142956] hover:bg-[#1b366f] border border-[#274889] text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
        title="Switch currency for viewing totals in home currency (Payment base is SAR)"
      >
        <Coins className="w-3.5 h-3.5 text-[#d4af37]" />
        <span>{currentCurrency} ({STATIC_CURRENCIES[currentCurrency].symbol.trim()})</span>
        {isLive && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Live API Rates Connected" />}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-60 p-3 rounded-2xl bg-[#091533] border border-[#d4af37]/60 shadow-2xl z-50 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-[#1b3469]">
            <span className="text-xs font-bold text-[#f3e5ab] flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{isAr ? 'اختر العملة' : 'Home Currency'}</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <Wifi className="w-3 h-3" />
              {isLive ? 'Live API Rates' : 'Standard Rates'}
            </span>
          </div>

          <div className="space-y-1">
            {(Object.keys(STATIC_CURRENCIES) as CurrencyCode[]).map((code) => {
              const c = STATIC_CURRENCIES[code];
              const isSelected = currentCurrency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    onCurrencyChange(code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#d4af37] text-slate-950 font-bold shadow'
                      : 'bg-[#0d1d42] hover:bg-[#162f66] text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold">{c.code}</span>
                    <span className="text-[11px] opacity-80">{c.name}</span>
                  </div>
                  <span className="font-mono font-bold">{c.symbol}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-400 pt-1 text-center font-mono">
            *Primary payment base currency is SAR
          </p>
        </div>
      )}
    </div>
  );
};
