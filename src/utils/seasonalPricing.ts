import {
  DayRateType,
  HotelData,
  HotelSuiteOption,
  RoomVariantRates,
  SeasonalHotelRates,
  SeasonKey,
} from '../types/booking';

export interface SeasonScheduleInfo {
  seasonKey: SeasonKey;
  windowId: 'dec-jan' | 'feb-mar' | 'low';
  seasonName: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
  referencePeriod: string;
  sampleMultiplierText: string;
}

export interface HotelDayRates {
  weekdaySar: number;
  weekendSar: number;
  weekendUpliftPct: number;
}

export interface ResolvedHotelSuiteOption {
  id: string;
  name: string;
  capacityLabel: string;
  weekdayLowSar: number;
  weekendLowSar: number;
  weekdayHighSar: number;
  weekendHighSar: number;
  activeNightlySar: number;
  alternateDaySar: number;
}

export interface StayBreakdown {
  totalNights: number;
  weekdayNights: number;
  weekendNights: number;
  lowNights: number;
  highNights: number;
  totalSar: number;
  avgNightlySar: number;
}

/**
 * 3-Star budget/shuttle properties that only offer standard occupancy rooms (no suites).
 * Economy properties are always excluded from suites regardless of ID.
 */
export const SUITE_EXCLUDED_3STAR_IDS = new Set<string>([
  'al-kiswah-towers',
  'luluat-muaz',
  'al-ebaa-hotel',
  'nawazi-watheer',
  'nawazi-ajyad',
  'artal-international',
  'artal-al-munawarah',
  'rawda-al-aqiq',
  'province-al-sham',
  'salihiyah-golden',
  'al-mukhtara-golden',
]);

/**
 * Parse a YYYY-MM-DD string in local time to prevent UTC timezone shifts.
 */
export function parseLocalDate(dateStr?: string | null): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const d = new Date(year, month - 1, day);
    if (d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day) {
      return d;
    }
    return null;
  }
  const fallback = new Date(trimmed);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

/**
 * Format a Date object as local YYYY-MM-DD without UTC conversion drift.
 */
export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Official Saudi High Season Windows:
 * 1) Dec 15 – Jan 15 (Winter & Umrah Peak)
 * 2) Feb 02 – Mar 16 (5 days before Ramadan through 5 days after Ramadan)
 */
export function isHighSeasonDate(dateInput: Date | string): boolean {
  const d = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  if (!d || Number.isNaN(d.getTime())) return false;
  const month = d.getMonth() + 1;
  const day = d.getDate();

  const isDecJanPeak = (month === 12 && day >= 15) || (month === 1 && day <= 15);
  const isRamadanWindowPeak = (month === 2 && day >= 2) || (month === 3 && day <= 16);
  return isDecJanPeak || isRamadanWindowPeak;
}

/**
 * Saudi Arabia weekend nights are Thursday (getDay === 4) and Friday (getDay === 5).
 */
export function isSaudiWeekendDate(dateInput: Date | string): boolean {
  const d = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  if (!d || Number.isNaN(d.getTime())) return false;
  const dow = d.getDay();
  return dow === 4 || dow === 5;
}

export function getDayTypeForDate(dateStr?: string | null): DayRateType {
  if (!dateStr) return 'weekday';
  return isSaudiWeekendDate(dateStr) ? 'weekend' : 'weekday';
}

export function getDefaultWeekendUpliftPct(
  hotel: Pick<HotelData, 'classTier' | 'weekendUpliftPct'>
): number {
  if (typeof hotel.weekendUpliftPct === 'number' && !Number.isNaN(hotel.weekendUpliftPct) && hotel.weekendUpliftPct >= 0) {
    return hotel.weekendUpliftPct;
  }
  switch (hotel.classTier) {
    case '5-Star':
      return 20;
    case '4-Star':
      return 18;
    case '3-Star':
      return 15;
    default:
      return 12;
  }
}

/**
 * Determines whether a hotel genuinely offers Suites (only 3-Star, 4-Star, 5-Star properties).
 * Economy properties never qualify for suites.
 */
