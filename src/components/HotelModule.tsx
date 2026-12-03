import React, { useState, useMemo } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Hotel,
  MapPin,
  Star,
  Calendar,
  Search,
  CheckCircle2,
  Send,
  MessageCircle,
  X,
  Sparkles,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Crown,
} from 'lucide-react';
import {
  HotelCity,
  HotelData,
  MasterBooking,
  UserMode,
  UserAccount,
  RoomVariantRates,
  AppLanguage,
  SeasonKey,
  DayRateType,
} from '../types/booking';
import { MAKKAH_HOTELS, MADINAH_HOTELS } from '../data/travelData';
import {
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  createWhatsAppUrl,
  formatSar,
} from '../utils/whatsapp';
import {
  getHotelVisualPresentation,
  handleImageFallback,
} from '../utils/imageUtils';
import {
  calculateStayBreakdown,
  formatLocalDate,
  getDayTypeForDate,
  getHotelDayRates,
  getHotelSeasonalRates,
  getHotelSuiteOptions,
  getSeasonInfoForDate,
  hotelHasSuites,
  isHighSeasonDate,
  isSaudiWeekendDate,
  parseLocalDate,
} from '../utils/seasonalPricing';

interface HotelModuleProps {
  userMode: UserMode;
  onAddBooking: (booking: MasterBooking) => void;
  onOpenMasterLog: () => void;
  hotelsList?: HotelData[];
  currentUser?: UserAccount | null;
  language?: AppLanguage;
  onOpenAdminPanel?: () => void;
  onOpenAuthModal?: (reason?: string) => void;
  onRequestPayment?: (
    booking: MasterBooking,
    bookingDetails: {
      title: string;
      category: string;
      summary: string;
      totalAmountSar: number;
    }
  ) => void;
}

export interface SeasonalRateInfo {
  seasonKey: SeasonKey;
  seasonName: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
}

export function getSeasonalPricing(dateStr: string): SeasonalRateInfo {
  return getSeasonInfoForDate(dateStr);
}

const SEASON_QUICK_PRESETS: {
  id: string;
  key: SeasonKey;
  label: string;
  shortPeriod: string;
  checkIn: string;
  checkOut: string;
}[] = [
  {
    id: 'low-standard',
    key: 'low',
    label: 'Low Season',
    shortPeriod: 'Nov 10 – Nov 15',
    checkIn: '2026-11-10',
    checkOut: '2026-11-15',
  },
  {
    id: 'high-dec-jan',
    key: 'high',
    label: 'High Season (Dec 15 – Jan 15)',
    shortPeriod: 'Dec 18 – Dec 23',
    checkIn: '2026-12-18',
    checkOut: '2026-12-23',
  },
  {
    id: 'high-ramadan-window',
    key: 'high',
    label: 'Ramadan Window (Feb 02 – Mar 16)',
    shortPeriod: 'Feb 05 – Feb 10',
    checkIn: '2027-02-05',
    checkOut: '2027-02-10',
  },
];

const CALENDAR_MONTH_WINDOWS: {
  monthIndex: number;
  name: string;
  short: string;
  status: 'low' | 'high-split' | 'high-full';
  badge: string;
  windowNote: string;
  presetCheckIn: string;
  presetCheckOut: string;
}[] = [
  {
    monthIndex: 0,
    name: 'January',
    short: 'Jan',
    status: 'high-split',
    badge: 'Jan 01–15 High · Jan 16–31 Low',
    windowNote: 'Winter Peak continues through Jan 15',
    presetCheckIn: '2027-01-05',
    presetCheckOut: '2027-01-10',
  },
  {
    monthIndex: 1,
    name: 'February',
    short: 'Feb',
    status: 'high-split',
    badge: 'Feb 01 Low · Feb 02–28 High',
    windowNote: 'Ramadan High Season opens Feb 02 (5d pre-Ramadan)',
    presetCheckIn: '2027-02-05',
    presetCheckOut: '2027-02-10',
  },
  {
    monthIndex: 2,
    name: 'March',
    short: 'Mar',
    status: 'high-split',
    badge: 'Mar 01–16 High · Mar 17–31 Low',
    windowNote: 'Peak runs through Mar 16 (5d post-Ramadan)',
    presetCheckIn: '2027-03-04',
    presetCheckOut: '2027-03-09',
  },
  {
    monthIndex: 3,
    name: 'April',
    short: 'Apr',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2027-04-10',
    presetCheckOut: '2027-04-15',
  },
  {
    monthIndex: 4,
    name: 'May',
    short: 'May',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2027-05-10',
    presetCheckOut: '2027-05-15',
  },
  {
    monthIndex: 5,
    name: 'June',
    short: 'Jun',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2027-06-10',
    presetCheckOut: '2027-06-15',
  },
  {
    monthIndex: 6,
    name: 'July',
    short: 'Jul',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2027-07-10',
    presetCheckOut: '2027-07-15',
  },
  {
    monthIndex: 7,
    name: 'August',
    short: 'Aug',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2026-08-10',
    presetCheckOut: '2026-08-15',
  },
  {
    monthIndex: 8,
    name: 'September',
    short: 'Sep',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2026-09-10',
    presetCheckOut: '2026-09-15',
  },
  {
    monthIndex: 9,
    name: 'October',
    short: 'Oct',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2026-10-10',
    presetCheckOut: '2026-10-15',
  },
  {
    monthIndex: 10,
    name: 'November',
    short: 'Nov',
    status: 'low',
    badge: 'Low Season (All Month)',
    windowNote: 'Standard Umrah rates · Thu–Fri weekend applies',
    presetCheckIn: '2026-11-10',
    presetCheckOut: '2026-11-15',
  },
  {
    monthIndex: 11,
    name: 'December',
    short: 'Dec',
    status: 'high-split',
    badge: 'Dec 01–14 Low · Dec 15–31 High',
    windowNote: 'Winter High Season starts Dec 15 automatically',
    presetCheckIn: '2026-12-18',
    presetCheckOut: '2026-12-23',
  },
];

