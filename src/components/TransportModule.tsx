import React, { useState } from 'react';
import {
  Car,
  Train,
  Bus,
  MapPin,
  Calendar,
  Clock,
  Users,
  Luggage,
  ShieldCheck,
  Send,
  MessageCircle,
  X,
  CheckCircle2,
  Sparkles,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { MasterBooking, TransportClass, UserMode, TransportPackageData, UserAccount, AppLanguage } from '../types/booking';
import {
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  createWhatsAppUrl,
  formatSar,
} from '../utils/whatsapp';
import { getCleanImageUrl, handleImageFallback } from '../utils/imageUtils';
import { TRANSPORT_ROUTES } from '../data/travelData';

interface TransportModuleProps {
  userMode: UserMode;
  onAddBooking: (booking: MasterBooking) => void;
  onOpenMasterLog: () => void;
  transportPackages?: TransportPackageData[];
  currentUser?: UserAccount | null;
  language?: AppLanguage;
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

const TRANSPORT_CLASSES: {
  id: TransportClass;
  title: string;
  vehicleExamples: string;
  capacity: string;
  luggage: string;
  baseFareSar: number;
  agentFareSar: number;
  features: string[];
  image: string;
}[] = [
  {
    id: 'Private Taxi',
    title: 'Private Chauffeur Sedan / Taxi',
    vehicleExamples: 'Toyota Camry, Hyundai Sonata, Toyota Innova',
    capacity: 'Up to 3-4 Passengers',
    luggage: '2-3 Medium Suitcases',
    baseFareSar: 250,
    agentFareSar: 240,
    features: ['Direct door-to-door transfer', 'AC comfort & bottled water', 'Chauffeur with local knowledge'],
    image: '/images/transport_sedan_chauffeur_1792440914624.jpg',
  },
  {
    id: 'Family Van (Staria / HiAce)',
    title: 'VIP Family Van (Staria / HiAce)',
    vehicleExamples: 'Hyundai Staria VIP 7-9 Seat & Toyota HiAce 11-Seat',
    capacity: 'Up to 7-11 Passengers',
    luggage: '7-9 Large Bags',
    baseFareSar: 320,
    agentFareSar: 310,
    features: ['Reclining captain chairs', 'Spacious cabin for families with luggage', 'Dual-zone high performance AC'],
    image: '/images/transport_staria_van_1793542337830.jpg',
  },
  {
    id: 'Private Luxury Car',
    title: 'Private VIP Luxury SUV / Chauffeur',
    vehicleExamples: 'GMC Yukon XL, Mercedes S-Class, Lexus ES',
    capacity: 'Up to 6-7 Passengers',
    luggage: '6 Large Suitcases',
    baseFareSar: 450,
    agentFareSar: 440,
    features: ['VIP Airport Greeting with placard', 'Executive leather reclining seats', 'Fast-lane airport pickup permit'],
    image: '/images/vip_airport_fleet_exterior_1795890782543.jpg',
  },
  {
    id: 'Shared Bus/Coaches',
    title: 'Shared Bus & VIP Coach Fleet',
    vehicleExamples: 'VIP 30-Seater, Luxury 49-Seater Mercedes Coach & Coaster',
    capacity: 'Up to 30 to 49 Passengers',
    luggage: 'Underbelly luggage storage (50+ bags)',
    baseFareSar: 1800,
    agentFareSar: 1790,
    features: ['Group delegation coordination', 'Microphone PA system for tour leaders', 'Experienced mountain & highway drivers'],
    image: '/images/transport_luxury_bus_1792440914113.jpg',
  },
  {
    id: 'Haramain Train Booking',
    title: 'Haramain High-Speed Rail Service (300 km/h)',
    vehicleExamples: '300 km/h Electric Bullet Train (Makkah - Madinah - JED)',
    capacity: 'Individual or Group Reserved Seats',
    luggage: '1 Large + 1 Hand carry per ticket',
    baseFareSar: 250, // User requested flat 250 SAR for customer
    agentFareSar: 245, // User requested flat 245 SAR for travel agent
    features: ['Makkah to Madinah in just 2 hours 15 mins', 'Business or Economy Class seating', 'Cafe dining coach on board'],
    image: '/images/transport_haramain_train_1792440912529.jpg',
  },
];

const DISTINCT_FLEET_SHOWCASE: {
  key: string;
  transportClass: TransportClass;
  label: string;
  capacityShort: string;
  image: string;
  category: 'transport' | 'staria' | 'hiace' | 'coaster' | 'bus' | 'train' | 'sedan' | 'taxi';
  onSelectSub?: (
    setVan: (v: 'staria' | 'hiace') => void,
    setBus: (b: 'mercedes' | 'coaster') => void,
    setLux: (l: 'airport_yukon' | 'executive_suv') => void,
    setTaxi: (t: 'city_camry' | 'airport_sedan') => void
  ) => void;
}[] = [
  {
    key: 'yukon-airport',
    transportClass: 'Private Luxury Car',
    label: 'GMC Yukon XL VIP',
    capacityShort: '7 Pax',
    image: '/images/vip_airport_fleet_exterior_1795890782543.jpg',
    category: 'transport',
    onSelectSub: (_v, _b, setLux) => setLux('airport_yukon'),
  },
  {
    key: 'yukon-exec',
    transportClass: 'Private Luxury Car',
    label: 'Executive SUV / S-Class',
    capacityShort: '6 Pax',
    image: '/images/transport_gmc_yukon_1792440912509.jpg',
    category: 'transport',
    onSelectSub: (_v, _b, setLux) => setLux('executive_suv'),
  },
  {
    key: 'staria',
    transportClass: 'Family Van (Staria / HiAce)',
    label: 'Hyundai Staria VIP',
    capacityShort: '9 Pax',
    image: '/images/transport_staria_van_1793542337830.jpg',
    category: 'staria',
    onSelectSub: (setVan) => setVan('staria'),
  },
  {
    key: 'hiace',
    transportClass: 'Family Van (Staria / HiAce)',
    label: 'Toyota HiAce 11-Seat',
    capacityShort: '11 Pax',
    image: '/images/transport_hiace_fleet_1793619933516.jpg',
    category: 'hiace',
    onSelectSub: (setVan) => setVan('hiace'),
  },
  {
    key: 'coaster',
    transportClass: 'Shared Bus/Coaches',
    label: 'Toyota Coaster VIP',
    capacityShort: '22 Pax',
    image: '/images/transport_coaster_vip_1793619996639.jpg',
    category: 'coaster',
    onSelectSub: (_v, setBus) => setBus('coaster'),
  },
  {
    key: 'mercedes-coach',
    transportClass: 'Shared Bus/Coaches',
    label: 'Mercedes 49-Seat Bus',
    capacityShort: '49 Pax',
    image: '/images/transport_luxury_bus_1792440914113.jpg',
    category: 'bus',
    onSelectSub: (_v, setBus) => setBus('mercedes'),
  },
  {
    key: 'camry-sedan',
    transportClass: 'Private Taxi',
    label: 'Camry / Sonata Taxi',
    capacityShort: '4 Pax',
    image: '/images/transport_sedan_chauffeur_1792440914624.jpg',
    category: 'sedan',
    onSelectSub: (_v, _b, _l, setTaxi) => setTaxi('city_camry'),
  },
  {
    key: 'airport-sedan',
    transportClass: 'Private Taxi',
    label: 'Airport Express Sedan',
    capacityShort: '3 Pax',
    image: '/images/airport_sedan_transfer_1792437764284.jpg',
    category: 'taxi',
    onSelectSub: (_v, _b, _l, setTaxi) => setTaxi('airport_sedan'),
  },
  {
    key: 'haramain-train',
    transportClass: 'Haramain Train Booking',
    label: 'Haramain Bullet Rail',
    capacityShort: '300 km/h',
    image: '/images/transport_haramain_train_1792440912529.jpg',
    category: 'train',
  },
];

const PRESET_ROUTES = [
  {
    label: 'Jeddah Airport (JED) → Makkah Hotel',
    pickup: 'King Abdulaziz International Airport (JED) Terminal 1',
    dropoff: 'Makkah Clock Tower / Haram Area Hotel',
    duration: '1 hr 15 mins (approx 95 km)',
  },
  {
    label: 'Makkah Hotel → Madinah Hotel',
    pickup: 'Makkah Central / Haram Hotel',
    dropoff: 'Madinah Prophet’s Mosque Northern Plaza Hotel',
    duration: '4 hrs 30 mins (Highway) or 2 hrs 15 mins (Train)',
  },
  {
    label: 'Madinah Hotel → Madinah Airport (MED)',
    pickup: 'Madinah Central Area Hotel',
    dropoff: 'Prince Mohammad Bin Abdulaziz Airport (MED)',
    duration: '25 mins (approx 20 km)',
  },
  {
    label: 'Jeddah Airport (JED) → Madinah Direct',
    pickup: 'King Abdulaziz International Airport (JED)',
    dropoff: 'Madinah Central Hotel',
    duration: '4 hrs (approx 410 km)',
  },
];

export const TransportModule: React.FC<TransportModuleProps> = ({
  userMode,
  onAddBooking,
  onOpenMasterLog,
  transportPackages,
  currentUser,
  language = 'en',
  onRequestPayment,
}) => {
  const isAr = language === 'ar';
  // Form State
  const [transportClass, setTransportClass] = useState<TransportClass>('Private Luxury Car');
  const [selectedRouteId, setSelectedRouteId] = useState<string>('madinah-to-makkah');

  // Subvariant model selection for each fleet category
  const [vanModel, setVanModel] = useState<'staria' | 'hiace'>('staria');
  const [busModel, setBusModel] = useState<'mercedes' | 'coaster'>('mercedes');
  const [luxModel, setLuxModel] = useState<'airport_yukon' | 'executive_suv'>('airport_yukon');
  const [taxiModel, setTaxiModel] = useState<'city_camry' | 'airport_sedan'>('city_camry');
  const [selectedVehicleKey, setSelectedVehicleKey] = useState<string>('yukon-airport');
  const [galleryIdx, setGalleryIdx] = useState<number>(0);

  const activeRoute =
    TRANSPORT_ROUTES.find((r) => r.id === selectedRouteId) || TRANSPORT_ROUTES[0];

  const [pickupLocation, setPickupLocation] = useState(activeRoute.pickup);
  const [dropoffDestination, setDropoffDestination] = useState(activeRoute.dropoff);
  const [travelDate, setTravelDate] = useState('2026-11-12');
  const [travelTime, setTravelTime] = useState('14:30');
  const [passengerCount, setPassengerCount] = useState<number>(4);
  const [luggageCount, setLuggageCount] = useState<number>(4);
  const [flightNumber, setFlightNumber] = useState('SV-742');
  const [clientName, setClientName] = useState(currentUser?.fullName || '');
  const [clientPhone, setClientPhone] = useState(currentUser?.whatsappNumber || '');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [validationError, setValidationError] = useState('');

  const [submittedBooking, setSubmittedBooking] = useState<MasterBooking | null>(null);

  const matchedDynamicFleet = transportPackages?.find((c) => c.id === transportClass);
  const defaultClassMeta =
    TRANSPORT_CLASSES.find((c) => c.id === transportClass) || TRANSPORT_CLASSES[0];
  const baseClassInfo = matchedDynamicFleet || defaultClassMeta;

  const isSelectedPhotoRemoved = Boolean(matchedDynamicFleet?.imageRemoved && !matchedDynamicFleet?.image);

  const subvariantDefaultImage =
    transportClass === 'Private Luxury Car'
      ? luxModel === 'airport_yukon'
        ? '/images/vip_airport_fleet_exterior_1795890782543.jpg'
        : '/images/transport_gmc_yukon_1792440912509.jpg'
      : transportClass === 'Private Taxi'
      ? taxiModel === 'airport_sedan'
        ? '/images/airport_sedan_transfer_1792437764284.jpg'
        : '/images/transport_sedan_chauffeur_1792440914624.jpg'
      : transportClass === 'Family Van (Staria / HiAce)'
      ? vanModel === 'hiace'
        ? '/images/transport_hiace_fleet_1793619933516.jpg'
        : '/images/transport_staria_van_1793542337830.jpg'
      : transportClass === 'Shared Bus/Coaches'
      ? busModel === 'coaster'
        ? '/images/transport_coaster_vip_1793619996639.jpg'
        : '/images/transport_luxury_bus_1792440914113.jpg'
      : baseClassInfo.image;

  const primaryVehicleImage = isSelectedPhotoRemoved
    ? ''
    : matchedDynamicFleet?.imageCustom && matchedDynamicFleet.image
    ? matchedDynamicFleet.image
    : matchedDynamicFleet?.image &&
      matchedDynamicFleet.image !== defaultClassMeta.image
    ? matchedDynamicFleet.image
    : subvariantDefaultImage;

  const selectedGalleryImages = isSelectedPhotoRemoved
    ? []
    : Array.from(
        new Set(
          [primaryVehicleImage, ...(matchedDynamicFleet?.additionalImages || [])].filter(Boolean)
        )
      );
  const safeGalleryIdx =
    selectedGalleryImages.length > 0 ? galleryIdx % selectedGalleryImages.length : 0;
  const activePreviewImage = selectedGalleryImages[safeGalleryIdx] || '';

  // Dynamic image and specs based on selected subvariant
  const selectedClassInfo = {
    ...baseClassInfo,
    image: activePreviewImage,
    title:
      transportClass === 'Private Luxury Car'
        ? luxModel === 'airport_yukon'
          ? 'VIP GMC Yukon XL — Airport Terminal Chauffeur'
          : 'Executive GMC / Mercedes S-Class VIP'
        : transportClass === 'Private Taxi'
        ? taxiModel === 'airport_sedan'
          ? 'Airport Express Chauffeur Sedan'
          : 'Private Toyota Camry / Hyundai Sonata Sedan'
        : transportClass === 'Family Van (Staria / HiAce)'
        ? vanModel === 'hiace'
          ? 'VIP Toyota HiAce High-Roof 11-Seater Van'
          : 'VIP Hyundai Staria 7-9 Seater Luxury MPV'
        : transportClass === 'Shared Bus/Coaches'
        ? busModel === 'coaster'
          ? 'VIP Toyota Coaster 22-Seater Minibus'
          : 'Mercedes-Benz VIP 49-Seater Luxury Coach'
        : baseClassInfo.title,
    capacity:
      transportClass === 'Family Van (Staria / HiAce)'
        ? vanModel === 'hiace'
          ? 'Up to 11 Passengers'
          : 'Up to 7 - 9 Passengers'
        : transportClass === 'Shared Bus/Coaches'
        ? busModel === 'coaster'
          ? 'Up to 22 Passengers'
          : 'Up to 49 Passengers'
        : baseClassInfo.capacity,
  };

  // Sync route fares dynamically with any Admin Panel updates to transportPackages
  const getAdjustedFares = (
    tClass: TransportClass,
    baseFares: { customer: number; agent: number }
  ) => {
    const adminPkg = transportPackages?.find((c) => c.id === tClass);
    const defaultPkg = TRANSPORT_CLASSES.find((c) => c.id === tClass);
    if (!adminPkg || !defaultPkg) return baseFares;

    const customerEdited = adminPkg.baseFareSar !== defaultPkg.baseFareSar;
    const agentEdited = adminPkg.agentFareSar !== defaultPkg.agentFareSar;

    if (!customerEdited && !agentEdited) return baseFares;

    if (tClass === 'Haramain Train Booking') {
      return {
        customer: adminPkg.baseFareSar,
        agent: adminPkg.agentFareSar,
      };
    }

    const spread = Math.max(0, adminPkg.baseFareSar - adminPkg.agentFareSar);
    const scale = defaultPkg.baseFareSar > 0 ? adminPkg.baseFareSar / defaultPkg.baseFareSar : 1;
    const customer = customerEdited ? Math.max(1, Math.round(baseFares.customer * scale)) : baseFares.customer;
    const agent = Math.max(1, customer - spread);
    return { customer, agent };
  };

  const baseRouteFares = activeRoute.fares[transportClass] || { customer: 480, agent: 470 };
  const routeFares = getAdjustedFares(transportClass, baseRouteFares);
  const customerFare = routeFares.customer;
  const unitPrice = customerFare;

  // Route switch handler
  const handleSelectRoute = (routeId: string) => {
    setSelectedRouteId(routeId);
    const found = TRANSPORT_ROUTES.find((r) => r.id === routeId);
    if (found) {
      setPickupLocation(found.pickup);
      setDropoffDestination(found.dropoff);
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const resolvedName = (currentUser?.fullName || clientName || '').trim();
    const resolvedPhone = (currentUser?.whatsappNumber || clientPhone || '').trim();
    const cleanPhoneDigits = resolvedPhone.replace(/\D/g, '');

    if (pickupLocation.trim().length < 2 || dropoffDestination.trim().length < 2) {
      setValidationError(isAr ? 'يرجى تحديد موقع الانطلاق والوجهة المطلوبة.' : 'Please enter both pickup location and drop-off destination.');
      return;
    }
    if (!travelDate.trim()) {
      setValidationError(isAr ? 'يرجى تحديد تاريخ الرحلة.' : 'Please specify your scheduled travel date.');
      return;
    }
    if (!passengerCount || passengerCount < 1) {
      setValidationError(isAr ? 'يجب تحديد راكب واحد على الأقل.' : 'Passenger count must be at least 1.');
      return;
    }
    if (resolvedName.length < 2) {
      setValidationError(isAr ? 'يرجى إدخال اسم المسافر الرئيسي (حرفين على الأقل).' : 'Please enter lead guest name (at least 2 characters).');
      return;
    }
    if (cleanPhoneDigits.length < 7) {
      setValidationError(isAr ? 'يرجى إدخال رقم واتساب صحيح (7 أرقام على الأقل).' : 'Please enter a valid WhatsApp contact number (at least 7 digits).');
      return;
    }

    setValidationError('');

    const newBookingId = `NS-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newBooking: MasterBooking = {
      id: newBookingId,
      createdAt: formattedDate,
      category: 'transport',
      portalType: userMode,
      clientName: resolvedName,
      contactPhone: resolvedPhone,
      whatsappNumber: resolvedPhone,
      clientEmail: currentUser?.email,
      agentAgencyName: userMode === 'agent' ? (currentUser?.agencyName || 'B2B Partner Agent') : undefined,
      status: 'Pending',
      summary: `${transportClass} (${activeRoute.label}) · ${activeRoute.distanceKm} km · ${passengerCount} Pax`,
      estimatedPriceSar: unitPrice,
      transportDetails: {
        transportClass,
        pickupLocation,
        dropoffDestination,
        travelDate,
        travelTime,
        passengersCount: passengerCount,
        luggageCount,
        flightNumber: flightNumber || undefined,
      },
      specialNotes: specialInstructions || 'Airport arrival greeting, meet at terminal arrivals gate.',
    };

    if (onRequestPayment) {
      onRequestPayment(newBooking, {
        title: `${transportClass} (${activeRoute.label})`,
        category: 'VIP Transport & Fleet',
        summary: `${transportClass} · ${activeRoute.label} (${activeRoute.distanceKm} km)`,
        totalAmountSar: unitPrice,
      });
      return;
    }

    onAddBooking(newBooking);
    setSubmittedBooking(newBooking);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-wider">
            <Car className="w-4 h-4" />
            <span>Kingdom Transit & High-Speed Logistics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1">
            Logistics & Transport Booking Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Reserve private VIP GMC Yukon SUVs, sedans, 49-seater AC coaches, and Haramain High-Speed
            bullet train e-tickets across Makkah, Madinah, and Jeddah.
          </p>
        </div>
      </div>

      {/* Main Transport Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form & Route Selector (7 cols) */}
        <div className="lg:col-span-7 bg-[#091533] rounded-2xl border border-[#1b3469] p-6 sm:p-8 space-y-6">
          <form onSubmit={handleBookingSubmit} className="space-y-6">
            {/* 1. Transport Class Dropdown Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                Transport Class (Required Dropdown Selection) *
              </label>
              <select
                value={transportClass}
                onChange={(e) => {
                  setTransportClass(e.target.value as TransportClass);
                  setGalleryIdx(0);
                }}
                className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl px-4 py-3 text-white text-sm font-semibold transition-all"
              >
                <option value="Private Luxury Car">Private Luxury Car (GMC Yukon XL / Mercedes / VIP SUV)</option>
                <option value="Family Van (Staria / HiAce)">Family Van (Hyundai Staria / Toyota HiAce VIP 7-11 Seats)</option>
                <option value="Private Taxi">Private Taxi (Toyota Camry / Hyundai Sonata / Innova)</option>
                <option value="Shared Bus/Coaches">Shared Bus/Coaches (VIP Coach / 49-Seater AC Bus & Coaster)</option>
                <option value="Haramain Train Booking">Haramain Train Booking (High-Speed Bullet Rail 300 km/h)</option>
              </select>
            </div>

            {/* Visual Vehicle Selector Strip (9 Distinct Fleet Vehicles) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              {DISTINCT_FLEET_SHOWCASE.map((vehicle) => {
                const isSelected = selectedVehicleKey === vehicle.key && transportClass === vehicle.transportClass;
                const matchedClassPkg = transportPackages?.find((p) => p.id === vehicle.transportClass);
                const isCardPhotoRemoved = Boolean(matchedClassPkg?.imageRemoved && !matchedClassPkg?.image);
                const cardImgSrc = matchedClassPkg?.imageCustom && matchedClassPkg.image
                  ? matchedClassPkg.image
                  : vehicle.image;
                const cardFare = getAdjustedFares(
                  vehicle.transportClass,
                  activeRoute.fares[vehicle.transportClass] || { customer: 450, agent: 440 }
                );

                return (
                  <button
                    key={vehicle.key}
                    type="button"
                    onClick={() => {
                      setTransportClass(vehicle.transportClass);
                      setSelectedVehicleKey(vehicle.key);
                      setGalleryIdx(0);
                      if (vehicle.onSelectSub) {
                        vehicle.onSelectSub(setVanModel, setBusModel, setLuxModel, setTaxiModel);
                      }
                    }}
                    className={`text-left rounded-xl overflow-hidden border transition-all cursor-pointer group ${
                      isSelected
                        ? 'border-[#d4af37] ring-2 ring-[#d4af37]/60 bg-[#0d1e44] shadow-md'
                        : 'border-[#1b3469] bg-[#08122c] hover:border-slate-500'
                    }`}
                  >
                    <div className="relative h-24 w-full overflow-hidden bg-slate-900">
                      {!isCardPhotoRemoved && cardImgSrc ? (
                        <img
                          src={getCleanImageUrl(cardImgSrc, vehicle.category)}
                          alt={vehicle.label}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, vehicle.category)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#060e22] flex flex-col items-center justify-center text-slate-500 gap-0.5">
                          <ImageIcon className="w-4 h-4 text-[#d4af37]/60" />
                          <span className="text-[9px]">Photo Removed</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                      <span className="absolute bottom-1.5 left-2 right-2 text-[11px] font-bold text-white leading-tight truncate">
                        {vehicle.label}
                      </span>
                    </div>
                    <div className="p-2 space-y-0.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#d4af37] font-bold font-mono tabular-nums">{formatSar(cardFare.customer)}</span>
                        <span className="font-mono text-slate-400 text-[10px]">{vehicle.capacityShort}</span>
                      </div>
                      <span className="text-[9px] text-emerald-400/90 block truncate">
                        Direct Customer Rate
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Comprehensive Route Selector (Madinah to Makkah vs Madinah to Jeddah Rates) */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                    Select Transfer Route (Madinah ↔ Makkah & Madinah ↔ Jeddah) *
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Real distances and differentiated route fares (Google & Official Saudi Routes)
                  </p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-[#091f3d] px-2.5 py-1 rounded-md border border-emerald-500/40">
                  Direct Customer Rates
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TRANSPORT_ROUTES.map((route) => {
                  const isSelected = selectedRouteId === route.id;
                  const routePrice = getAdjustedFares(
                    transportClass,
                    route.fares[transportClass] || { customer: 480, agent: 470 }
                  );
                  const currentPrice = routePrice.customer;

                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => handleSelectRoute(route.id)}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        isSelected
                          ? 'bg-[#10234a] border-[#d4af37] ring-1 ring-[#d4af37] shadow-lg shadow-[#d4af37]/15'
                          : 'bg-[#08122c] border-[#182e5c] hover:border-slate-400 text-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-white leading-snug">{route.label}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{route.arabicLabel}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-mono font-extrabold text-[#d4af37] block">
                            {formatSar(currentPrice)}
                          </span>
                          <span className="text-[9px] text-emerald-400/90 block font-mono">
                            Direct Rate
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-[#162a56]">
                        <span className="font-medium text-slate-300">{route.distanceKm} km · {route.durationLabel.split('(')[0]}</span>
                        <span className="text-emerald-400 font-semibold">{route.fromCity} → {route.toCity}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Route Selector String Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Pickup Location (String Field) *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. King Abdulaziz Intl Airport Jeddah (JED) Terminal 1 or Hotel Name"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Drop-off Destination (String Field) *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-rose-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Swissôtel Al Maqam Makkah or Dar Al Taqwa Madinah"
                    value={dropoffDestination}
                    onChange={(e) => setDropoffDestination(e.target.value)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white"
                  />
                </div>
              </div>
            </div>

            {/* Date, Time & Passenger Capacity Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Travel Date *
                </label>
                <input
                  type="date"
                  required
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3 py-2 text-xs sm:text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Travel Time (24h or AM/PM) *
                </label>
                <input
                  type="time"
                  required
                  value={travelTime}
                  onChange={(e) => setTravelTime(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3 py-2 text-xs sm:text-sm text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Passengers Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={passengerCount}
                  onChange={(e) => setPassengerCount(parseInt(e.target.value) || 1)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Luggage Suitcases Count
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={luggageCount}
                  onChange={(e) => setLuggageCount(parseInt(e.target.value) || 0)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            {/* Flight Details & Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Flight Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. SV-734 / PK-760"
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white uppercase font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Lead Guest / Client Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sheikh Abdul Rahman"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  WhatsApp Contact *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +966597076775"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Special Logistics Requests (Optional)
              </label>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Mention baby car seat, wheelchair handling, or terminal arrival placard name."
                className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>

            {validationError && (
              <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200">
                {validationError}
              </div>
            )}

            {/* Form Submit */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 hover:brightness-110 text-white font-bold text-sm shadow-xl shadow-blue-900/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Save Transport Booking to Master Log</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Vehicle Class Specifications (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#091533] border border-[#1b3469] p-6 space-y-5">
            <div className="pb-4 border-b border-[#1b3469]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                  Selected Fleet Option
                </span>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded-md">
                  ✓ Verified Fleet Photo
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mt-1">{selectedClassInfo.title}</h3>
              <p className="text-xs text-slate-300 mt-0.5">{selectedClassInfo.vehicleExamples}</p>

              {/* Subvariant Model Toggle for Family Van */}
              {transportClass === 'Family Van (Staria / HiAce)' && (
                <div className="mt-3 pt-3 border-t border-[#1b3469]/80 flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-semibold">Choose Van Model:</span>
                  <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162] text-xs">
                    <button
                      type="button"
                      onClick={() => setVanModel('staria')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        vanModel === 'staria'
                          ? 'bg-[#d4af37] text-[#070e22] shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Hyundai Staria VIP (7-9 Seat)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVanModel('hiace')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        vanModel === 'hiace'
                          ? 'bg-[#d4af37] text-[#070e22] shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Toyota HiAce VIP (11-Seat)
                    </button>
                  </div>
                </div>
              )}

              {/* Subvariant Model Toggle for Bus / Coaches */}
              {transportClass === 'Shared Bus/Coaches' && (
                <div className="mt-3 pt-3 border-t border-[#1b3469]/80 flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-semibold">Choose Bus Fleet:</span>
                  <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162] text-xs">
                    <button
                      type="button"
                      onClick={() => setBusModel('mercedes')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        busModel === 'mercedes'
                          ? 'bg-[#d4af37] text-[#070e22] shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Mercedes 49-Seat VIP Coach
                    </button>
                    <button
                      type="button"
                      onClick={() => setBusModel('coaster')}
                      className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        busModel === 'coaster'
                          ? 'bg-[#d4af37] text-[#070e22] shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Toyota Coaster 22-Seat
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* High-Fidelity Real Vehicle Photo Display */}
            <div className="relative rounded-xl overflow-hidden border border-[#223e78] h-52 sm:h-60 bg-slate-900 group">
              {!isSelectedPhotoRemoved && selectedClassInfo.image ? (
                <img
                  src={getCleanImageUrl(selectedClassInfo.image, transportClass === 'Family Van (Staria / HiAce)' ? (vanModel === 'hiace' ? 'hiace' : 'staria') : transportClass === 'Shared Bus/Coaches' ? (busModel === 'coaster' ? 'coaster' : 'bus') : transportClass === 'Haramain Train Booking' ? 'train' : transportClass === 'Private Luxury Car' ? 'transport' : 'sedan')}
                  alt={selectedClassInfo.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => handleImageFallback(e, transportClass === 'Family Van (Staria / HiAce)' ? (vanModel === 'hiace' ? 'hiace' : 'staria') : transportClass === 'Shared Bus/Coaches' ? (busModel === 'coaster' ? 'coaster' : 'bus') : transportClass === 'Haramain Train Booking' ? 'train' : transportClass === 'Private Luxury Car' ? 'transport' : 'sedan')}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1.5">
                  <ImageIcon className="w-8 h-8 text-[#d4af37]/60" />
                  <span className="text-xs font-semibold">Vehicle Photo Removed by Admin</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#060c1d] via-black/20 to-transparent pointer-events-none" />
              {selectedGalleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryIdx((prev) => (prev - 1 + selectedGalleryImages.length) % selectedGalleryImages.length)
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                    aria-label="Previous vehicle image"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryIdx((prev) => (prev + 1) % selectedGalleryImages.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                    aria-label="Next vehicle image"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="absolute top-2.5 right-2.5 text-[10px] font-mono font-bold text-white bg-black/70 px-2 py-0.5 rounded border border-white/20">
                    {safeGalleryIdx + 1}/{selectedGalleryImages.length}
                  </span>
                </>
              )}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <span className="text-xs font-bold text-white bg-[#070e22]/90 backdrop-blur-sm px-2.5 py-1 rounded border border-[#d4af37]/50 text-[#f3e5ab]">
                  {selectedClassInfo.title.split(' ')[0]} {selectedClassInfo.title.split(' ')[1] || ''}
                </span>
                <span className="text-[11px] font-mono text-emerald-300 bg-[#070e22]/90 backdrop-blur-sm px-2 py-0.5 rounded border border-emerald-500/40">
                  Ready for Dispatch
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-1">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span>Max Capacity</span>
                </div>
                <p className="font-bold text-white">{selectedClassInfo.capacity}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-1">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Luggage className="w-3.5 h-3.5 text-amber-400" />
                  <span>Luggage Space</span>
                </div>
                <p className="font-bold text-white">{selectedClassInfo.luggage}</p>
              </div>
            </div>

            {/* Route & Estimated Fare Display */}
            <div className="p-4 rounded-xl bg-[#0d1d40] border border-[#223f7c] space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold text-white">Active Route:</span>
                <span className="text-emerald-400 font-mono font-bold">{activeRoute.distanceKm} km ({activeRoute.durationLabel.split('(')[0]})</span>
              </div>
              <p className="text-xs text-[#f3e5ab] font-bold">
                {activeRoute.label}
              </p>

              <div className="p-3 rounded-lg bg-[#08122c] border border-[#1b3469] space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-slate-200">
                  <span className="font-semibold">Direct Customer Rate:</span>
                  <span className="font-mono font-bold text-[#d4af37]">{formatSar(customerFare)}</span>
                </div>
                <div className="pt-1 border-t border-[#182e5c] flex justify-between items-center text-[10px] text-emerald-400 font-bold">
                  <span>Inclusions:</span>
                  <span>Fuel, Highway Tolls & Airport Parking Included</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs">
                <div>
                  <span className="text-slate-300 font-bold block">Direct Customer Fare:</span>
                  <span className="text-[10px] text-slate-400">
                    All-inclusive fixed SAR rate
                  </span>
                </div>
                <span className="text-2xl font-extrabold text-[#d4af37] font-mono tabular-nums">
                  {formatSar(customerFare)}
                </span>
              </div>
            </div>

            {/* Fleet Inclusions */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Standard Inclusions:
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {selectedClassInfo.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct WhatsApp Action */}
            <div className="pt-2">
              <a
                href={createWhatsAppUrl(
                  `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar)* 🌟\n` +
                  `I am inquiring about *${transportClass}* transport booking:\n` +
                  `• Pickup: ${pickupLocation || 'Airport / Hotel'}\n` +
                  `• Destination: ${dropoffDestination || 'Holy Sanctuaries Hotel'}\n` +
                  `• Date & Time: ${travelDate} at ${travelTime}\n` +
                  `• Passengers: ${passengerCount} Pax\n` +
                  `• Est. Fare: SAR ${unitPrice.toLocaleString()}\n\n` +
                  `Please confirm chauffeur assignment and best rate. Barakallahu Feekum!`,
                  CONTACT_WHATSAPP_DIGITS
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 border border-emerald-400/30 shadow-md"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Send Direct to WhatsApp Hotline ({CONTACT_WHATSAPP})</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {submittedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setSubmittedBooking(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white font-display">
                Transport Request Successfully Logged!
              </h3>
              <p className="text-xs text-slate-300">
                Your transfer has been saved to the Bookings Master Log with Ref #{submittedBooking.id}.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1e3a73] space-y-2 text-xs text-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Class:</span>
                <span className="font-semibold text-white">{submittedBooking.transportDetails?.transportClass}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Route:</span>
                <span className="text-right truncate max-w-[240px]">
                  {submittedBooking.transportDetails?.pickupLocation} → {submittedBooking.transportDetails?.dropoffDestination}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Schedule:</span>
                <span className="font-mono">
                  {submittedBooking.transportDetails?.travelDate} at {submittedBooking.transportDetails?.travelTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fare:</span>
                <span className="font-mono font-bold text-[#f3e5ab]">
                  SAR {submittedBooking.estimatedPriceSar.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={createWhatsAppUrl(
                  `*NAJMAT SAFAR Services Company - Transport Booking Ref #${submittedBooking.id}*\n` +
                  `Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager),\n\n` +
                  `I have placed a transport request on the portal:\n` +
                  `• *Class:* ${submittedBooking.transportDetails?.transportClass}\n` +
                  `• *Lead Guest:* ${submittedBooking.clientName}\n` +
                  `• *Pickup:* ${submittedBooking.transportDetails?.pickupLocation}\n` +
                  `• *Destination:* ${submittedBooking.transportDetails?.dropoffDestination}\n` +
                  `• *Date & Time:* ${submittedBooking.transportDetails?.travelDate} at ${submittedBooking.transportDetails?.travelTime}\n` +
                  `• *Passengers:* ${submittedBooking.transportDetails?.passengersCount} Pax\n` +
                  `• *Est. Fare:* SAR ${submittedBooking.estimatedPriceSar.toLocaleString()}\n\n` +
                  `Please confirm chauffeur assignment. Barakallahu Feekum!`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Notify M Sheraz Ahmad on WhatsApp ({CONTACT_WHATSAPP})</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setSubmittedBooking(null);
                  onOpenMasterLog();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#142956] hover:bg-[#1f3d7d] text-white font-semibold text-xs border border-[#274889] transition-colors"
              >
                View in Master Log Database
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