export function hotelHasSuites(
  hotel: Pick<HotelData, 'id' | 'classTier' | 'hasSuites'>
): boolean {
  if (hotel.classTier === 'Economy') return false;
  if (typeof hotel.hasSuites === 'boolean') return hotel.hasSuites;
  if (hotel.classTier === '5-Star' || hotel.classTier === '4-Star') return true;
  if (hotel.classTier === '3-Star') return !SUITE_EXCLUDED_3STAR_IDS.has(hotel.id);
  return false;
}

/**
 * Computes realistic Saudi hospitality market seasonal rates (in SAR / night)
 * for Makkah & Madinah (Low Season vs High Season):
 * - Low Season: Off-Peak Umrah dates
 * - High Season: Dec 15 – Jan 15 & Feb 02 – Mar 16 (+28% to +35%)
 */
export function computeMarketSeasonalRates(
  hotel: Pick<HotelData, 'city' | 'classTier' | 'distanceToHaramMeters' | 'pricePerNightSar' | 'seasonalRates'>
): SeasonalHotelRates {
  const base = Math.max(100, hotel.pricePerNightSar || 250);

  if (hotel.seasonalRates && hotel.seasonalRates.lowSeasonSar > 0 && hotel.seasonalRates.highSeasonSar > 0) {
    return {
      lowSeasonSar: hotel.seasonalRates.lowSeasonSar,
      highSeasonSar: hotel.seasonalRates.highSeasonSar,
    };
  }

  const isMakkah = hotel.city === 'Makkah';
  const isHaramFront = hotel.distanceToHaramMeters <= 250;

  let highFactor = 1.3;
  if (isMakkah) {
    if (hotel.classTier === '5-Star') {
      highFactor = isHaramFront ? 1.3 : 1.32;
    } else if (hotel.classTier === '4-Star') {
      highFactor = 1.33;
    } else {
      highFactor = 1.35;
    }
  } else {
    if (hotel.classTier === '5-Star') {
      highFactor = isHaramFront ? 1.28 : 1.3;
    } else if (hotel.classTier === '4-Star') {
      highFactor = 1.32;
    } else {
      highFactor = 1.34;
    }
  }

  const round5 = (n: number) => Math.max(100, Math.round(n / 5) * 5);

  return {
    lowSeasonSar: Math.round(base),
    highSeasonSar: round5(base * highFactor),
  };
}

/**
 * Returns exact Low Season & High Season Weekday (Sat–Wed) base rates
 * for a specific hotel, room variant, and mode.
 */
export function getHotelSeasonalRates(
  hotel: HotelData,
  variant: keyof RoomVariantRates = 'double',
  isAgent = false
): SeasonalHotelRates {
  const baseDouble = Math.max(1, hotel.roomVariants?.double ?? hotel.pricePerNightSar ?? 250);
  const lowCustomer = Math.max(
    1,
    hotel.roomVariants?.[variant] ??
      (variant === 'double'
        ? hotel.seasonalRates?.lowSeasonSar ?? hotel.pricePerNightSar
        : Math.round(hotel.pricePerNightSar * 1.2))
  );

  const lowAgentFallback =
    variant === 'double'
      ? hotel.agentRateSar ?? Math.max(1, lowCustomer - 10)
      : Math.max(1, lowCustomer - 10);
  const lowAgent = Math.max(1, hotel.agentRoomVariants?.[variant] ?? lowAgentFallback);

  const baseSeasonal = computeMarketSeasonalRates(hotel);
  const seasonalLowBase = Math.max(1, baseSeasonal.lowSeasonSar || baseDouble);
  const seasonalHighBase = Math.max(seasonalLowBase, baseSeasonal.highSeasonSar);
  const highRatio = seasonalHighBase / seasonalLowBase;

  const highCustomer =
    variant === 'double'
      ? Math.round(seasonalHighBase)
      : Math.max(lowCustomer, Math.round(lowCustomer * highRatio));

  // Preserve exact B2B wholesale spread (default 10 SAR less per night)
  const agentDiscount = Math.max(0, lowCustomer - lowAgent);
  const highAgent = Math.max(1, highCustomer - (agentDiscount > 0 ? agentDiscount : 10));

  if (isAgent) {
    return {
      lowSeasonSar: lowAgent,
      highSeasonSar: highAgent,
    };
  }

  return {
    lowSeasonSar: lowCustomer,
    highSeasonSar: highCustomer,
  };
}