export const HotelModule: React.FC<HotelModuleProps> = ({
  userMode,
  onAddBooking,
  onOpenMasterLog,
  hotelsList,
  currentUser,
  language = 'en',
  onOpenAdminPanel,
  onRequestPayment,
}) => {
  const isAr = language === 'ar';
  // Search & Filter Controls
  const [selectedCity, setSelectedCity] = useState<HotelCity>('Makkah');
  const [checkInDate, setCheckInDate] = useState('2026-11-10');
  const [checkOutDate, setCheckOutDate] = useState('2026-11-15');
  const [roomCount, setRoomCount] = useState<number>(2);
  const [selectedClassTier, setSelectedClassTier] = useState<string>('All');
  const [suitesOnly, setSuitesOnly] = useState<boolean>(false);
  const [globalDayRateMode, setGlobalDayRateMode] = useState<'auto' | DayRateType>('auto');
  const [searchQuery, setSearchQuery] = useState('');

  // Per-hotel interactive selections
  const [selectedVariants, setSelectedVariants] = useState<Record<string, keyof RoomVariantRates>>({});
  const [selectedSuiteOptionIds, setSelectedSuiteOptionIds] = useState<Record<string, string>>({});
  const [selectedSeasonOverrides, setSelectedSeasonOverrides] = useState<Record<string, SeasonKey>>({});
  const [selectedDayTypes, setSelectedDayTypes] = useState<Record<string, DayRateType>>({});
  const [activePhotoIndices, setActivePhotoIndices] = useState<Record<string, number>>({});

  // Booking Modal State
  const [selectedHotelToBook, setSelectedHotelToBook] = useState<HotelData | null>(null);
  const [bookingRoomVariant, setBookingRoomVariant] = useState<keyof RoomVariantRates>('double');
  const [bookingSuiteOptionId, setBookingSuiteOptionId] = useState<string>('junior-suite');
  const [bookingSeasonKey, setBookingSeasonKey] = useState<SeasonKey>('low');
  const [bookingDayType, setBookingDayType] = useState<DayRateType>('weekday');
  const [clientName, setClientName] = useState('');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [mealPlan, setMealPlan] = useState('Bed & Breakfast');
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingFormError, setBookingFormError] = useState('');
  const [successBooking, setSuccessBooking] = useState<MasterBooking | null>(null);
  const [showSeasonModal, setShowSeasonModal] = useState(false);

  const currentSeason = useMemo(() => getSeasonInfoForDate(checkInDate), [checkInDate]);
  const checkInDefaultDayType = useMemo(() => getDayTypeForDate(checkInDate), [checkInDate]);

  const effectiveDefaultDayType: DayRateType =
    globalDayRateMode === 'auto' ? checkInDefaultDayType : globalDayRateMode;

  const isDateRangeInvalid = useMemo(() => {
    const d1 = parseLocalDate(checkInDate);
    const d2 = parseLocalDate(checkOutDate);
    if (!d1 || !d2) return true;
    return d2.getTime() <= d1.getTime();
  }, [checkInDate, checkOutDate]);

  // Compute stay nights cleanly in local time
  const nightsCount = useMemo(() => {
    const d1 = parseLocalDate(checkInDate);
    const d2 = parseLocalDate(checkOutDate);
    if (!d1 || !d2) return 5;
    const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [checkInDate, checkOutDate]);

  // Combined active hotel pool (from Admin state or seed data)
  const allHotels = useMemo(() => {
    if (hotelsList && hotelsList.length > 0) {
      return hotelsList;
    }
    return [...MAKKAH_HOTELS, ...MADINAH_HOTELS];
  }, [hotelsList]);

  // City hotel counts & suite counts (strictly 3-Star, 4-Star, 5-Star suite hotels)
  const cityHotels = useMemo(
    () => allHotels.filter((h) => h.city === selectedCity),
    [allHotels, selectedCity]
  );

  const citySuiteStats = useMemo(() => {
    const suiteHotels = cityHotels.filter((h) => hotelHasSuites(h));
    const fiveStar = suiteHotels.filter((h) => h.classTier === '5-Star').length;
    const fourStar = suiteHotels.filter((h) => h.classTier === '4-Star').length;
    const threeStar = suiteHotels.filter((h) => h.classTier === '3-Star').length;

    let minSuiteRate = Infinity;
    suiteHotels.forEach((h) => {
      const opts = getHotelSuiteOptions(
        h,
        currentSeason.seasonKey,
        effectiveDefaultDayType,
        userMode === 'agent'
      );
      if (opts[0] && opts[0].activeNightlySar < minSuiteRate) {
        minSuiteRate = opts[0].activeNightlySar;
      }
    });

    return {
      total: suiteHotels.length,
      fiveStar,
      fourStar,
      threeStar,
      minSuiteRate: Number.isFinite(minSuiteRate) ? minSuiteRate : 0,
    };
  }, [cityHotels, currentSeason.seasonKey, effectiveDefaultDayType, userMode]);

  // Filtered hotel dataset
  const filteredHotels = useMemo(() => {
    return cityHotels.filter((hotel) => {
      if (suitesOnly && !hotelHasSuites(hotel)) return false;
      const matchesClass =
        selectedClassTier === 'All' || hotel.classTier === selectedClassTier;
      const matchesSearch =
        !searchQuery ||
        hotel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hotel.arabicName.includes(searchQuery) ||
        hotel.distanceLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesClass && matchesSearch;
    });
  }, [cityHotels, suitesOnly, selectedClassTier, searchQuery]);

  const handleToggleSuitesOnly = () => {
    setSuitesOnly((prev) => {
      const next = !prev;
      if (next && selectedClassTier === 'Economy') {
        setSelectedClassTier('All');
      }
      return next;
    });
  };

  const handleOpenBookingModal = (hotel: HotelData) => {
    setSelectedHotelToBook(hotel);
    setBookingFormError('');
    const hasSuites = hotelHasSuites(hotel);
    const activeVariant =
      suitesOnly && hasSuites
        ? 'suite'
        : selectedVariants[hotel.id] === 'suite' && !hasSuites
        ? 'double'
        : selectedVariants[hotel.id] || 'double';
    setBookingRoomVariant(activeVariant);

    const suites = hasSuites
      ? getHotelSuiteOptions(
          hotel,
          selectedSeasonOverrides[hotel.id] || currentSeason.seasonKey,
          selectedDayTypes[hotel.id] || effectiveDefaultDayType,
          userMode === 'agent'
        )
      : [];
    const chosenSuiteId =
      selectedSuiteOptionIds[hotel.id] || suites[0]?.id || 'junior-suite';
    setBookingSuiteOptionId(chosenSuiteId);
    setBookingSeasonKey(selectedSeasonOverrides[hotel.id] || currentSeason.seasonKey);
    setBookingDayType(selectedDayTypes[hotel.id] || effectiveDefaultDayType);

    if (currentUser) {
      setClientName(currentUser.fullName);
      setClientWhatsapp(currentUser.whatsappNumber);
    } else if (!clientName) {
      setClientName('Pilgrim Guest');
      setClientWhatsapp('+966597076775');
    }
  };

  const getVariantDayRate = (
    hotel: HotelData,
    variant: keyof RoomVariantRates,
    seasonKey: SeasonKey,
    dayType: DayRateType,
    suiteOptionId?: string | null
  ): number => {
    if (variant === 'suite' && hotelHasSuites(hotel)) {
      const suites = getHotelSuiteOptions(hotel, seasonKey, dayType, userMode === 'agent');
      const matched = suites.find((s) => s.id === suiteOptionId) || suites[0];
      if (matched) return matched.activeNightlySar;
    }
    const rates = getHotelDayRates(hotel, variant, seasonKey, userMode === 'agent');
    return dayType === 'weekend' ? rates.weekendSar : rates.weekdaySar;
  };

  const handleConfirmHotelBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHotelToBook) return;

    const resolvedName = (currentUser?.fullName || clientName || '').trim();
    const resolvedPhone = (currentUser?.whatsappNumber || clientWhatsapp || '').trim();
    const cleanPhoneDigits = resolvedPhone.replace(/\D/g, '');

    if (resolvedName.length < 2) {
      setBookingFormError(
        isAr
          ? 'يرجى إدخال اسم العميل أو قائد المجموعة (حرفين على الأقل).'
          : 'Please enter a valid guest or group leader name (at least 2 characters).'
      );
      return;
    }
    if (cleanPhoneDigits.length < 7) {
      setBookingFormError(
        isAr
          ? 'يرجى إدخال رقم واتساب صحيح (7 أرقام على الأقل).'
          : 'Please enter a valid WhatsApp number (at least 7 digits).'
      );
      return;
    }
    const startD = parseLocalDate(checkInDate);
    const endD = parseLocalDate(checkOutDate);
    if (!startD || !endD || endD.getTime() <= startD.getTime()) {
      setBookingFormError(
        isAr
          ? 'يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول بيوم واحد على الأقل.'
          : 'Check-out date must be at least 1 day after Check-in date.'
      );
      return;
    }
    if (!roomCount || roomCount < 1) {
      setBookingFormError(
        isAr ? 'يجب اختيار غرفة واحدة على الأقل.' : 'Please select at least 1 room.'
      );
      return;
    }

    setBookingFormError('');

    const stayBreakdown = calculateStayBreakdown(
      selectedHotelToBook,
      checkInDate,
      checkOutDate,
      roomCount,
      {
        variant: bookingRoomVariant,
        suiteOptionId: bookingRoomVariant === 'suite' ? bookingSuiteOptionId : null,
        isAgent: userMode === 'agent',
        seasonOverride: bookingSeasonKey,
      }
    );

    const activeSuiteObj =
      bookingRoomVariant === 'suite' && hotelHasSuites(selectedHotelToBook)
        ? getHotelSuiteOptions(
            selectedHotelToBook,
            bookingSeasonKey,
            bookingDayType,
            userMode === 'agent'
          ).find((s) => s.id === bookingSuiteOptionId)
        : undefined;

    const roomLabel = activeSuiteObj
      ? activeSuiteObj.name
      : bookingRoomVariant.toUpperCase();

    const newBookingId = `NS-${Math.floor(1000 + Math.random() * 9000)}`;
    const activeSeasonName =
      bookingSeasonKey === 'high' ? 'High Season' : 'Low Season';
    const dayScheduleSummary = `${stayBreakdown.weekdayNights} Wkday + ${stayBreakdown.weekendNights} Wkend (Thu-Fri)`;

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newBooking: MasterBooking = {
      id: newBookingId,
      createdAt: formattedDate,
      category: 'hotel',
      portalType: userMode,
      clientName: resolvedName,
      contactPhone: resolvedPhone,
      whatsappNumber: resolvedPhone,
      clientEmail: currentUser?.email,
      agentAgencyName:
        userMode === 'agent' ? currentUser?.agencyName || 'B2B Partner Agent' : undefined,
      status: 'Pending',
      summary: `${selectedHotelToBook.name} [${roomLabel} · ${activeSeasonName} · ${dayScheduleSummary}] (${roomCount} ${
        roomCount > 1 ? 'Rooms' : 'Room'
      }, ${stayBreakdown.totalNights}N - ${selectedCity})`,
      estimatedPriceSar: stayBreakdown.totalSar,
      hotelDetails: {
        city: selectedCity,
        hotelName: selectedHotelToBook.name,
        checkInDate,
        checkOutDate,
        nightsCount: stayBreakdown.totalNights,
        roomCount,
        classTier: selectedHotelToBook.classTier,
        mealPlan,
        roomVariantLabel: roomLabel,
        dayRateType: bookingDayType,
      },
      specialNotes:
        specialRequests || 'Haram view preferred, adjacent family rooms requested.',
    };

    if (onRequestPayment) {
      onRequestPayment(newBooking, {
        title: selectedHotelToBook.name,
        category: 'Hotel Reservation',
        summary: `${selectedHotelToBook.name} [${roomLabel} · ${activeSeasonName}] · ${stayBreakdown.totalNights}N (${dayScheduleSummary}) · ${roomCount} Room(s)`,
        totalAmountSar: stayBreakdown.totalSar,
      });
      setSelectedHotelToBook(null);
      return;
    }

    onAddBooking(newBooking);
    setSelectedHotelToBook(null);
    setSuccessBooking(newBooking);
  };

  const getAvailabilityBadge = (status?: string) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50';
      case 'Limited':
        return 'bg-amber-950/90 text-amber-300 border-amber-500/50';
      case 'Sold Out':
        return 'bg-rose-950/90 text-rose-300 border-rose-500/50';
      case 'On Request':
        return 'bg-purple-950/90 text-purple-300 border-purple-500/50';
      default:
        return 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50';
    }
  };

  const calendarDayClassName = (date: Date) => {
    const classes: string[] = [];
    if (isHighSeasonDate(date)) classes.push('ns-cal-high-season');
    if (isSaudiWeekendDate(date)) classes.push('ns-cal-weekend');
    return classes.join(' ');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Module Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-wider">
            <Hotel className="w-4 h-4" />
            <span>Holy Sanctuaries Hospitality Network</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1">
            Makkah & Madinah Hotel Reservations
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Compare live Weekday (Sat–Wed) & Saudi Weekend (Thu–Fri) rates across 5-Star, 4-Star,
            3-Star Suites, and Group Economy properties with automatic High Season calendar pricing.
          </p>
        </div>

        {/* Action Controls & Admin Link */}
        <div className="flex items-center gap-2 flex-wrap">
          {onOpenAdminPanel && (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#142956] hover:bg-[#1f3f80] text-[#f3e5ab] text-xs font-bold border border-[#274889] transition-all shadow-sm cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Admin Rates Manager</span>
            </button>
          )}

          <a
            href={createWhatsAppUrl(
              `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - NAJMAT SAFAR)*\n` +
                `I would like assistance checking hotel rates, suites, and availability for Makkah & Madinah.\n` +
                `• Hotline: ${CONTACT_WHATSAPP}\n` +
                `Please share current availability. Shukran!`,
              CONTACT_WHATSAPP_DIGITS
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold border border-emerald-400/40 transition-all shadow-sm"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>WhatsApp Hotline: {CONTACT_WHATSAPP}</span>
          </a>
        </div>
      </div>

      {/* Responsive Search, Season Calendar & Suites Filter Strip */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#091533] border border-[#1b3469] space-y-4">
        {/* Seasonal Pricing Status Banner & High Season Calendar Quick Presets */}
        <div
          className={`px-4 py-3 rounded-xl border flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-xs ${currentSeason.badgeColor}`}
        >
          <div className="flex items-start sm:items-center gap-2 flex-wrap">
            <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5 sm:mt-0" />
            <span className="font-bold">{currentSeason.seasonName}:</span>
            <span className="text-slate-200">{currentSeason.description}</span>
            <span className="text-[11px] font-mono text-[#f3e5ab]">
              ({currentSeason.sampleMultiplierText})
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {SEASON_QUICK_PRESETS.map((preset) => {
              const presetInfo = getSeasonInfoForDate(preset.checkIn);
              const isActive =
                currentSeason.windowId === presetInfo.windowId &&
                checkInDate === preset.checkIn;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setCheckInDate(preset.checkIn);
                    setCheckOutDate(preset.checkOut);
                    setSelectedSeasonOverrides({});
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#d4af37] text-[#070e22] border-[#d4af37]'
                      : 'bg-[#070e22]/80 hover:bg-[#112349] text-slate-200 border-[#234283]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowSeasonModal(true)}
              className="px-3 py-1 rounded-lg bg-[#070e22] hover:bg-[#112349] text-[#f3e5ab] font-bold border border-[#d4af37]/50 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Season Calendar</span>
            </button>
          </div>
        </div>

        {/* City Toggle + Global Weekday / Weekend Rate Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <button
              type="button"
              onClick={() => setSelectedCity('Makkah')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                selectedCity === 'Makkah'
                  ? 'bg-gradient-to-r from-blue-700 to-blue-600 text-white shadow-md border border-blue-400/40'
                  : 'bg-[#0c1836] text-slate-300 hover:text-white border border-[#1a3469]'
              }`}
            >
              <Hotel className="w-4 h-4 text-[#d4af37]" />
              <span>
                Makkah ({allHotels.filter((h) => h.city === 'Makkah').length} Hotels)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCity('Madinah')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
                selectedCity === 'Madinah'
                  ? 'bg-gradient-to-r from-emerald-800 to-emerald-700 text-white shadow-md border border-emerald-400/40'
                  : 'bg-[#0c1836] text-slate-300 hover:text-white border border-[#1a3469]'
              }`}
            >
              <Hotel className="w-4 h-4 text-emerald-400" />
              <span>
                Madinah ({allHotels.filter((h) => h.city === 'Madinah').length} Hotels)
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Global Weekday vs Weekend Switcher */}
            <div className="inline-flex items-center p-0.5 rounded-xl bg-[#060f26] border border-[#1b3469]">
              {(
                [
                  { id: 'auto', label: 'Auto (By Dates)' },
                  { id: 'weekday', label: 'Weekday (Sat–Wed)' },
                  { id: 'weekend', label: 'Weekend (Thu–Fri)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setGlobalDayRateMode(opt.id);
                    setSelectedDayTypes({});
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                    globalDayRateMode === opt.id
                      ? opt.id === 'weekend'
                        ? 'bg-sky-500 text-slate-950 shadow'
                        : 'bg-[#d4af37] text-[#070e22] shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-bold text-[#d4af37] px-2.5 py-1.5 rounded-xl bg-[#10234a] border border-[#203c7a] whitespace-nowrap">
              {userMode === 'agent'
                ? 'B2B Agent Net (-10 SAR)'
                : 'Direct Customer Tariff'}
            </span>
          </div>
        </div>

        {/* Category Filter Pills + Prominent Suites Only Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#142852]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {(['All', '5-Star', '4-Star', '3-Star', 'Economy'] as const).map((tier) => {
              const isEconomyBlocked = suitesOnly && tier === 'Economy';
              const isActive = selectedClassTier === tier;
              const tierCount = cityHotels.filter(
                (h) =>
                  (tier === 'All' || h.classTier === tier) &&
                  (!suitesOnly || hotelHasSuites(h))
              ).length;

              return (
                <button
                  key={tier}
                  type="button"
                  disabled={isEconomyBlocked}
                  onClick={() => setSelectedClassTier(tier)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap transition-all ${
                    isEconomyBlocked
                      ? 'bg-[#071024] text-slate-600 border-[#142347] cursor-not-allowed'
                      : isActive
                      ? 'bg-blue-600 text-white border-blue-400 shadow cursor-pointer'
                      : 'bg-[#0c1836] text-slate-300 border-[#1a3469] hover:text-white cursor-pointer'
                  }`}
                >
                  {tier === 'All'
                    ? suitesOnly
                      ? `All 3–5★ Suites (${tierCount})`
                      : `All (${tierCount})`
                    : `${tier} (${tierCount})`}
                </button>
              );
            })}

            {/* Dedicated Suites Only Category Button (3-Star, 4-Star & 5-Star Only) */}
            <button
              type="button"
              onClick={handleToggleSuitesOnly}
              className={`ml-1 flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                suitesOnly
                  ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-[#070e22] border-[#f3e5ab] shadow-lg shadow-[#d4af37]/20'
                  : 'bg-[#122248] hover:bg-[#193066] text-[#f3e5ab] border-[#d4af37]/60'
              }`}
            >
              <Crown className={`w-3.5 h-3.5 ${suitesOnly ? 'text-[#070e22]' : 'text-[#d4af37]'}`} />
              <span>Suites Only ({citySuiteStats.total})</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-400 whitespace-nowrap">
            Showing <strong className="text-white font-mono">{filteredHotels.length}</strong> properties in {selectedCity}
          </span>
        </div>

        {/* Date Range, Duration, Rooms & Search Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-[#142852]">
          <div className="col-span-2 sm:col-span-2 lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Check-in & Check-out Range (High Season Highlighted)
            </label>
            <DatePicker
              selectsRange={true}
              startDate={parseLocalDate(checkInDate)}
              endDate={parseLocalDate(checkOutDate)}
              onChange={(update: [Date | null, Date | null]) => {
                const [start, end] = update;
                setCheckInDate(start ? formatLocalDate(start) : '');
                setCheckOutDate(end ? formatLocalDate(end) : '');
                setSelectedSeasonOverrides({});
              }}
              dayClassName={calendarDayClassName}
              minDate={new Date()}
              placeholderText="Select Check-in to Check-out"
              className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#0e1d3f] border border-[#1e3a73] text-white font-mono"
              dateFormat="yyyy-MM-dd"
            />
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
              <span className="text-[#f3e5ab]">■ Gold: Dec 15–Jan 15 & Feb 02–Mar 16</span>
              <span className="text-sky-300">▬ Blue underline: Thu–Fri Weekend</span>
            </p>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Stay Duration</label>
            <div
              className={`px-2.5 py-1.5 text-xs rounded-lg bg-[#071128] border font-bold ${
                isDateRangeInvalid
                  ? 'border-amber-500/60 text-amber-300'
                  : 'border-[#14264e] text-[#f3e5ab]'
              }`}
            >
              {nightsCount} {nightsCount === 1 ? 'Night' : 'Nights'}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Rooms Count</label>
            <input
              type="number"
              min={1}
              max={50}
              value={roomCount}
              onChange={(e) => setRoomCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#0e1d3f] border border-[#1e3a73] text-white font-mono"
            />
          </div>

          <div className="col-span-2 sm:col-span-2 lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Filter Hotel</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hotel name, view, or distance..."
                className="w-full pl-9 pr-2.5 py-1.5 text-xs rounded-lg bg-[#0e1d3f] border border-[#1e3a73] text-white"
              />
            </div>
          </div>
        </div>

        {isDateRangeInvalid && (
          <p className="text-[11px] text-amber-300 bg-amber-950/40 border border-amber-500/40 rounded-lg px-3 py-1.5">
            {isAr
              ? 'ملاحظة: يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول بيوم واحد على الأقل.'
              : 'Note: Check-out date must be at least 1 day after Check-in date.'}
          </p>
        )}
      </div>

      {/* Suites Availability Summary Strip (appears when Suites Only filter is active) */}
      {suitesOnly && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0c1a3a] via-[#10244e] to-[#0c1a3a] border border-[#d4af37]/60 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#f3e5ab] uppercase tracking-wider">
              <Crown className="w-4 h-4 text-[#d4af37]" />
              <span>
                Verified {selectedCity} Suite Options ({citySuiteStats.total} Properties)
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Showing only 3-Star, 4-Star, and 5-Star hotels with genuine Junior, Executive, and Royal/Family Suites.
              Economy inns are automatically excluded.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setSelectedClassTier('5-Star')}
              className={`px-2.5 py-1.5 rounded-lg border font-bold whitespace-nowrap cursor-pointer ${
                selectedClassTier === '5-Star'
                  ? 'bg-[#d4af37] text-[#070e22] border-[#f3e5ab]'
                  : 'bg-[#071128] text-slate-200 border-[#244280] hover:border-[#d4af37]/60'
              }`}
            >
              5-Star Suites: {citySuiteStats.fiveStar}
            </button>
            <button
              type="button"
              onClick={() => setSelectedClassTier('4-Star')}
              className={`px-2.5 py-1.5 rounded-lg border font-bold whitespace-nowrap cursor-pointer ${
                selectedClassTier === '4-Star'
                  ? 'bg-[#d4af37] text-[#070e22] border-[#f3e5ab]'
                  : 'bg-[#071128] text-slate-200 border-[#244280] hover:border-[#d4af37]/60'
              }`}
            >
              4-Star Suites: {citySuiteStats.fourStar}
            </button>
            <button
              type="button"
              onClick={() => setSelectedClassTier('3-Star')}
              className={`px-2.5 py-1.5 rounded-lg border font-bold whitespace-nowrap cursor-pointer ${
                selectedClassTier === '3-Star'
                  ? 'bg-[#d4af37] text-[#070e22] border-[#f3e5ab]'
                  : 'bg-[#071128] text-slate-200 border-[#244280] hover:border-[#d4af37]/60'
              }`}
            >
              3-Star Suites: {citySuiteStats.threeStar}
            </button>
            {citySuiteStats.minSuiteRate > 0 && (
              <span className="px-3 py-1.5 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-mono font-bold tabular-nums whitespace-nowrap">
                From {formatSar(citySuiteStats.minSuiteRate)}/N
              </span>
            )}
          </div>
        </div>
      )}

      {/* Hotel Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHotels.map((hotel, idx) => {
          const hasSuites = hotelHasSuites(hotel);
          const rawVariant = selectedVariants[hotel.id] || 'double';
          const currentVariant: keyof RoomVariantRates =
            suitesOnly && hasSuites
              ? 'suite'
              : rawVariant === 'suite' && !hasSuites
              ? 'double'
              : rawVariant;

          const activeSeasonKey = selectedSeasonOverrides[hotel.id] || currentSeason.seasonKey;
          const activeDayType: DayRateType =
            selectedDayTypes[hotel.id] || effectiveDefaultDayType;

          const suiteOptions = hasSuites
            ? getHotelSuiteOptions(hotel, activeSeasonKey, activeDayType, userMode === 'agent')
            : [];
          const activeSuiteOption =
            suiteOptions.find((s) => s.id === selectedSuiteOptionIds[hotel.id]) ||
            suiteOptions[0];

          // Weekday & Weekend rates for currently inspected room/suite
          const dayRatesForVariant = getHotelDayRates(
            hotel,
            currentVariant,
            activeSeasonKey,
            userMode === 'agent'
          );

          const seasonalLowDayRate = getVariantDayRate(
            hotel,
            currentVariant,
            'low',
            activeDayType,
            activeSuiteOption?.id
          );
          const seasonalHighDayRate = getVariantDayRate(
            hotel,
            currentVariant,
            'high',
            activeDayType,
            activeSuiteOption?.id
          );

          const activeNightlyRate =
            currentVariant === 'suite' && activeSuiteOption
              ? activeSuiteOption.activeNightlySar
              : activeDayType === 'weekend'
              ? dayRatesForVariant.weekendSar
              : dayRatesForVariant.weekdaySar;

          const alternateDayNightlyRate =
            currentVariant === 'suite' && activeSuiteOption
              ? activeSuiteOption.alternateDaySar
              : activeDayType === 'weekend'
              ? dayRatesForVariant.weekdaySar
              : dayRatesForVariant.weekendSar;

          const stayBreakdown = calculateStayBreakdown(
            hotel,
            checkInDate,
            checkOutDate,
            roomCount,
            {
              variant: currentVariant,
              suiteOptionId: currentVariant === 'suite' ? activeSuiteOption?.id : null,
              isAgent: userMode === 'agent',
              seasonOverride: selectedSeasonOverrides[hotel.id] || null,
            }
          );

          const availability = hotel.availability || 'Available';
          const fallbackCategory = hotel.city === 'Makkah' ? 'makkah_hotel' : 'madinah_hotel';
          const visual = getHotelVisualPresentation(hotel, idx);

          const seasonDisplayNames: Record<SeasonKey, string> = {
            low: 'Low Season',
            high: 'High Season',
          };

          const galleryImages = [
            ...(visual.isRemoved ? [] : [visual.src]),
            ...(hotel.additionalImages || []),
          ].filter(Boolean);
          const rawPhotoIdx = activePhotoIndices[hotel.id] || 0;
          const activePhotoIdx = galleryImages.length > 0 ? rawPhotoIdx % galleryImages.length : 0;
          const currentPhotoSrc = galleryImages[activePhotoIdx] || '';

          const whatsappRoomLabel =
            currentVariant === 'suite' && activeSuiteOption
              ? activeSuiteOption.name
              : `${currentVariant.toUpperCase()} Room`;

          const directHotelWhatsAppUrl = createWhatsAppUrl(
            `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager)*\n` +
              `I would like to reserve rooms at *${hotel.name}* (${hotel.city}):\n` +
              `• *Season:* ${seasonDisplayNames[activeSeasonKey]} (${activeDayType === 'weekend' ? 'Thu–Fri Weekend' : 'Sat–Wed Weekday'} view)\n` +
              `• *Room / Suite:* ${whatsappRoomLabel}\n` +
              `• *Stay:* ${checkInDate} to ${checkOutDate} (${stayBreakdown.totalNights}N: ${stayBreakdown.weekdayNights} Wkday + ${stayBreakdown.weekendNights} Wkend)\n` +
              `• *Rooms Required:* ${roomCount} Room(s)\n` +
              `• *Active Nightly:* SAR ${activeNightlyRate}/night · Est. Total: SAR ${stayBreakdown.totalSar.toLocaleString()}\n` +
              `• *Portal:* ${userMode === 'agent' ? 'B2B Partner Wholesale' : 'Direct Booking'}\n\n` +
              `Please confirm availability and lock the official hotel voucher. Shukran!`,
            CONTACT_WHATSAPP_DIGITS
          );

          return (
            <div
              key={hotel.id}
              className="rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37]/60 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group"
            >
              {/* Hotel Imagery */}
              <div className="relative h-52 w-full overflow-hidden bg-slate-900">
                {currentPhotoSrc ? (
                  <img
                    src={currentPhotoSrc}
                    alt={`${hotel.name} — ${visual.viewPerspectiveLabel}`}
                    referrerPolicy="no-referrer"
                    onError={(e) => handleImageFallback(e, fallbackCategory)}
                    style={{
                      objectPosition: activePhotoIdx === 0 ? visual.objectPosition : '50% 50%',
                      filter: activePhotoIdx === 0 ? visual.filterStyle : 'none',
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#091533] via-[#0d1f47] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1.5">
                    <ImageIcon className="w-7 h-7 text-[#d4af37]/60" />
                    <span className="text-xs font-semibold text-slate-300">{hotel.name}</span>
                    <span className="text-[10px] text-slate-400">Photo Removed by Admin</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-[#091533]/25 to-black/35 pointer-events-none" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-wide text-[#f3e5ab] bg-[#070e22]/85 backdrop-blur-sm px-2.5 py-1 rounded-md border border-[#d4af37]/40">
                    {hotel.city} · {hotel.classTier}
                    {hasSuites ? ' · Suites' : ''}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getAvailabilityBadge(
                      availability
                    )}`}
                  >
                    {availability}
                  </span>
                </div>

                {galleryImages.length > 1 && (
                  <div className="absolute inset-y-0 left-2 right-2 flex items-center justify-between pointer-events-none">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndices((prev) => ({
                          ...prev,
                          [hotel.id]: (activePhotoIdx - 1 + galleryImages.length) % galleryImages.length,
                        }));
                      }}
                      className="pointer-events-auto p-1.5 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/20 cursor-pointer"
                      title="Previous Photo"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhotoIndices((prev) => ({
                          ...prev,
                          [hotel.id]: (activePhotoIdx + 1) % galleryImages.length,
                        }));
                      }}
                      className="pointer-events-auto p-1.5 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/20 cursor-pointer"
                      title="Next Photo"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[11px] font-semibold text-white drop-shadow truncate">
                    {hotel.viewType}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {galleryImages.length > 1 && (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/75 text-emerald-300 border border-emerald-500/40">
                        {activePhotoIdx + 1}/{galleryImages.length}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded bg-[#070e22]/85 backdrop-blur-sm border ${
                        visual.isSanctuaryView
                          ? 'text-[#f3e5ab] border-[#d4af37]/50'
                          : 'text-slate-200 border-slate-500/40'
                      }`}
                    >
                      {visual.viewPerspectiveLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Hotel Card Body */}
              <div className="p-5 space-y-3.5 flex-grow">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-snug">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">{hotel.arabicName}</p>
                  </div>

                  <div className="flex items-center gap-1 px-2 py-1 bg-[#10214b] rounded-md border border-[#203c7a] shrink-0">
                    <Star className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                    <span className="text-xs font-bold text-white font-mono tabular-nums">
                      {hotel.rating}
                    </span>
                  </div>
                </div>

                {/* Distance Label & Map Button */}
                <div className="p-2.5 rounded-xl bg-[#0c1836] border border-[#1a3162] flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 text-slate-200 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span className="font-semibold text-[#f3e5ab] truncate">{hotel.distanceLabel}</span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                      hotel.name + ' ' + hotel.city + ' Saudi Arabia'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-1 rounded bg-[#132d60] hover:bg-[#1a3a7d] text-[#f3e5ab] border border-[#d4af37]/40 font-bold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                    title="Open Google Maps Directions"
                  >
                    <MapPin className="w-3 h-3 text-[#d4af37]" />
                    <span>Map Dir</span>
                  </a>
                </div>

                {/* Weekday (Sat–Wed) vs Weekend (Thu–Fri) Segmented Card Toggle */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-slate-400">Day Type Schedule</span>
                    <span className="text-sky-300">
                      +{dayRatesForVariant.weekendUpliftPct}% Thu–Fri Weekend
                    </span>
                  </div>
                  <div className="grid grid-cols-2 p-0.5 rounded-xl bg-[#060f26] border border-[#1a3162] text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedDayTypes((prev) => ({ ...prev, [hotel.id]: 'weekday' }))
                      }
                      className={`py-1.5 px-2 rounded-lg font-bold transition-all cursor-pointer ${
                        activeDayType === 'weekday'
                          ? 'bg-[#d4af37] text-[#070e22] shadow'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Weekday (Sat–Wed)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedDayTypes((prev) => ({ ...prev, [hotel.id]: 'weekend' }))
                      }
                      className={`py-1.5 px-2 rounded-lg font-bold transition-all cursor-pointer ${
                        activeDayType === 'weekend'
                          ? 'bg-sky-500 text-slate-950 shadow'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Weekend (Thu–Fri)
                    </button>
                  </div>
                </div>

                {/* 2-Tier Seasonal Rate Matrix (Low & High Season for Active Day Type) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] uppercase font-bold tracking-wider">
                    <span className="text-slate-400">
                      Seasonal Rates ({currentVariant === 'suite' && activeSuiteOption ? activeSuiteOption.name : currentVariant})
                    </span>
                    <span className="text-[#d4af37]">
                      {activeDayType === 'weekend' ? 'Thu–Fri' : 'Sat–Wed'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        {
                          key: 'low' as const,
                          label: 'Low Season',
                          sub: 'Off-Peak',
                          rate: seasonalLowDayRate,
                          accentClass: 'text-emerald-300',
                        },
                        {
                          key: 'high' as const,
                          label: 'High Season',
                          sub: 'Dec 15–Jan 15 / Feb 2–Mar 16',
                          rate: seasonalHighDayRate,
                          accentClass: 'text-sky-300',
                        },
                      ] as const
                    ).map((tier) => {
                      const isActiveSeason = activeSeasonKey === tier.key;
                      return (
                        <button
                          key={tier.key}
                          type="button"
                          onClick={() =>
                            setSelectedSeasonOverrides((prev) => ({
                              ...prev,
                              [hotel.id]: tier.key,
                            }))
                          }
                          className={`p-2 rounded-lg text-left border transition-all cursor-pointer ${
                            isActiveSeason
                              ? 'bg-[#13295c] border-[#d4af37] ring-1 ring-[#d4af37]/50'
                              : 'bg-[#0b1838] border-[#1a3162] hover:border-[#2e529e]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`text-[10px] font-bold ${tier.accentClass}`}>
                              {tier.label}
                            </span>
                            <span className="text-[9px] text-slate-400 truncate">{tier.sub}</span>
                          </div>
                          <p className="text-xs font-extrabold text-white font-mono tabular-nums mt-0.5">
                            {formatSar(tier.rate)}
                            <span className="text-[9px] font-normal text-slate-400"> /N</span>
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Suites Tiers Breakdown Panel (shown when Suites Only or Suite variant selected on a 3–5★ Suite hotel) */}
                {hasSuites && (suitesOnly || currentVariant === 'suite') && suiteOptions.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#071128] border border-[#d4af37]/50 space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                      <span className="text-[#f3e5ab] flex items-center gap-1">
                        <Crown className="w-3 h-3 text-[#d4af37]" />
                        <span>Available Suite Tiers ({activeDayType === 'weekend' ? 'Thu–Fri' : 'Sat–Wed'})</span>
                      </span>
                      <span className="text-slate-400">{seasonDisplayNames[activeSeasonKey]}</span>
                    </div>
                    <div className="space-y-1.5">
                      {suiteOptions.map((suiteOpt) => {
                        const isPicked = activeSuiteOption?.id === suiteOpt.id && currentVariant === 'suite';
                        return (
                          <button
                            key={suiteOpt.id}
                            type="button"
                            onClick={() => {
                              setSelectedVariants((prev) => ({ ...prev, [hotel.id]: 'suite' }));
                              setSelectedSuiteOptionIds((prev) => ({
                                ...prev,
                                [hotel.id]: suiteOpt.id,
                              }));
                            }}
                            className={`w-full px-2.5 py-2 rounded-lg border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                              isPicked
                                ? 'bg-[#142a58] border-[#d4af37]'
                                : 'bg-[#0b1838] border-[#1a3162] hover:border-[#2e529e]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-white truncate">
                                {suiteOpt.name}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {suiteOpt.capacityLabel}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs font-extrabold text-[#f3e5ab] font-mono tabular-nums">
                                {formatSar(suiteOpt.activeNightlySar)}
                              </p>
                              <p className="text-[9px] text-slate-400 font-mono tabular-nums">
                                {activeDayType === 'weekend' ? 'Wkday' : 'Wkend'}: {formatSar(suiteOpt.alternateDaySar)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Room Variant Selector Buttons */}
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center justify-between">
                    <span>Room Occupancy:</span>
                    <span className="text-slate-400 font-normal">
                      {hotel.amenities.slice(0, 2).join(' · ')}
                    </span>
                  </span>

                  <div className="grid grid-cols-4 gap-1 text-[11px]">
                    {(['double', 'triple', 'quad', 'quint'] as const).map((variantKey) => (
                      <button
                        key={variantKey}
                        type="button"
                        onClick={() =>
                          setSelectedVariants((prev) => ({ ...prev, [hotel.id]: variantKey }))
                        }
                        className={`py-1 px-1 rounded text-center font-medium capitalize transition-all border cursor-pointer ${
                          currentVariant === variantKey
                            ? 'bg-[#d4af37] text-[#070e22] font-bold border-[#d4af37]'
                            : 'bg-[#0d1e44] text-slate-300 border-[#1a3366] hover:text-white'
                        }`}
                      >
                        {variantKey}
                      </button>
                    ))}
                  </div>

                  <div
                    className={`grid ${
                      hasSuites ? 'grid-cols-3' : 'grid-cols-2'
                    } gap-1 text-[11px] pt-0.5`}
                  >
                    {(['hexa', 'sharing'] as const).map((variantKey) => (
                      <button
                        key={variantKey}
                        type="button"
                        onClick={() =>
                          setSelectedVariants((prev) => ({ ...prev, [hotel.id]: variantKey }))
                        }
                        className={`py-1 px-1 rounded text-center font-medium capitalize transition-all border cursor-pointer ${
                          currentVariant === variantKey
                            ? 'bg-[#d4af37] text-[#070e22] font-bold border-[#d4af37]'
                            : 'bg-[#0d1e44] text-slate-300 border-[#1a3366] hover:text-white'
                        }`}
                      >
                        {variantKey === 'sharing' ? 'Per Bed' : variantKey}
                      </button>
                    ))}
                    {hasSuites && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVariants((prev) => ({ ...prev, [hotel.id]: 'suite' }));
                          if (!selectedSuiteOptionIds[hotel.id] && suiteOptions[0]) {
                            setSelectedSuiteOptionIds((prev) => ({
                              ...prev,
                              [hotel.id]: suiteOptions[0].id,
                            }));
                          }
                        }}
                        className={`py-1 px-1 rounded text-center font-medium transition-all border cursor-pointer ${
                          currentVariant === 'suite'
                            ? 'bg-[#d4af37] text-[#070e22] font-bold border-[#d4af37]'
                            : 'bg-[#0d1e44] text-[#f3e5ab] border-[#d4af37]/40 hover:border-[#d4af37]'
                        }`}
                      >
                        Suites (3)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Price & Action Footer */}
              <div className="p-5 pt-3 border-t border-[#152a55] space-y-3 bg-[#071128]/50">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-slate-400 block">
                      {currentVariant === 'suite' && activeSuiteOption
                        ? activeSuiteOption.name
                        : `${currentVariant.charAt(0).toUpperCase() + currentVariant.slice(1)}`}{' '}
                      · {activeDayType === 'weekend' ? 'Thu–Fri Weekend' : 'Sat–Wed Weekday'}
                    </span>
                    <p className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                      {formatSar(activeNightlyRate)}
                      <span className="text-xs font-normal text-slate-400 font-sans"> / night</span>
                    </p>
                    <span className="text-[10px] text-slate-400 font-mono tabular-nums">
                      {activeDayType === 'weekend' ? 'Sat–Wed Weekday' : 'Thu–Fri Weekend'}:{' '}
                      {formatSar(alternateDayNightlyRate)}/N
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">
                      Total {stayBreakdown.totalNights}N ({roomCount}R):
                    </span>
                    <p className="text-sm font-mono font-bold text-white tabular-nums">
                      {formatSar(stayBreakdown.totalSar)}
                    </p>
                    <span className="text-[9px] text-slate-400">
                      {stayBreakdown.weekdayNights} Wkday + {stayBreakdown.weekendNights} Wkend
                    </span>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenBookingModal(hotel)}
                    className="py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors text-center shadow cursor-pointer"
                  >
                    Lock Booking
                  </button>

                  <a
                    href={directHotelWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow border border-emerald-400/30"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span className="truncate">Send WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredHotels.length === 0 && (
        <div className="p-8 rounded-2xl bg-[#091533] border border-[#1b3469] text-center space-y-2">
          <p className="text-sm font-bold text-white">No hotels match your current filters.</p>
          <p className="text-xs text-slate-400">
            Try clearing your search term or switching class tier. Note that Economy hotels do not have suites.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedClassTier('All');
              setSuitesOnly(false);
              setSearchQuery('');
            }}
            className="mt-2 px-4 py-2 rounded-lg bg-[#d4af37] text-[#070e22] text-xs font-bold cursor-pointer"
          >
            Reset Hotel Filters
          </button>
        </div>
      )}

      {/* Booking Form Modal */}
      {selectedHotelToBook && (() => {
        const modalHasSuites = hotelHasSuites(selectedHotelToBook);
        const modalSuiteOptions = modalHasSuites
          ? getHotelSuiteOptions(
              selectedHotelToBook,
              bookingSeasonKey,
              bookingDayType,
              userMode === 'agent'
            )
          : [];
        const modalBreakdown = calculateStayBreakdown(
          selectedHotelToBook,
          checkInDate,
          checkOutDate,
          roomCount,
          {
            variant: bookingRoomVariant,
            suiteOptionId: bookingRoomVariant === 'suite' ? bookingSuiteOptionId : null,
            isAgent: userMode === 'agent',
            seasonOverride: bookingSeasonKey,
          }
        );

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
            <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl relative my-8">
              <button
                type="button"
                onClick={() => setSelectedHotelToBook(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <span className="text-[11px] font-bold text-[#d4af37] uppercase tracking-wider">
                  Confirm Hotel Reservation
                </span>
                <h2 className="text-xl font-bold text-white font-display mt-0.5">
                  {selectedHotelToBook.name}
                </h2>
                <p className="text-xs text-slate-300">
                  {selectedHotelToBook.city} · {selectedHotelToBook.classTier} ·{' '}
                  {selectedHotelToBook.distanceLabel}
                </p>
              </div>

              <form onSubmit={handleConfirmHotelBooking} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Seasonal Tariff Window *
                    </label>
                    <select
                      value={bookingSeasonKey}
                      onChange={(e) => setBookingSeasonKey(e.target.value as SeasonKey)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white"
                    >
                      <option value="low">
                        Low Season -{' '}
                        {formatSar(
                          getVariantDayRate(
                            selectedHotelToBook,
                            bookingRoomVariant,
                            'low',
                            bookingDayType,
                            bookingSuiteOptionId
                          )
                        )}
                        /N
                      </option>
                      <option value="high">
                        High Season (Dec 15–Jan 15 / Feb 02–Mar 16) -{' '}
                        {formatSar(
                          getVariantDayRate(
                            selectedHotelToBook,
                            bookingRoomVariant,
                            'high',
                            bookingDayType,
                            bookingSuiteOptionId
                          )
                        )}
                        /N
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Preview Day Rate *
                    </label>
                    <div className="grid grid-cols-2 p-0.5 rounded-xl bg-[#060f26] border border-[#1e3a73] text-[11px]">
                      <button
                        type="button"
                        onClick={() => setBookingDayType('weekday')}
                        className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                          bookingDayType === 'weekday'
                            ? 'bg-[#d4af37] text-[#070e22]'
                            : 'text-slate-300'
                        }`}
                      >
                        Weekday
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingDayType('weekend')}
                        className={`py-1.5 rounded-lg font-bold cursor-pointer ${
                          bookingDayType === 'weekend'
                            ? 'bg-sky-500 text-slate-950'
                            : 'text-slate-300'
                        }`}
                      >
                        Weekend
                      </button>
                    </div>
                  </div>
                </div>

                {/* Room Variant Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Selected Room Variant *
                  </label>
                  <select
                    value={bookingRoomVariant}
                    onChange={(e) =>
                      setBookingRoomVariant(e.target.value as keyof RoomVariantRates)
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white"
                  >
                    <option value="double">
                      Double Room (2 Beds) -{' '}
                      {formatSar(
                        getVariantDayRate(
                          selectedHotelToBook,
                          'double',
                          bookingSeasonKey,
                          bookingDayType
                        )
                      )}
                      /N
                    </option>
                    <option value="triple">
                      Triple Room (3 Beds) -{' '}
                      {formatSar(
                        getVariantDayRate(
                          selectedHotelToBook,
                          'triple',
                          bookingSeasonKey,
                          bookingDayType
                        )
                      )}
                      /N
                    </option>
                    <option value="quad">
                      Quad Room (4 Beds) -{' '}
                      {formatSar(
                        getVariantDayRate(
                          selectedHotelToBook,
                          'quad',
                          bookingSeasonKey,
                          bookingDayType
                        )
                      )}
                      /N
                    </option>
                    <option value="quint">
                      Quint Room (5 Beds) -{' '}
                      {formatSar(
                        getVariantDayRate(
                          selectedHotelToBook,
                          'quint',
                          bookingSeasonKey,
                          bookingDayType
                        )
                      )}
                      /N
                    </option>
                    <option value="hexa">
                      Hexa Room (6 Beds) -{' '}
                      {formatSar(
                        getVariantDayRate(
                          selectedHotelToBook,
                          'hexa',
                          bookingSeasonKey,
                          bookingDayType
                        )
                      )}
                      /N
                    </option>
                    <option value="sharing">
                      Sharing Bed (Per Bed) -{' '}
                      {formatSar(
                        getVariantDayRate(
                          selectedHotelToBook,
                          'sharing',
                          bookingSeasonKey,
                          bookingDayType
                        )
                      )}
                      /N
                    </option>
                    {modalHasSuites && (
                      <option value="suite">
                        Hotel Suite Tier -{' '}
                        {formatSar(
                          getVariantDayRate(
                            selectedHotelToBook,
                            'suite',
                            bookingSeasonKey,
                            bookingDayType,
                            bookingSuiteOptionId
                          )
                        )}
                        /N
                      </option>
                    )}
                  </select>
                </div>

                {/* Specific Suite Tier Picker when Suite selected */}
                {modalHasSuites && bookingRoomVariant === 'suite' && modalSuiteOptions.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-[#f3e5ab] mb-1">
                      Select Suite Category *
                    </label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {modalSuiteOptions.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setBookingSuiteOptionId(s.id)}
                          className={`px-3 py-2 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                            bookingSuiteOptionId === s.id
                              ? 'bg-[#142a58] border-[#d4af37] text-white'
                              : 'bg-[#0c1836] border-[#1e3a73] text-slate-300'
                          }`}
                        >
                          <span>
                            <strong className="text-white">{s.name}</strong>{' '}
                            <span className="text-[10px] text-slate-400">({s.capacityLabel})</span>
                          </span>
                          <span className="font-mono font-bold text-[#d4af37] tabular-nums">
                            {formatSar(s.activeNightlySar)}/N
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Guest / Agent Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Guest / Group Leader Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Guest Full Name"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      WhatsApp Number (with code) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientWhatsapp}
                      onChange={(e) => setClientWhatsapp(e.target.value)}
                      placeholder="+966 51 056 4438"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                {/* Stay Dates & Rooms */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Rooms Count
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={roomCount}
                      onChange={(e) => setRoomCount(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Check-in & Check-out Range
                    </label>
                    <DatePicker
                      selectsRange={true}
                      startDate={parseLocalDate(checkInDate)}
                      endDate={parseLocalDate(checkOutDate)}
                      onChange={(update: [Date | null, Date | null]) => {
                        const [start, end] = update;
                        setCheckInDate(start ? formatLocalDate(start) : '');
                        setCheckOutDate(end ? formatLocalDate(end) : '');
                      }}
                      dayClassName={calendarDayClassName}
                      minDate={new Date()}
                      placeholderText="Select Check-in to Check-out"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white font-mono"
                      dateFormat="yyyy-MM-dd"
                    />
                  </div>
                </div>

                {/* Meal Plan */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Meal Inclusions
                  </label>
                  <select
                    value={mealPlan}
                    onChange={(e) => setMealPlan(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white"
                  >
                    <option value="Bed & Breakfast">Bed & Breakfast (Buffet Included)</option>
                    <option value="Half Board (Breakfast + Dinner)">
                      Half Board (Breakfast & Dinner)
                    </option>
                    <option value="Full Board (All Meals)">
                      Full Board (Breakfast, Lunch & Dinner)
                    </option>
                    <option value="Room Only">Room Only (No Meals)</option>
                  </select>
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Special Requests
                  </label>
                  <input
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Kaaba view upper floor, interconnected rooms, late check-in..."
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white"
                  />
                </div>

                {/* Cost Calculation Summary (Exact Mixed Weekday/Weekend Stay Total) */}
                <div className="p-3.5 rounded-xl bg-[#071128] border border-[#182f5e] flex items-center justify-between text-xs gap-2">
                  <div>
                    <span className="text-slate-400">Exact Mixed-Night Stay Total:</span>
                    <p className="text-base font-extrabold text-[#d4af37] font-mono tabular-nums">
                      {formatSar(modalBreakdown.totalSar)}
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-slate-400">
                    <span>
                      {modalBreakdown.totalNights} Nights · {roomCount}{' '}
                      {roomCount > 1 ? 'Rooms' : 'Room'}
                    </span>
                    <p className="text-emerald-400 font-semibold">
                      {modalBreakdown.weekdayNights} Wkday + {modalBreakdown.weekendNights} Wkend
                    </p>
                  </div>
                </div>

                {bookingFormError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200">
                    {bookingFormError}
                  </div>
                )}

                {/* Dual Action Buttons */}
                <div className="space-y-2 pt-1">
                  <a
                    href={createWhatsAppUrl(
                      `*NAJMAT SAFAR Services Company (شركة نجمة سفر للخدمات)*\n` +
                        `*Attention: Brother M Sheraz Ahmad (Reservations Manager)*\n\n` +
                        `Assalam-o-Alaikum,\nI would like to lock reservations for:\n` +
                        `• *Hotel:* ${selectedHotelToBook.name} (${selectedHotelToBook.city})\n` +
                        `• *Season:* ${bookingSeasonKey}\n` +
                        `• *Room Variant:* ${bookingRoomVariant.toUpperCase()} Room\n` +
                        `• *Guest Name:* ${clientName}\n` +
                        `• *Contact WhatsApp:* ${clientWhatsapp}\n` +
                        `• *Stay Dates:* ${checkInDate} to ${checkOutDate} (${modalBreakdown.totalNights}N: ${modalBreakdown.weekdayNights} Wkday + ${modalBreakdown.weekendNights} Wkend)\n` +
                        `• *Rooms Count:* ${roomCount} Room(s)\n` +
                        `• *Meal Plan:* ${mealPlan}\n` +
                        `• *Est. Total:* SAR ${modalBreakdown.totalSar.toLocaleString()}\n` +
                        `• *Notes:* ${specialRequests || 'Standard reservation request'}\n\n` +
                        `Please check live inventory and issue hotel confirmation voucher. Barakallahu Feekum!`,
                      CONTACT_WHATSAPP_DIGITS
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Send Direct to WhatsApp Hotline ({CONTACT_WHATSAPP})</span>
                  </a>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#142956] hover:bg-[#1e3c7c] text-white font-bold text-xs flex items-center justify-center gap-2 border border-[#274889] transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-[#d4af37]" />
                    <span>Log Reservation in Master Log Database</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Success Notification Modal */}
      {successBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setSuccessBooking(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white font-display">
                Hotel Reservation Recorded!
              </h3>
              <p className="text-xs text-slate-300">
                Reference #{successBooking.id} has been added to the Bookings Master Log database.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1e3a73] space-y-2 text-xs text-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Hotel:</span>
                <span className="font-semibold text-white">
                  {successBooking.hotelDetails?.hotelName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">City / Class:</span>
                <span>
                  {successBooking.hotelDetails?.city} · {successBooking.hotelDetails?.classTier}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Stay Duration:</span>
                <span className="font-mono">
                  {successBooking.hotelDetails?.checkInDate} to{' '}
                  {successBooking.hotelDetails?.checkOutDate} (
                  {successBooking.hotelDetails?.nightsCount} Nights)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Price:</span>
                <span className="font-mono font-bold text-[#f3e5ab]">
                  SAR {successBooking.estimatedPriceSar.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={createWhatsAppUrl(
                  `*NAJMAT SAFAR Services Company - Hotel Booking Ref #${successBooking.id}*\n` +
                    `Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager),\n\n` +
                    `I have placed a hotel reservation request:\n` +
                    `• *Hotel:* ${successBooking.hotelDetails?.hotelName} (${successBooking.hotelDetails?.city})\n` +
                    `• *Guest:* ${successBooking.clientName}\n` +
                    `• *Dates:* ${successBooking.hotelDetails?.checkInDate} to ${successBooking.hotelDetails?.checkOutDate}\n` +
                    `• *Rooms:* ${successBooking.hotelDetails?.roomCount} Rooms (${successBooking.hotelDetails?.mealPlan})\n` +
                    `• *Total:* SAR ${successBooking.estimatedPriceSar.toLocaleString()}\n\n` +
                    `Please issue official hotel confirmation voucher. Barakallahu Feekum!`,
                  CONTACT_WHATSAPP_DIGITS
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Notify M Sheraz Ahmad on WhatsApp Hotline ({CONTACT_WHATSAPP})</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setSuccessBooking(null);
                  onOpenMasterLog();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#142956] hover:bg-[#1f3d7d] text-white font-semibold text-xs border border-[#274889] transition-colors cursor-pointer"
              >
                Open Bookings Master Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Season Highlights & High Season Calendar Matrix Modal */}
      {showSeasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative my-8">
            <button
              type="button"
              onClick={() => setShowSeasonModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#142a56] border border-[#d4af37]/40 text-[#d4af37]">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#d4af37] uppercase tracking-wider">
                  Official Makkah & Madinah High Season Calendar (2026–2027)
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                  High Season Windows, Ramadan Dates & Saudi Weekends
                </h2>
              </div>
            </div>

            {/* Selected Date Range Summary Box */}
            <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-2">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                Your Active Booking Stay Window
              </span>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-white font-mono">
                  <span>
                    Check-in: <strong className="text-[#f3e5ab]">{checkInDate}</strong>
                  </span>
                  <span>→</span>
                  <span>
                    Check-out: <strong className="text-[#f3e5ab]">{checkOutDate}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-[#142a56] text-white font-bold">
                    {nightsCount} Nights
                  </span>
                  <span className={`px-2.5 py-1 rounded font-bold border ${currentSeason.badgeColor}`}>
                    {currentSeason.shortLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* 12-Month High Season Calendar Matrix */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Annual Season Matrix (Click Any Month to Preview Live Rates)
                </h3>
                <span className="text-[11px] text-[#f3e5ab] font-semibold">
                  Thu–Fri Weekend: +12% to +20% vs Sat–Wed Weekday
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {CALENDAR_MONTH_WINDOWS.map((m) => {
                  const isHighMonth = m.status !== 'low';
                  return (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => {
                        setCheckInDate(m.presetCheckIn);
                        setCheckOutDate(m.presetCheckOut);
                        setSelectedSeasonOverrides({});
                        setShowSeasonModal(false);
                      }}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isHighMonth
                          ? 'bg-gradient-to-br from-[#1b2d5b] to-[#122042] border-[#d4af37]/70 hover:border-[#f3e5ab]'
                          : 'bg-[#0b1838] border-[#1b3469] hover:border-emerald-400/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-white">{m.name}</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            isHighMonth
                              ? 'bg-[#d4af37] text-[#070e22]'
                              : 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/40'
                          }`}
                        >
                          {isHighMonth ? 'HIGH PEAK' : 'LOW'}
                        </span>
                      </div>
                      <p className="text-[10px] font-bold text-[#f3e5ab] mt-1">{m.badge}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{m.windowNote}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Monthly Rate Trend Chart */}
            <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Saudi Market Seasonal Index (Dec 15–Jan 15 & Feb 02–Mar 16 Peaks)
                </h3>
                <span className="text-[10px] text-[#d4af37] font-semibold">
                  Low Season (1.0x) vs High Season (+28% to +35%)
                </span>
              </div>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={[
                      { month: 'Jan', multiplier: 1.32 },
                      { month: 'Feb', multiplier: 1.34 },
                      { month: 'Mar', multiplier: 1.30 },
                      { month: 'Apr', multiplier: 1.0 },
                      { month: 'May', multiplier: 1.0 },
                      { month: 'Jun', multiplier: 1.0 },
                      { month: 'Jul', multiplier: 1.0 },
                      { month: 'Aug', multiplier: 1.0 },
                      { month: 'Sep', multiplier: 1.0 },
                      { month: 'Oct', multiplier: 1.0 },
                      { month: 'Nov', multiplier: 1.0 },
                      { month: 'Dec', multiplier: 1.34 },
                    ]}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorMultiplier" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#d4af37" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#d4af37" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1b3469" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={11} domain={[0.9, 1.45]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#070e22',
                        borderColor: '#d4af37',
                        borderRadius: '8px',
                        fontSize: '11px',
                        color: '#fff',
                      }}
                      formatter={(val) => [`${val ?? ''}x vs Low Season`, 'Market Rate Index']}
                    />
                    <Area
                      type="monotone"
                      dataKey="multiplier"
                      stroke="#d4af37"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorMultiplier)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Official Season Windows Breakdown */}
            <div className="space-y-2.5">
              {[
                {
                  name: 'High Season Window 1 · Winter Umrah Peak (Dec 15 – Jan 15)',
                  period: 'December 15 – January 15',
                  range: '+28% to +35% Automatic',
                  desc: 'High Season rates apply automatically on all check-in nights between Dec 15 and Jan 15.',
                  color: 'border-blue-500/50 bg-blue-950/20 text-blue-300',
                  presetIn: '2026-12-18',
                  presetOut: '2026-12-23',
                },
                {
                  name: 'High Season Window 2 · 5 Days Before to 5 Days After Ramadan (Feb 02 – Mar 16)',
                  period: 'February 02 – March 16',
                  range: '+28% to +35% Automatic',
                  desc: 'Automatic High Season window covering 5 days prior to Ramadan through 5 days after Eid Al-Fitr.',
                  color: 'border-amber-500/50 bg-amber-950/20 text-amber-200',
                  presetIn: '2027-02-05',
                  presetOut: '2027-02-10',
                },
                {
                  name: 'Low Season + Saudi Weekend Rule (Thu–Fri Nights)',
                  period: 'Jan 16 – Feb 01 & Mar 17 – Dec 14',
                  range: 'Base 1.0x (Wkday) · +12–20% Thu–Fri',
                  desc: 'Standard off-peak rates on Sat–Wed Weekday nights; Thursday & Friday Saudi Weekend nights reflect weekend tariffs.',
                  color: 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300',
                  presetIn: '2026-11-10',
                  presetOut: '2026-11-15',
                },
              ].map((s) => (
                <div key={s.name} className={`p-3.5 rounded-xl border ${s.color} space-y-1.5`}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="font-bold text-sm text-white">{s.name}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-black/40">
                        {s.range}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCheckInDate(s.presetIn);
                          setCheckOutDate(s.presetOut);
                          setSelectedSeasonOverrides({});
                          setShowSeasonModal(false);
                        }}
                        className="px-2.5 py-0.5 rounded bg-[#d4af37] text-[#070e22] text-[10px] font-extrabold cursor-pointer"
                      >
                        Apply Dates
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] font-semibold text-[#f3e5ab]">Period: {s.period}</p>
                  <p className="text-xs text-slate-300">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#1b3469] flex justify-end">
              <button
                type="button"
                onClick={() => setShowSeasonModal(false)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-bold text-xs shadow hover:brightness-110 transition-all cursor-pointer"
              >
                Close Calendar Overlay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