export function getRateForSeasonKey(rates: SeasonalHotelRates, seasonKey: SeasonKey): number {
  return seasonKey === 'high' ? rates.highSeasonSar : rates.lowSeasonSar;
}

/**
 * Computes Weekday (Sat–Wed) vs Weekend (Thu–Fri) nightly SAR rates for any room variant & season.
 */
export function getHotelDayRates(
  hotel: HotelData,
  variant: keyof RoomVariantRates = 'double',
  seasonKey: SeasonKey = 'low',
  isAgent = false
): HotelDayRates {
  const customerSeasonal = getHotelSeasonalRates(hotel, variant, false);
  const agentSeasonal = getHotelSeasonalRates(hotel, variant, true);

  const weekdayCustomer = getRateForSeasonKey(customerSeasonal, seasonKey);
  const weekdayAgent = getRateForSeasonKey(agentSeasonal, seasonKey);
  const agentSpread = Math.max(1, weekdayCustomer - weekdayAgent);

  const upliftPct = getDefaultWeekendUpliftPct(hotel);
  const weekendCustomer = Math.round((weekdayCustomer * (1 + upliftPct / 100)) / 5) * 5;
  const weekendAgent = Math.max(1, weekendCustomer - agentSpread);

  return {
    weekdaySar: isAgent ? weekdayAgent : weekdayCustomer,
    weekendSar: isAgent ? weekendAgent : Math.max(weekdayCustomer, weekendCustomer),
    weekendUpliftPct: upliftPct,
  };
}

export function getHotelRateWithDayType(
  hotel: HotelData,
  variant: keyof RoomVariantRates = 'double',
  seasonKey: SeasonKey = 'low',
  dayType: DayRateType = 'weekday',
  isAgent = false
): number {
  const rates = getHotelDayRates(hotel, variant, seasonKey, isAgent);
  return dayType === 'weekend' ? rates.weekendSar : rates.weekdaySar;
}

/**
 * Returns structured Suite Tiers (Junior, Executive, Royal/Family) with Weekday/Weekend + Low/High rates
 * strictly for genuine suite-equipped 3-Star, 4-Star, and 5-Star hotels.
 */
export function getHotelSuiteOptions(
  hotel: HotelData,
  seasonKey: SeasonKey = 'low',
  dayType: DayRateType = 'weekday',
  isAgent = false
): ResolvedHotelSuiteOption[] {
  if (!hotelHasSuites(hotel)) return [];

  const round5 = (n: number) => Math.max(50, Math.round(n / 5) * 5);
  const baseDouble = Math.max(100, hotel.roomVariants?.double ?? hotel.pricePerNightSar);
  const baseSuiteAnchor = Math.max(
    Math.round(baseDouble * 1.55),
    hotel.roomVariants?.suite ?? Math.round(baseDouble * 1.9)
  );
  const baseAgentSuiteAnchor = hotel.agentRoomVariants?.suite ?? Math.max(1, baseSuiteAnchor - 10);
  const defaultSpread = Math.max(10, baseSuiteAnchor - baseAgentSuiteAnchor);

  const baseSeasonal = computeMarketSeasonalRates(hotel);
  const highRatio =
    baseSeasonal.lowSeasonSar > 0 ? baseSeasonal.highSeasonSar / baseSeasonal.lowSeasonSar : 1.3;
  const weekendPct = getDefaultWeekendUpliftPct(hotel);

  const rawOptions: HotelSuiteOption[] =
    hotel.suiteOptions && hotel.suiteOptions.length > 0
      ? hotel.suiteOptions
      : [
          {
            id: 'junior-suite',
            name: 'Junior Suite',
            capacityLabel: '2–3 Guests · King + Sitting Area',
            retailSar: round5(Math.max(baseDouble * 1.55, baseSuiteAnchor * 0.85)),
            agentSar: round5(Math.max(baseDouble * 1.55, baseSuiteAnchor * 0.85)) - defaultSpread,
          },
          {
            id: 'executive-suite',
            name: hotel.classTier === '3-Star' ? 'Family Corner Suite' : 'Executive Suite',
            capacityLabel: '3–4 Guests · Separate Lounge',
            retailSar: round5(baseSuiteAnchor),
            agentSar: round5(baseSuiteAnchor) - defaultSpread,
          },
          {
            id: 'royal-suite',
            name: hotel.classTier === '5-Star' ? 'Royal / Diplomatic Suite' : 'Grand 2-Room Family Suite',
            capacityLabel: hotel.classTier === '5-Star' ? '4–6 Guests · Panoramic Living' : '4–5 Guests · 2 Connecting Rooms',
            retailSar: round5(baseSuiteAnchor * (hotel.classTier === '5-Star' ? 1.5 : 1.35)),
            agentSar:
              round5(baseSuiteAnchor * (hotel.classTier === '5-Star' ? 1.5 : 1.35)) - defaultSpread,
          },
        ];

  return rawOptions.map((opt) => {
    const retailWeekdayLow = Math.max(1, opt.retailSar);
    const agentSpread = Math.max(1, retailWeekdayLow - (opt.agentSar || retailWeekdayLow - 10));

    const retailWeekendLow = round5(retailWeekdayLow * (1 + weekendPct / 100));
    const retailWeekdayHigh = round5(retailWeekdayLow * highRatio);
    const retailWeekendHigh = round5(retailWeekdayHigh * (1 + weekendPct / 100));

    const weekdayLowSar = isAgent ? Math.max(1, retailWeekdayLow - agentSpread) : retailWeekdayLow;
    const weekendLowSar = isAgent ? Math.max(1, retailWeekendLow - agentSpread) : retailWeekendLow;
    const weekdayHighSar = isAgent ? Math.max(1, retailWeekdayHigh - agentSpread) : retailWeekdayHigh;
    const weekendHighSar = isAgent ? Math.max(1, retailWeekendHigh - agentSpread) : retailWeekendHigh;

    const activeNightlySar =
      seasonKey === 'high'
        ? dayType === 'weekend'
          ? weekendHighSar
          : weekdayHighSar
        : dayType === 'weekend'
        ? weekendLowSar
        : weekdayLowSar;

    const alternateDaySar =
      seasonKey === 'high'
        ? dayType === 'weekend'
          ? weekdayHighSar
          : weekendHighSar
        : dayType === 'weekend'
        ? weekdayLowSar
        : weekendLowSar;

    return {
      id: opt.id,
      name: opt.name,
      capacityLabel: opt.capacityLabel,
      weekdayLowSar,
      weekendLowSar,
      weekdayHighSar,
      weekendHighSar,
      activeNightlySar,
      alternateDaySar,
    };
  });
}

/**
 * Calculates exact multi-night pricing across mixed Saudi Weekday (Sat–Wed) / Weekend (Thu–Fri)
 * and Low / High Season (Dec 15–Jan 15 & Feb 02–Mar 16) boundaries.
 */
export function calculateStayBreakdown(
  hotel: HotelData,
  checkInStr: string,
  checkOutStr: string,
  roomCount: number,
  options: {
    variant?: keyof RoomVariantRates;
    suiteOptionId?: string | null;
    isAgent?: boolean;
    seasonOverride?: SeasonKey | null;
  } = {}
): StayBreakdown {
  const {
    variant = 'double',
    suiteOptionId = null,
    isAgent = false,
    seasonOverride = null,
  } = options;

  const start = parseLocalDate(checkInStr);
  const end = parseLocalDate(checkOutStr);
  const rooms = Math.max(1, roomCount || 1);

  const getNightRate = (sKey: SeasonKey, dType: DayRateType): number => {
    if (suiteOptionId && hotelHasSuites(hotel)) {
      const suites = getHotelSuiteOptions(hotel, sKey, dType, isAgent);
      const found = suites.find((s) => s.id === suiteOptionId) || suites[0];
      if (found) return found.activeNightlySar;
    }
    return getHotelRateWithDayType(hotel, variant, sKey, dType, isAgent);
  };

  if (!start || !end || end.getTime() <= start.getTime()) {
    const sKey: SeasonKey = seasonOverride || getSeasonInfoForDate(checkInStr).seasonKey;
    const dType: DayRateType = getDayTypeForDate(checkInStr);
    const rate = getNightRate(sKey, dType);
    return {
      totalNights: 1,
      weekdayNights: dType === 'weekday' ? 1 : 0,
      weekendNights: dType === 'weekend' ? 1 : 0,
      lowNights: sKey === 'low' ? 1 : 0,
      highNights: sKey === 'high' ? 1 : 0,
      totalSar: rate * rooms,
      avgNightlySar: rate,
    };
  }

  let weekdayNights = 0;
  let weekendNights = 0;
  let lowNights = 0;
  let highNights = 0;
  let perRoomTotal = 0;
  let nights = 0;

  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (cursor.getTime() < end.getTime() && nights < 180) {
    const sKey: SeasonKey = seasonOverride || (isHighSeasonDate(cursor) ? 'high' : 'low');
    const dType: DayRateType = isSaudiWeekendDate(cursor) ? 'weekend' : 'weekday';

    if (sKey === 'high') highNights += 1;
    else lowNights += 1;

    if (dType === 'weekend') weekendNights += 1;
    else weekdayNights += 1;

    perRoomTotal += getNightRate(sKey, dType);
    nights += 1;
    cursor.setDate(cursor.getDate() + 1);
  }

  const safeNights = Math.max(1, nights);
  return {
    totalNights: safeNights,
    weekdayNights,
    weekendNights,
    lowNights,
    highNights,
    totalSar: perRoomTotal * rooms,
    avgNightlySar: Math.round(perRoomTotal / safeNights),
  };
}

/**
 * Determines which season (Low vs High) corresponds to a given YYYY-MM-DD check-in date.
 * Official High Season Calendar Windows:
 *  - Dec 15 – Jan 15 (Winter Peak Season)
 *  - Feb 02 – Mar 16 (5 days before Ramadan through 5 days after Ramadan)
 */
export function getSeasonInfoForDate(dateStr: string): SeasonScheduleInfo {
  if (!dateStr) {
    return {
      seasonKey: 'low',
      windowId: 'low',
      seasonName: 'Low Season (Standard Umrah)',
      shortLabel: 'Low Season',
      description: 'Lowest verified off-peak Makkah & Madinah market rates',
      badgeColor: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
      referencePeriod: 'All Off-Peak Months Outside High Season Windows',
      sampleMultiplierText: 'Base 1.0x Market Tariff',
    };
  }

  const d = parseLocalDate(dateStr);
  if (!d) {
    return getSeasonInfoForDate('');
  }

  const month = d.getMonth() + 1;
  const day = d.getDate();

  if ((month === 12 && day >= 15) || (month === 1 && day <= 15)) {
    return {
      seasonKey: 'high',
      windowId: 'dec-jan',
      seasonName: 'High Season (Dec 15 – Jan 15 Winter Peak)',
      shortLabel: 'High Season · Dec 15–Jan 15',
      description: 'Official Dec 15 – Jan 15 High Season calendar window active automatically',
      badgeColor: 'bg-blue-950/85 text-blue-300 border-blue-400/50',
      referencePeriod: '15 Dec – 15 Jan',
      sampleMultiplierText: '+28% to +35% High Season',
    };
  }

  if ((month === 2 && day >= 2) || (month === 3 && day <= 16)) {
    return {
      seasonKey: 'high',
      windowId: 'feb-mar',
      seasonName: 'High Season (Feb 02 – Mar 16 Ramadan Peak Window)',
      shortLabel: 'High Season · Feb 02–Mar 16',
      description: '5 days before Ramadan through 5 days after Ramadan (Feb 02 – Mar 16) High Season active',
      badgeColor: 'bg-amber-950/85 text-amber-200 border-amber-400/50',
      referencePeriod: '02 Feb – 16 Mar (Pre/Post Ramadan +5d)',
      sampleMultiplierText: '+28% to +35% High Season',
    };
  }

  return {
    seasonKey: 'low',
    windowId: 'low',
    seasonName: 'Low Season (Standard Umrah)',
    shortLabel: 'Low Season',
    description: 'Standard off-peak Makkah & Madinah market rates',
    badgeColor: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
    referencePeriod: 'Jan 16 – Feb 01 · Mar 17 – Dec 14',
    sampleMultiplierText: 'Base 1.0x Market Tariff',
  };
}
