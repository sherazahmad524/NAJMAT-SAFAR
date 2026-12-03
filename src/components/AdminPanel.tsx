import React, { useState, useRef } from 'react';
import {
  Hotel,
  Car,
  FileText,
  Compass,
  Package,
  TableProperties,
  Plus,
  Edit2,
  Trash2,
  Upload,
  Check,
  RefreshCw,
  Search,
  Building2,
  DollarSign,
  Layers,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  X,
  Share2,
  Lock,
  LogOut,
  Crown,
  Clock,
  ShieldCheck,
  CreditCard,
  Download,
  Filter,
  Sparkles,
  Users,
  Phone,
  Mail,
  FileSpreadsheet,
  TrendingUp,
  MapPin,
} from 'lucide-react';
import {
  HotelData,
  HotelCity,
  HotelClass,
  HotelAvailability,
  HotelSuiteOption,
  RoomVariantRates,
  TransportPackageData,
  VisaPackageData,
  TourPackage,
  TourVehicleVariants,
  UmrahPackageData,
  MasterBooking,
  BookingStatus,
  CompanyStaff,
  BranchHub,
  AppLanguage,
} from '../types/booking';
import {
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  formatSar,
  createWhatsAppUrl,
  RESERVATIONS_MANAGER_NAME,
  RESERVATIONS_MANAGER_PHONE,
  COMPANY_NAME,
  COMPANY_NAME_AR,
} from '../utils/whatsapp';
import { INITIAL_COMPANY_STAFF, INITIAL_BRANCH_HUBS } from '../data/travelData';
import {
  getCleanImageUrl,
  getHotelVisualPresentation,
  handleImageFallback,
} from '../utils/imageUtils';
import {
  computeMarketSeasonalRates,
  getDefaultWeekendUpliftPct,
  hotelHasSuites,
} from '../utils/seasonalPricing';
import { AdminImageManager } from './AdminImageManager';
import { AdminRevenueDashboard } from './AdminRevenueDashboard';

export type AdminSection =
  | 'revenue'
  | 'hotels'
  | 'transport'
  | 'visas'
  | 'tours'
  | 'packages'
  | 'staff'
  | 'masterlog';

interface AdminPanelProps {
  hotels: HotelData[];
  onUpdateHotels: (hotels: HotelData[]) => void;
  onResetHotels: () => void;
  transportPackages: TransportPackageData[];
  onUpdateTransportPackages: (items: TransportPackageData[]) => void;
  visaPackages: VisaPackageData[];
  onUpdateVisaPackages: (items: VisaPackageData[]) => void;
  toursPackages: TourPackage[];
  onUpdateToursPackages: (items: TourPackage[]) => void;
  umrahPackages: UmrahPackageData[];
  onUpdateUmrahPackages: (items: UmrahPackageData[]) => void;
  staffList: CompanyStaff[];
  onUpdateStaff: (staff: CompanyStaff[]) => void;
  branchHubs: BranchHub[];
  onUpdateBranchHubs: (hubs: BranchHub[]) => void;
  onResetBranchHubs?: () => void;
  bookings: MasterBooking[];
  onUpdateBookings: (bookings: MasterBooking[]) => void;
  onLockAdmin: () => void;
  language?: AppLanguage;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  hotels,
  onUpdateHotels,
  onResetHotels,
  transportPackages,
  onUpdateTransportPackages,
  visaPackages,
  onUpdateVisaPackages,
  toursPackages,
  onUpdateToursPackages,
  umrahPackages,
  onUpdateUmrahPackages,
  staffList,
  onUpdateStaff,
  branchHubs = INITIAL_BRANCH_HUBS,
  onUpdateBranchHubs,
  onResetBranchHubs,
  bookings,
  onUpdateBookings,
  onLockAdmin,
  language = 'en',
}) => {
  const [activeSection, setActiveSection] = useState<AdminSection>('revenue');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // ----------------------------------------------------
  // 1. HOTELS SECTION STATE
  // ----------------------------------------------------
  const [selectedCity, setSelectedCity] = useState<'All' | HotelCity>('All');
  const [searchHotel, setSearchHotel] = useState('');
  const [editingHotel, setEditingHotel] = useState<HotelData | null>(null);
  const [isNewHotelModal, setIsNewHotelModal] = useState(false);

  const [formName, setFormName] = useState('');
  const [formArabicName, setFormArabicName] = useState('');
  const [formCity, setFormCity] = useState<HotelCity>('Makkah');
  const [formClassTier, setFormClassTier] = useState<HotelClass>('5-Star');
  const [formDistanceLabel, setFormDistanceLabel] = useState('');
  const [formDistanceMeters, setFormDistanceMeters] = useState(100);
  const [formViewType, setFormViewType] = useState('Haram View');
  const [formAvailability, setFormAvailability] = useState<HotelAvailability>('Available');
  const [formBaseRate, setFormBaseRate] = useState(800);
  const [formHighSeasonRate, setFormHighSeasonRate] = useState(1040);
  const [formAgentRate, setFormAgentRate] = useState(790);
  const [formImage, setFormImage] = useState('');
  const [formImageUrlInput, setFormImageUrlInput] = useState('');
  const [formImageRemoved, setFormImageRemoved] = useState(false);
  const [formImageCustom, setFormImageCustom] = useState(false);
  const [formAdditionalImages, setFormAdditionalImages] = useState<string[]>([]);
  const [formHasSuites, setFormHasSuites] = useState<boolean>(true);
  const [formWeekendUpliftPct, setFormWeekendUpliftPct] = useState<number>(18);
  const [formSuiteOptions, setFormSuiteOptions] = useState<HotelSuiteOption[]>([]);
  const [quickRates, setQuickRates] = useState<
    Record<string, { low: number; high: number; agent: number }>
  >({});

  const [formVariants, setFormVariants] = useState<RoomVariantRates>({
    double: 800,
    triple: 960,
    quad: 1150,
    quint: 1350,
    hexa: 1550,
    sharing: 280,
    suite: 1600,
  });

  const [formAgentVariants, setFormAgentVariants] = useState<RoomVariantRates>({
    double: 790,
    triple: 950,
    quad: 1140,
    quint: 1340,
    hexa: 1540,
    sharing: 270,
    suite: 1590,
  });

  const buildDefaultSuiteOptions = (baseDoubleSar: number, suiteBaseSar: number): HotelSuiteOption[] => {
    const round5 = (n: number) => Math.max(50, Math.round(n / 5) * 5);
    const jRetail = round5(Math.max(baseDoubleSar * 1.55, suiteBaseSar * 0.85));
    const eRetail = round5(Math.max(jRetail + 50, suiteBaseSar));
    const rRetail = round5(eRetail * 1.45);
    return [
      { id: 'junior-suite', name: 'Junior Suite', capacityLabel: '2–3 Guests · King + Sitting Area', retailSar: jRetail, agentSar: Math.max(1, jRetail - 10) },
      { id: 'executive-suite', name: 'Executive Suite', capacityLabel: '3–4 Guests · Separate Lounge', retailSar: eRetail, agentSar: Math.max(1, eRetail - 10) },
      { id: 'royal-suite', name: 'Royal / Family Suite', capacityLabel: '4–6 Guests · Panoramic Living', retailSar: rRetail, agentSar: Math.max(1, rRetail - 10) },
    ];
  };

  const openEditHotel = (h: HotelData, idx = 0) => {
    const seasonal = computeMarketSeasonalRates(h);
    const visual = getHotelVisualPresentation(h, idx);
    const hasSuitesFlag = hotelHasSuites(h);
    setEditingHotel(h);
    setIsNewHotelModal(false);
    setFormName(h.name);
    setFormArabicName(h.arabicName);
    setFormCity(h.city);
    setFormClassTier(h.classTier);
    setFormDistanceLabel(h.distanceLabel);
    setFormDistanceMeters(h.distanceToHaramMeters);
    setFormViewType(h.viewType);
    setFormAvailability(h.availability || 'Available');
    setFormBaseRate(h.pricePerNightSar);
    setFormHighSeasonRate(seasonal.highSeasonSar);
    setFormAgentRate(h.agentRateSar);
    setFormImage(visual.isRemoved ? '' : visual.src);
    setFormImageUrlInput('');
    setFormImageRemoved(visual.isRemoved);
    setFormImageCustom(Boolean(h.imageCustom));
    setFormAdditionalImages(h.additionalImages ? [...h.additionalImages] : []);
    setFormHasSuites(hasSuitesFlag);
    setFormWeekendUpliftPct(getDefaultWeekendUpliftPct(h));

    const baseVars: RoomVariantRates = h.roomVariants
      ? { ...h.roomVariants }
      : {
          double: h.pricePerNightSar,
          triple: Math.round(h.pricePerNightSar * 1.2),
          quad: Math.round(h.pricePerNightSar * 1.4),
          quint: Math.round(h.pricePerNightSar * 1.6),
          hexa: Math.round(h.pricePerNightSar * 1.8),
          sharing: Math.round(h.pricePerNightSar * 0.35),
          suite: Math.round(h.pricePerNightSar * 2),
        };
    setFormVariants(baseVars);
    setFormSuiteOptions(
      h.suiteOptions && h.suiteOptions.length > 0
        ? h.suiteOptions.map((s) => ({ ...s }))
        : buildDefaultSuiteOptions(baseVars.double, baseVars.suite)
    );

    if (h.agentRoomVariants) {
      setFormAgentVariants({ ...h.agentRoomVariants });
    } else {
      setFormAgentVariants({
        double: Math.max(1, baseVars.double - 10),
        triple: Math.max(1, baseVars.triple - 10),
        quad: Math.max(1, baseVars.quad - 10),
        quint: Math.max(1, baseVars.quint - 10),
        hexa: Math.max(1, baseVars.hexa - 10),
        sharing: Math.max(1, baseVars.sharing - 10),
        suite: Math.max(1, baseVars.suite - 10),
      });
    }
  };

  const handleQuickHotelRateSave = (hotel: HotelData) => {
    const draft = quickRates[hotel.id];
    if (!draft) return;
    const low = Math.max(1, Number(draft.low) || hotel.pricePerNightSar);
    const high = Math.max(low, Number(draft.high) || computeMarketSeasonalRates(hotel).highSeasonSar);
    const agent = Math.max(1, Number(draft.agent) || Math.max(1, low - 10));

    const updated = hotels.map((h) => {
      if (h.id !== hotel.id) return h;
      const oldDouble = Math.max(1, h.roomVariants?.double ?? h.pricePerNightSar);
      const ratio = low / oldDouble;
      const scaleVar = (val: number) => Math.max(1, Math.round(val * ratio));
      const nextRoomVariants: RoomVariantRates = h.roomVariants
        ? {
            double: low,
            triple: scaleVar(h.roomVariants.triple),
            quad: scaleVar(h.roomVariants.quad),
            quint: scaleVar(h.roomVariants.quint),
            hexa: scaleVar(h.roomVariants.hexa),
            sharing: scaleVar(h.roomVariants.sharing),
            suite: scaleVar(h.roomVariants.suite),
          }
        : {
            double: low,
            triple: Math.round(low * 1.2),
            quad: Math.round(low * 1.4),
            quint: Math.round(low * 1.6),
            hexa: Math.round(low * 1.8),
            sharing: Math.round(low * 0.35),
            suite: Math.round(low * 2),
          };
      const spread = Math.max(0, low - agent) || 10;
      return {
        ...h,
        pricePerNightSar: low,
        agentRateSar: agent,
        seasonalRates: {
          lowSeasonSar: low,
          highSeasonSar: high,
        },
        roomVariants: nextRoomVariants,
        agentRoomVariants: {
          double: agent,
          triple: Math.max(1, nextRoomVariants.triple - spread),
          quad: Math.max(1, nextRoomVariants.quad - spread),
          quint: Math.max(1, nextRoomVariants.quint - spread),
          hexa: Math.max(1, nextRoomVariants.hexa - spread),
          sharing: Math.max(1, nextRoomVariants.sharing - spread),
          suite: Math.max(1, nextRoomVariants.suite - spread),
        },
      };
    });
    onUpdateHotels(updated);
    setQuickRates((prev) => {
      const next = { ...prev };
      delete next[hotel.id];
      return next;
    });
    showToast(`Updated rates for ${hotel.name} (Low: SAR ${low}, High: SAR ${high})`);
  };

  const handleQuickRemoveHotelImage = (hotel: HotelData) => {
    const updated = hotels.map((h) =>
      h.id === hotel.id
        ? { ...h, image: '', imageRemoved: true, imageCustom: true, additionalImages: [] }
        : h
    );
    onUpdateHotels(updated);
    showToast(`Removed images for ${hotel.name}`);
  };

  const handleSaveHotel = () => {
    if (!formName.trim()) {
      showToast('Please enter hotel name before saving.');
      return;
    }

    const baseRate = Math.max(1, Number(formBaseRate) || 500);
    const highRate = Math.max(baseRate, Number(formHighSeasonRate) || Math.round(baseRate * 1.3));
    const agentRate = Math.max(1, Number(formAgentRate) || Math.max(1, baseRate - 10));
    const resolvedUrl = formImageUrlInput.trim() || formImage.trim();
    const isRemoved = formImageRemoved && !resolvedUrl;
    const finalImage = isRemoved ? '' : resolvedUrl;

    const syncedVariants: RoomVariantRates = {
      ...formVariants,
      double: Number(formVariants.double) || baseRate,
    };
    const syncedAgentVariants: RoomVariantRates = {
      ...formAgentVariants,
      double: Number(formAgentVariants.double) || agentRate,
    };

    const resolvedHasSuites = formClassTier !== 'Economy' && formHasSuites;
    const resolvedWeekendPct = Math.max(0, Number(formWeekendUpliftPct) || 0);
    const resolvedSuitesList = resolvedHasSuites
      ? (formSuiteOptions.length > 0
          ? formSuiteOptions
          : buildDefaultSuiteOptions(syncedVariants.double, syncedVariants.suite))
      : [];

    if (editingHotel) {
      const updated = hotels.map((h) => {
        if (h.id === editingHotel.id) {
          return {
            ...h,
            name: formName,
            arabicName: formArabicName,
            city: formCity,
            classTier: formClassTier,
            distanceLabel: formDistanceLabel,
            distanceToHaramMeters: Number(formDistanceMeters),
            viewType: formViewType,
            availability: formAvailability,
            pricePerNightSar: baseRate,
            agentRateSar: agentRate,
            seasonalRates: {
              lowSeasonSar: baseRate,
              highSeasonSar: highRate,
            },
            image: finalImage,
            imageRemoved: isRemoved,
            imageCustom: formImageCustom || isRemoved || Boolean(resolvedUrl),
            additionalImages: formAdditionalImages,
            roomVariants: syncedVariants,
            agentRoomVariants: syncedAgentVariants,
            hasSuites: resolvedHasSuites,
            weekendUpliftPct: resolvedWeekendPct,
            suiteOptions: resolvedSuitesList,
          };
        }
        return h;
      });
      onUpdateHotels(updated);
      showToast(`Saved rates & images for ${formName}`);
    } else {
      const newHotel: HotelData = {
        id: `custom-hotel-${Date.now()}`,
        name: formName,
        arabicName: formArabicName || formName,
        city: formCity,
        classTier: formClassTier,
        distanceLabel: formDistanceLabel || 'Near Haram Piazza',
        distanceToHaramMeters: Number(formDistanceMeters) || 150,
        viewType: formViewType || 'City View',
        availability: formAvailability,
        pricePerNightSar: baseRate,
        agentRateSar: agentRate,
        seasonalRates: {
          lowSeasonSar: baseRate,
          highSeasonSar: highRate,
        },
        image: finalImage || '/images/makkah_hotel_front_exterior_1795890780676.jpg',
        imageRemoved: isRemoved,
        imageCustom: Boolean(resolvedUrl) || isRemoved,
        additionalImages: formAdditionalImages,
        roomVariants: syncedVariants,
        agentRoomVariants: syncedAgentVariants,
        hasSuites: resolvedHasSuites,
        weekendUpliftPct: resolvedWeekendPct,
        suiteOptions: resolvedSuitesList,
        amenities: ['Free WiFi', 'Air Conditioning', 'Haram View Restaurant', '24/7 Desk'],
        rating: 4.8,
        reviewCount: 120,
      };
      onUpdateHotels([newHotel, ...hotels]);
      showToast(`Added new hotel: ${formName}`);
    }
    setEditingHotel(null);
    setIsNewHotelModal(false);
  };

  const handleDeleteHotel = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      onUpdateHotels(hotels.filter((h) => h.id !== id));
      showToast(`Deleted ${name}`);
    }
  };

  // ----------------------------------------------------
  // 2. TRANSPORT RATES STATE
  // ----------------------------------------------------
  const [editingTransport, setEditingTransport] = useState<TransportPackageData | null>(null);
  const handleSaveTransport = (item: TransportPackageData) => {
    onUpdateTransportPackages(
      transportPackages.map((t) => (t.id === item.id ? item : t))
    );
    setEditingTransport(null);
    showToast(`Updated transport fare for ${item.title}`);
  };

  // ----------------------------------------------------
  // 3. VISA RATES STATE
  // ----------------------------------------------------
  const [editingVisa, setEditingVisa] = useState<VisaPackageData | null>(null);
  const handleSaveVisa = (item: VisaPackageData) => {
    onUpdateVisaPackages(
      visaPackages.map((v) => (v.id === item.id ? item : v))
    );
    setEditingVisa(null);
    showToast(`Updated visa processing fee for ${item.type}`);
  };

  // ----------------------------------------------------
  // 4. TOURS RATES & VEHICLE VARIANTS STATE
  // ----------------------------------------------------
  const [editingTour, setEditingTour] = useState<TourPackage | null>(null);
  const handleSaveTour = (tour: TourPackage) => {
    onUpdateToursPackages(
      toursPackages.map((t) => (t.id === tour.id ? tour : t))
    );
    setEditingTour(null);
    showToast(`Updated tour & vehicle variant rates for ${tour.title}`);
  };

  // ----------------------------------------------------
  // 5. UMRAH PACKAGES STATE
  // ----------------------------------------------------
  const [editingPackage, setEditingPackage] = useState<UmrahPackageData | null>(null);
  const handleSavePackage = (pkg: UmrahPackageData) => {
    onUpdateUmrahPackages(
      umrahPackages.map((p) => (p.id === pkg.id ? pkg : p))
    );
    setEditingPackage(null);
    showToast(`Updated Umrah package pricing for ${pkg.title}`);
  };

  // ----------------------------------------------------
  // 6. BOOKINGS MASTER LOG STATE
  // ----------------------------------------------------
  const [logFilterStatus, setLogFilterStatus] = useState<'All' | BookingStatus>('All');
  const [logSearch, setLogSearch] = useState('');

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = logFilterStatus === 'All' || b.status === logFilterStatus;
    const matchesSearch =
      !logSearch ||
      b.clientName.toLowerCase().includes(logSearch.toLowerCase()) ||
      b.id.toLowerCase().includes(logSearch.toLowerCase()) ||
      b.summary.toLowerCase().includes(logSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleUpdateBookingStatus = (id: string, status: BookingStatus) => {
    onUpdateBookings(
      bookings.map((b) => (b.id === id ? { ...b, status } : b))
    );
    showToast(`Updated booking status to ${status}`);
  };

  const handleDeleteBooking = (id: string) => {
    if (confirm(`Are you sure you want to delete booking ${id}?`)) {
      onUpdateBookings(bookings.filter((b) => b.id !== id));
      showToast(`Deleted booking ${id}`);
    }
  };

  const handleEnforceGlobal10SarPolicy = () => {
    // 1. Hotels & all room variants
    const updatedHotels = hotels.map((h) => ({
      ...h,
      agentRateSar: Math.max(1, h.pricePerNightSar - 10),
      agentRoomVariants: {
        double: Math.max(1, (h.roomVariants?.double || h.pricePerNightSar) - 10),
        triple: Math.max(1, (h.roomVariants?.triple || Math.round(h.pricePerNightSar * 1.2)) - 10),
        quad: Math.max(1, (h.roomVariants?.quad || Math.round(h.pricePerNightSar * 1.4)) - 10),
        quint: Math.max(1, (h.roomVariants?.quint || Math.round(h.pricePerNightSar * 1.6)) - 10),
        hexa: Math.max(1, (h.roomVariants?.hexa || Math.round(h.pricePerNightSar * 1.8)) - 10),
        sharing: Math.max(1, (h.roomVariants?.sharing || Math.round(h.pricePerNightSar * 0.35)) - 10),
        suite: Math.max(1, (h.roomVariants?.suite || Math.round(h.pricePerNightSar * 2)) - 10),
      },
    }));
    onUpdateHotels(updatedHotels);

    // 2. Transport fleet fares
    const updatedTransport = transportPackages.map((t) => ({
      ...t,
      agentFareSar: Math.max(1, t.baseFareSar - 10),
    }));
    onUpdateTransportPackages(updatedTransport);

    // 3. Visa processing tariffs
    const updatedVisas = visaPackages.map((v) => ({
      ...v,
      agentPriceSar: Math.max(1, v.retailPriceSar - 10),
    }));
    onUpdateVisaPackages(updatedVisas);

    // 4. Tours & vehicle variants
    const updatedTours = toursPackages.map((t) => ({
      ...t,
      agentRateSar: Math.max(1, t.priceSar - 10),
      vehicleVariants: t.vehicleVariants
        ? {
            ...t.vehicleVariants,
            agentSedan: Math.max(1, t.vehicleVariants.sedan - 10),
            agentGmc: Math.max(1, t.vehicleVariants.gmc - 10),
            agentCoaster: Math.max(1, t.vehicleVariants.coaster - 10),
            agentCoach: Math.max(1, t.vehicleVariants.coach - 10),
          }
        : undefined,
    }));
    onUpdateToursPackages(updatedTours);

    // 5. Umrah packages
    const updatedUmrah = umrahPackages.map((p) => ({
      ...p,
      agentPriceSar: Math.max(1, p.retailPriceSar - 10),
    }));
    onUpdateUmrahPackages(updatedUmrah);

    showToast('Enforced strict 10 SAR B2B rule across all hotels, transport, visas, tours & packages!');
  };

  // ----------------------------------------------------
  // 6. STAFF & OPERATIONS DIRECTORY STATE
  // ----------------------------------------------------
  const [searchStaff, setSearchStaff] = useState('');
  const [selectedStaffCity, setSelectedStaffCity] = useState<'All' | 'Makkah' | 'Madinah' | 'Jeddah' | 'Head Office'>('All');
  const [editingStaff, setEditingStaff] = useState<CompanyStaff | null>(null);
  const [isNewStaffModal, setIsNewStaffModal] = useState(false);
  const staffFileInputRef = useRef<HTMLInputElement>(null);

  const [staffFormName, setStaffFormName] = useState('');
  const [staffFormArabicName, setStaffFormArabicName] = useState('');
  const [staffFormRole, setStaffFormRole] = useState('');
  const [staffFormArabicRole, setStaffFormArabicRole] = useState('');
  const [staffFormCity, setStaffFormCity] = useState<'Makkah' | 'Madinah' | 'Jeddah' | 'Head Office'>('Makkah');
  const [staffFormPhone, setStaffFormPhone] = useState('');
  const [staffFormWhatsapp, setStaffFormWhatsapp] = useState('');
  const [staffFormEmail, setStaffFormEmail] = useState('');
  const [staffFormStatus, setStaffFormStatus] = useState<string>('Active on Duty');
  const [staffFormDepartment, setStaffFormDepartment] = useState<string>('Operations');

  const openNewStaffModal = () => {
    setEditingStaff(null);
    setStaffFormName('');
    setStaffFormArabicName('');
    setStaffFormRole('');
    setStaffFormArabicRole('');
    setStaffFormCity('Makkah');
    setStaffFormPhone('');
    setStaffFormWhatsapp('');
    setStaffFormEmail('');
    setStaffFormStatus('Active on Duty');
    setStaffFormDepartment('Operations');
    setIsNewStaffModal(true);
  };

  const openEditStaff = (staff: CompanyStaff) => {
    setEditingStaff(staff);
    setStaffFormName(staff.name);
    setStaffFormArabicName(staff.arabicName || '');
    setStaffFormRole(staff.role);
    setStaffFormArabicRole(staff.arabicRole || '');
    setStaffFormCity(staff.city as any);
    setStaffFormPhone(staff.phone);
    setStaffFormWhatsapp(staff.whatsapp);
    setStaffFormEmail(staff.email);
    setStaffFormStatus(staff.status);
    setStaffFormDepartment(staff.department);
    setIsNewStaffModal(false);
  };

  const handleSaveStaff = () => {
    if (!staffFormName.trim()) {
      alert('Please enter staff member name.');
      return;
    }
    if (editingStaff) {
      const updated = staffList.map((s) => {
        if (s.id === editingStaff.id) {
          return {
            ...s,
            name: staffFormName.trim(),
            arabicName: staffFormArabicName.trim() || undefined,
            role: staffFormRole.trim(),
            arabicRole: staffFormArabicRole.trim() || undefined,
            city: staffFormCity,
            phone: staffFormPhone.trim(),
            whatsapp: staffFormWhatsapp.trim() || staffFormPhone.trim(),
            email: staffFormEmail.trim(),
            status: staffFormStatus,
            department: staffFormDepartment,
          };
        }
        return s;
      });
      onUpdateStaff(updated);
      showToast(`Updated record for ${staffFormName}`);
      setEditingStaff(null);
    } else {
      const newStaff: CompanyStaff = {
        id: `staff-${Date.now()}`,
        name: staffFormName.trim(),
        arabicName: staffFormArabicName.trim() || undefined,
        role: staffFormRole.trim() || 'Operations Coordinator',
        arabicRole: staffFormArabicRole.trim() || undefined,
        city: staffFormCity,
        phone: staffFormPhone.trim() || '+966 50 000 0000',
        whatsapp: staffFormWhatsapp.trim() || staffFormPhone.trim() || '966500000000',
        email: staffFormEmail.trim() || 'info@najmatsafar.com',
        status: staffFormStatus,
        department: staffFormDepartment,
      };
      onUpdateStaff([newStaff, ...staffList]);
      showToast(`Added ${newStaff.name} to operations directory`);
      setIsNewStaffModal(false);
    }
  };

  const handleDeleteStaff = (id: string, name: string) => {
    if (confirm(`Remove ${name} from operations directory?`)) {
      onUpdateStaff(staffList.filter((s) => s.id !== id));
      showToast(`Removed ${name}`);
    }
  };

  const handleResetStaffToDefault = () => {
    if (confirm('Reset staff list to official Najmat Safar Makkah & Madinah operations directory?')) {
      onUpdateStaff(INITIAL_COMPANY_STAFF);
      showToast('Staff directory reset to default team');
    }
  };

  const handleExportStaffJson = () => {
    const blob = new Blob([JSON.stringify(staffList, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', url);
    downloadAnchor.setAttribute('download', `Najmat_Safar_Staff_Directory_${new Date().toISOString().slice(0, 10)}.json`);
    downloadAnchor.rel = 'noopener noreferrer';
    downloadAnchor.style.display = 'none';
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    showToast('Exported staff directory JSON file');
  };

  const handleImportStaffFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].name) {
          onUpdateStaff(parsed);
          showToast(`Successfully imported ${parsed.length} staff records from your file!`);
        } else {
          alert('Invalid file format. Please upload a valid JSON array of staff members.');
        }
      } catch (err) {
        alert('Could not parse JSON file. Please ensure it is valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ----------------------------------------------------
  // 6B. REGIONAL HUBS & GROUND PLACES STATE
  // ----------------------------------------------------
  const [staffDirectoryMode, setStaffDirectoryMode] = useState<'hubs' | 'staff'>('hubs');
  const [searchHub, setSearchHub] = useState('');
  const [selectedHubCity, setSelectedHubCity] = useState<string>('All');
  const [editingHub, setEditingHub] = useState<BranchHub | null>(null);
  const [isNewHubModal, setIsNewHubModal] = useState(false);
  const hubFileInputRef = useRef<HTMLInputElement>(null);

  const [hubTitleEn, setHubTitleEn] = useState('');
  const [hubTitleAr, setHubTitleAr] = useState('');
  const [hubCity, setHubCity] = useState('Makkah');
  const [hubLocationEn, setHubLocationEn] = useState('');
  const [hubLocationAr, setHubLocationAr] = useState('');
  const [hubLeadName, setHubLeadName] = useState('');
  const [hubLeadRoleEn, setHubLeadRoleEn] = useState('');
  const [hubLeadRoleAr, setHubLeadRoleAr] = useState('');
  const [hubPhone, setHubPhone] = useState('');
  const [hubWhatsapp, setHubWhatsapp] = useState('');
  const [hubEmail, setHubEmail] = useState('');
  const [hubHoursEn, setHubHoursEn] = useState('');
  const [hubHoursAr, setHubHoursAr] = useState('');
  const [hubFeaturesEn, setHubFeaturesEn] = useState('');
  const [hubFeaturesAr, setHubFeaturesAr] = useState('');

  const openNewHubModal = () => {
    setEditingHub(null);
    setHubTitleEn('');
    setHubTitleAr('');
    setHubCity('Makkah');
    setHubLocationEn('');
    setHubLocationAr('');
    setHubLeadName('');
    setHubLeadRoleEn('Operations Lead & Haram Coordinator');
    setHubLeadRoleAr('مشرف العمليات الميدانية وتنسيق الحرم');
    setHubPhone('+966 50 000 0000');
    setHubWhatsapp('+966500000000');
    setHubEmail('makkah.ops@najmatsafar.com');
    setHubHoursEn('24/7 Continuous Service during Umrah Season');
    setHubHoursAr('خدمة مستمرة على مدار الساعة طوال موسم العمرة');
    setHubFeaturesEn('Ground reception desk, Luggage storage, Shuttle dispatch');
    setHubFeaturesAr('استقبال ميداني، حفظ الأمتعة، توجيه الحافلات الترددية');
    setIsNewHubModal(true);
  };

  const openEditHub = (hub: BranchHub) => {
    setEditingHub(hub);
    setHubTitleEn(hub.titleEn);
    setHubTitleAr(hub.titleAr);
    setHubCity(hub.city);
    setHubLocationEn(hub.locationEn);
    setHubLocationAr(hub.locationAr);
    setHubLeadName(hub.leadName);
    setHubLeadRoleEn(hub.leadRoleEn);
    setHubLeadRoleAr(hub.leadRoleAr);
    setHubPhone(hub.phone);
    setHubWhatsapp(hub.whatsapp);
    setHubEmail(hub.email);
    setHubHoursEn(hub.hoursEn);
    setHubHoursAr(hub.hoursAr);
    setHubFeaturesEn(hub.featuresEn?.join(', ') || '');
    setHubFeaturesAr(hub.featuresAr?.join(', ') || '');
    setIsNewHubModal(false);
  };

  const handleSaveHub = () => {
    if (!hubTitleEn.trim()) {
      alert('Please enter Hub / Desk Title in English.');
      return;
    }
    if (!hubLeadName.trim()) {
      alert('Please enter Operations Manager or Lead Name.');
      return;
    }
    if (!hubEmail.trim()) {
      alert('Please enter Official Contact Email for this Hub / Desk.');
      return;
    }

    const featuresEnList = hubFeaturesEn.split(',').map((f) => f.trim()).filter(Boolean);
    const featuresArList = hubFeaturesAr.split(',').map((f) => f.trim()).filter(Boolean);

    if (editingHub) {
      const updated = branchHubs.map((h) => {
        if (h.id === editingHub.id) {
          return {
            ...h,
            city: hubCity,
            titleEn: hubTitleEn.trim(),
            titleAr: hubTitleAr.trim() || hubTitleEn.trim(),
            locationEn: hubLocationEn.trim(),
            locationAr: hubLocationAr.trim() || hubLocationEn.trim(),
            leadName: hubLeadName.trim(),
            leadRoleEn: hubLeadRoleEn.trim() || 'Operations Lead',
            leadRoleAr: hubLeadRoleAr.trim() || 'مشرف العمليات',
            phone: hubPhone.trim(),
            whatsapp: hubWhatsapp.trim() || hubPhone.trim(),
            email: hubEmail.trim(),
            hoursEn: hubHoursEn.trim() || '24/7 Operations Desk',
            hoursAr: hubHoursAr.trim() || 'خدمة مستمرة 24/7',
            featuresEn: featuresEnList.length > 0 ? featuresEnList : h.featuresEn,
            featuresAr: featuresArList.length > 0 ? featuresArList : h.featuresAr,
          };
        }
        return h;
      });
      onUpdateBranchHubs(updated);
      showToast(`Updated "${hubTitleEn}"`);
      setEditingHub(null);
    } else {
      const newHub: BranchHub = {
        id: `hub-${Date.now()}`,
        city: hubCity,
        titleEn: hubTitleEn.trim(),
        titleAr: hubTitleAr.trim() || hubTitleEn.trim(),
        locationEn: hubLocationEn.trim() || `${hubCity} Ground Desk`,
        locationAr: hubLocationAr.trim() || hubLocationEn.trim(),
        leadName: hubLeadName.trim(),
        leadRoleEn: hubLeadRoleEn.trim() || 'Operations Lead',
        leadRoleAr: hubLeadRoleAr.trim() || 'مشرف المركز الميداني',
        phone: hubPhone.trim() || '+966 50 000 0000',
        whatsapp: hubWhatsapp.trim() || hubPhone.trim(),
        email: hubEmail.trim(),
        hoursEn: hubHoursEn.trim() || '24/7 Operations Desk',
        hoursAr: hubHoursAr.trim() || 'مكتب عمليات 24/7',
        featuresEn: featuresEnList.length > 0 ? featuresEnList : ['Ground Reception Desk', '24/7 Pilgrim Dispatch'],
        featuresAr: featuresArList.length > 0 ? featuresArList : ['مكتب استقبال ميداني', 'متابعة وإرشاد على مدار الساعة'],
      };
      onUpdateBranchHubs([...branchHubs, newHub]);
      showToast(`Added new Hub: "${newHub.titleEn}"`);
      setIsNewHubModal(false);
    }
  };

  const handleDeleteHub = (id: string, title: string) => {
    if (confirm(`Remove "${title}" from operations hubs? This will remove this location and its contact numbers from customer and staff views.`)) {
      onUpdateBranchHubs(branchHubs.filter((h) => h.id !== id));
      showToast(`Removed "${title}"`);
    }
  };

  const handleResetHubsToDefault = () => {
    if (confirm('Reset Ground Hubs & Regional Desks to official defaults (Makkah, Madinah, Jeddah Airport)?')) {
      if (onResetBranchHubs) {
        onResetBranchHubs();
      } else {
        onUpdateBranchHubs(INITIAL_BRANCH_HUBS);
      }
      showToast('Reset ground hubs to default.');
    }
  };

  const handleExportHubsJson = () => {
    const blob = new Blob([JSON.stringify(branchHubs, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', url);
    downloadAnchor.setAttribute('download', `Najmat_Safar_Branch_Hubs_${new Date().toISOString().slice(0, 10)}.json`);
    downloadAnchor.rel = 'noopener noreferrer';
    downloadAnchor.style.display = 'none';
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    showToast('Exported branch hubs JSON file');
  };

  const handleImportHubsFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].titleEn) {
          onUpdateBranchHubs(parsed);
          showToast(`Successfully imported ${parsed.length} hubs from your file!`);
        } else {
          alert('Invalid file format. Please upload a valid JSON array of hubs.');
        }
      } catch (err) {
        alert('Could not parse JSON file. Please ensure it is valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      {/* Hidden File Input for Staff JSON Upload */}
      <input
        ref={staffFileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportStaffFile}
      />
      {/* Hidden File Input for Hubs JSON Upload */}
      <input
        ref={hubFileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportHubsFile}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 p-4 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-2xl flex items-center gap-2 border border-emerald-400 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Admin Header with Lock Action */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#07112a] via-[#0a183d] to-[#0f2456] border-2 border-[#d4af37] shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#d4af37] text-[#070e22] text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow">
              <Crown className="w-3 h-3" />
              <span>Full Master Control</span>
            </span>
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Admin Session Active
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display">
            Najmat Safar Admin Rates & Inventory Manager
          </h2>
          <p className="text-xs text-slate-300">
            Administrator: <strong className="text-[#f3e5ab]">{RESERVATIONS_MANAGER_NAME}</strong> · Username: <span className="font-mono text-emerald-400">sheraz.ahmad.5241</span> · Hotline: {CONTACT_WHATSAPP}
          </p>
        </div>

        {/* Global 10 SAR Sync & Lock Admin Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleEnforceGlobal10SarPolicy}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-[#d4af37] hover:brightness-110 text-[#070e22] text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer shadow-lg"
            title="Automatically updates all B2B Agent rates across every hotel room variant, vehicle, and package to strictly 10 SAR less than customer retail"
          >
            <Sparkles className="w-4 h-4 text-[#070e22]" />
            <span>Enforce Strict 10 SAR Less Policy</span>
          </button>

          <button
            type="button"
            onClick={onLockAdmin}
            className="px-4 py-2.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-500/60 text-red-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Lock Admin Panel</span>
          </button>
        </div>
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'revenue', label: 'Revenue Dashboard 📊', icon: TrendingUp },
          { id: 'hotels', label: `Hotels & Rooms (${hotels.length})`, icon: Hotel },
          { id: 'transport', label: `Transport & Train (${transportPackages.length})`, icon: Car },
          { id: 'visas', label: `Visa Processing (${visaPackages.length})`, icon: FileText },
          { id: 'tours', label: `Tours & Vehicle Variants (${toursPackages.length})`, icon: Compass },
          { id: 'packages', label: `Umrah Packages (${umrahPackages.length})`, icon: Package },
          { id: 'staff', label: `Hubs & Staff (${branchHubs.length} Hubs · ${staffList.length})`, icon: MapPin },
          { id: 'masterlog', label: `Bookings Master Log (${bookings.length})`, icon: TableProperties },
        ].map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id as AdminSection)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                isActive
                  ? 'bg-gradient-to-r from-[#b8860b] to-[#d4af37] text-[#070e22] border-[#d4af37] shadow-lg shadow-[#d4af37]/20'
                  : 'bg-[#08122c] text-slate-300 hover:text-white hover:bg-[#0c1a3b] border-[#1b3469]'
              }`}
            >
              <sec.icon className="w-4 h-4" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================== */}
      {/* 0. FINANCIAL REVENUE DASHBOARD SECTION */}
      {/* ==================================================== */}
      {activeSection === 'revenue' && (
        <AdminRevenueDashboard bookings={bookings} language={language} />
      )}

      {/* ==================================================== */}
      {/* 1. HOTELS SECTION */}
      {/* ==================================================== */}
      {activeSection === 'hotels' && (
        <div className="space-y-5">
          {/* Controls Bar */}
          <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162]">
                {(['All', 'Makkah', 'Madinah'] as const).map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                      selectedCity === city
                        ? 'bg-[#d4af37] text-[#070e22]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchHotel}
                  onChange={(e) => setSearchHotel(e.target.value)}
                  placeholder="Search hotel name..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-[#050c1e] border border-[#1a3162] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingHotel(null);
                  setIsNewHotelModal(true);
                  setFormName('');
                  setFormArabicName('');
                  setFormCity('Makkah');
                  setFormClassTier('5-Star');
                  setFormDistanceLabel('');
                  setFormDistanceMeters(100);
                  setFormViewType('Haram View');
                  setFormAvailability('Available');
                  setFormBaseRate(800);
                  setFormHighSeasonRate(1040);
                  setFormAgentRate(790);
                  setFormImage('/images/makkah_hotel_front_exterior_1795890780676.jpg');
                  setFormImageUrlInput('');
                  setFormImageRemoved(false);
                  setFormImageCustom(false);
                  setFormAdditionalImages([]);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:brightness-110 text-white font-bold text-xs flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Hotel Property</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (confirm('Reset hotels catalog to default properties & verified rates?')) {
                    onResetHotels();
                    showToast('Reset hotels catalog to verified default rates & images');
                  }
                }}
                className="px-3 py-2 rounded-xl bg-[#0f2146] hover:bg-[#152e60] text-slate-300 text-xs font-bold border border-[#214382] cursor-pointer"
                title="Reset to default hotel data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Hotels Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {hotels
              .filter((h) => selectedCity === 'All' || h.city === selectedCity)
              .filter(
                (h) =>
                  !searchHotel ||
                  h.name.toLowerCase().includes(searchHotel.toLowerCase()) ||
                  h.arabicName.includes(searchHotel)
              )
              .map((hotel, idx) => {
                const visual = getHotelVisualPresentation(hotel, idx);
                const seasonal = computeMarketSeasonalRates(hotel);
                const draft = quickRates[hotel.id];
                const lowVal = draft ? draft.low : seasonal.lowSeasonSar;
                const highVal = draft ? draft.high : seasonal.highSeasonSar;
                const agentVal = draft ? draft.agent : hotel.agentRateSar;
                const isDirty = Boolean(draft);

                return (
                  <div
                    key={hotel.id}
                    className="rounded-2xl bg-[#08122c] border border-[#1b3469] overflow-hidden flex flex-col justify-between shadow-lg hover:border-[#d4af37]/80 transition-all"
                  >
                    <div className="relative h-40 w-full bg-[#050c1e] flex items-center justify-center">
                      {!visual.isRemoved ? (
                        <img
                          src={visual.src}
                          alt={hotel.name}
                          referrerPolicy="no-referrer"
                          onError={(e) =>
                            handleImageFallback(e, hotel.city === 'Makkah' ? 'makkah_hotel' : 'madinah_hotel')
                          }
                          style={{
                            objectPosition: visual.objectPosition,
                            filter: visual.filterStyle,
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center space-y-1 p-4">
                          <ImageIcon className="w-7 h-7 text-slate-500 mx-auto" />
                          <span className="text-xs font-bold text-rose-300 block">
                            Photo Removed
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditHotel(hotel, idx)}
                            className="text-[10px] px-2 py-0.5 rounded bg-blue-700 text-white font-bold cursor-pointer"
                          >
                            + Add Photo
                          </button>
                        </div>
                      )}

                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm text-[10px] font-bold text-[#f3e5ab] border border-[#d4af37]/40">
                          {hotel.city} · {hotel.classTier}
                        </span>
                        {hotel.additionalImages && hotel.additionalImages.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-950/90 text-[10px] font-bold text-emerald-300 border border-emerald-500/40">
                            +{hotel.additionalImages.length} Photos
                          </span>
                        )}
                      </div>

                      {!visual.isRemoved && (
                        <button
                          type="button"
                          onClick={() => handleQuickRemoveHotelImage(hotel)}
                          className="absolute top-2.5 right-2.5 p-1 rounded bg-rose-950/85 hover:bg-rose-800 text-rose-200 border border-rose-500/50 cursor-pointer"
                          title="Remove Photo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}

                      <span
                        className={`absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-bold text-white shadow ${
                          hotel.availability === 'Available'
                            ? 'bg-emerald-600'
                            : hotel.availability === 'Limited'
                            ? 'bg-amber-600'
                            : hotel.availability === 'Sold Out'
                            ? 'bg-red-600'
                            : 'bg-blue-600'
                        }`}
                      >
                        {hotel.availability || 'Available'}
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-white leading-tight">{hotel.name}</h4>
                        <p className="text-xs text-[#d4af37] font-semibold">{hotel.arabicName}</p>
                        <p className="text-[11px] text-slate-400 mt-1">{hotel.distanceLabel}</p>
                      </div>

                      {/* Quick Changeable Rates (Low Season, High Season, Agent Net) */}
                      <div className="p-2.5 rounded-xl bg-[#050c1e] border border-[#162a54] text-xs space-y-2">
                        <div className="grid grid-cols-3 gap-1.5">
                          <div>
                            <label className="text-[9px] text-emerald-300 font-bold block mb-0.5">
                              Low SAR
                            </label>
                            <input
                              type="number"
                              value={lowVal}
                              onChange={(e) => {
                                const newLow = Number(e.target.value);
                                setQuickRates((prev) => ({
                                  ...prev,
                                  [hotel.id]: {
                                    low: newLow,
                                    high: prev[hotel.id]?.high ?? seasonal.highSeasonSar,
                                    agent: Math.max(1, newLow - 10),
                                  },
                                }));
                              }}
                              className="w-full px-1.5 py-1 rounded bg-[#08122c] border border-[#1b3469] text-[#d4af37] font-mono font-bold text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-sky-300 font-bold block mb-0.5">
                              High SAR
                            </label>
                            <input
                              type="number"
                              value={highVal}
                              onChange={(e) => {
                                const newHigh = Number(e.target.value);
                                setQuickRates((prev) => ({
                                  ...prev,
                                  [hotel.id]: {
                                    low: prev[hotel.id]?.low ?? seasonal.lowSeasonSar,
                                    high: newHigh,
                                    agent: prev[hotel.id]?.agent ?? hotel.agentRateSar,
                                  },
                                }));
                              }}
                              className="w-full px-1.5 py-1 rounded bg-[#08122c] border border-[#1b3469] text-sky-300 font-mono font-bold text-xs"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-emerald-400 font-bold block mb-0.5">
                              Agent SAR
                            </label>
                            <input
                              type="number"
                              value={agentVal}
                              onChange={(e) => {
                                const newAgent = Number(e.target.value);
                                setQuickRates((prev) => ({
                                  ...prev,
                                  [hotel.id]: {
                                    low: prev[hotel.id]?.low ?? seasonal.lowSeasonSar,
                                    high: prev[hotel.id]?.high ?? seasonal.highSeasonSar,
                                    agent: newAgent,
                                  },
                                }));
                              }}
                              className="w-full px-1.5 py-1 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 font-mono font-bold text-xs"
                            />
                          </div>
                        </div>

                        {isDirty && (
                          <button
                            type="button"
                            onClick={() => handleQuickHotelRateSave(hotel)}
                            className="w-full py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save Updated Rates</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-[#162a54]">
                        <button
                          type="button"
                          onClick={() => openEditHotel(hotel, idx)}
                          className="flex-1 py-1.5 rounded-lg bg-[#142854] hover:bg-[#1c3875] text-[#f3e5ab] text-xs font-bold flex items-center justify-center gap-1 border border-[#2b4c92] cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Edit Rates, Variants & Photos</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteHotel(hotel.id, hotel.name)}
                          className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/50 text-red-300 cursor-pointer"
                          title="Delete Property"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Edit/Add Hotel Modal */}
      {(editingHotel || isNewHotelModal) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-[#08122c] border-2 border-[#d4af37] rounded-3xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl">
            <button
              type="button"
              onClick={() => {
                setEditingHotel(null);
                setIsNewHotelModal(false);
              }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white">
                {editingHotel ? `Edit Property: ${editingHotel.name}` : 'Add New Hotel Property'}
              </h3>
              <p className="text-xs text-[#d4af37]">
                Update base rates, B2B wholesale pricing, room variant matrix, and upload hotel photos.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Hotel Name (English)</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Arabic Name (اسم الفندق)</label>
                  <input
                    type="text"
                    value={formArabicName}
                    onChange={(e) => setFormArabicName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">City</label>
                  <select
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value as HotelCity)}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  >
                    <option value="Makkah">Makkah</option>
                    <option value="Madinah">Madinah</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Class Tier</label>
                  <select
                    value={formClassTier}
                    onChange={(e) => {
                      const nextTier = e.target.value as HotelClass;
                      setFormClassTier(nextTier);
                      if (nextTier === 'Economy') {
                        setFormHasSuites(false);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  >
                    <option value="5-Star">5-Star</option>
                    <option value="4-Star">4-Star</option>
                    <option value="3-Star">3-Star</option>
                    <option value="Economy">Economy</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Live Availability</label>
                  <select
                    value={formAvailability}
                    onChange={(e) => setFormAvailability(e.target.value as HotelAvailability)}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Limited">Limited</option>
                    <option value="Sold Out">Sold Out</option>
                    <option value="On Request">On Request</option>
                  </select>
                </div>
              </div>

              {/* Suites Eligibility & Saudi Weekend (Thu–Fri) Pricing Rule */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#050c1e] border border-[#d4af37]/40">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#f3e5ab]">Suites Available (3–5★ Only)</p>
                    <p className="text-[10px] text-slate-400">
                      {formClassTier === 'Economy'
                        ? 'Economy hotels cannot enable Suites filter'
                        : 'Show this property under Suites Only category'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    disabled={formClassTier === 'Economy'}
                    checked={formClassTier !== 'Economy' && formHasSuites}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setFormHasSuites(checked);
                      if (checked && formSuiteOptions.length === 0) {
                        setFormSuiteOptions(buildDefaultSuiteOptions(formBaseRate, formVariants.suite));
                      }
                    }}
                    className="w-4 h-4 accent-[#d4af37] cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sky-300 font-bold">Saudi Weekend Uplift % (Thu–Fri)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formWeekendUpliftPct}
                    onChange={(e) => setFormWeekendUpliftPct(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-1.5 rounded-xl bg-[#08122c] border border-sky-500/40 text-sky-200 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Base & Seasonal Rates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-[#050c1e] border border-[#1b3469]">
                <div className="space-y-1">
                  <label className="text-emerald-300 font-bold">Low Season / Base Rate (SAR)</label>
                  <input
                    type="number"
                    value={formBaseRate}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFormBaseRate(val);
                      setFormVariants((prev) => ({ ...prev, double: val }));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#08122c] border border-[#1b3469] text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-sky-300 font-bold">High Season Rate (SAR)</label>
                    <button
                      type="button"
                      onClick={() => setFormHighSeasonRate(Math.round(formBaseRate * 1.3))}
                      className="text-[10px] text-sky-300 underline font-bold cursor-pointer"
                    >
                      +30% Peak
                    </button>
                  </div>
                  <input
                    type="number"
                    value={formHighSeasonRate}
                    onChange={(e) => setFormHighSeasonRate(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#08122c] border border-sky-500/40 text-sky-200 font-mono font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-emerald-400 font-bold">B2B Agent Net Rate (SAR)</label>
                    <button
                      type="button"
                      onClick={() => {
                        const agentVal = Math.max(1, formBaseRate - 10);
                        setFormAgentRate(agentVal);
                        setFormAgentVariants((prev) => ({ ...prev, double: agentVal }));
                      }}
                      className="text-[10px] text-emerald-400 underline font-bold cursor-pointer"
                    >
                      -10 SAR
                    </button>
                  </div>
                  <input
                    type="number"
                    value={formAgentRate}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFormAgentRate(val);
                      setFormAgentVariants((prev) => ({ ...prev, double: val }));
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#08122c] border border-emerald-500/40 text-emerald-300 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Room Variants Matrix (Customer Retail) */}
              <div className="space-y-2 p-3 rounded-xl bg-[#050c1e] border border-[#1b3469]">
                <p className="font-bold text-[#d4af37] uppercase text-[10px] tracking-wider">
                  Customer Retail Room Variants (SAR / Night)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block">Double Room</label>
                    <input
                      type="number"
                      value={formVariants.double}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFormVariants({ ...formVariants, double: val });
                        setFormBaseRate(val);
                      }}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-[#1b3469] text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Triple Room</label>
                    <input
                      type="number"
                      value={formVariants.triple}
                      onChange={(e) => setFormVariants({ ...formVariants, triple: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-[#1b3469] text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Quad Room</label>
                    <input
                      type="number"
                      value={formVariants.quad}
                      onChange={(e) => setFormVariants({ ...formVariants, quad: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-[#1b3469] text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Quint Room</label>
                    <input
                      type="number"
                      value={formVariants.quint}
                      onChange={(e) => setFormVariants({ ...formVariants, quint: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-[#1b3469] text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Hexa Room</label>
                    <input
                      type="number"
                      value={formVariants.hexa}
                      onChange={(e) => setFormVariants({ ...formVariants, hexa: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-[#1b3469] text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Sharing Bed</label>
                    <input
                      type="number"
                      value={formVariants.sharing}
                      onChange={(e) => setFormVariants({ ...formVariants, sharing: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-[#1b3469] text-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Kaaba / Piazza Suite</label>
                    <input
                      type="number"
                      value={formVariants.suite}
                      onChange={(e) => setFormVariants({ ...formVariants, suite: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-[#1b3469] text-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Room Variants Matrix (B2B Travel Agent Wholesale Net Rates) */}
              <div className="space-y-2 p-3 rounded-xl bg-[#061833] border border-emerald-500/40">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-emerald-400 uppercase text-[10px] tracking-wider">
                    B2B Travel Agent Wholesale Net Variants (SAR / Night)
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormAgentRate(Math.max(1, formBaseRate - 10));
                      setFormAgentVariants({
                        double: Math.max(1, formVariants.double - 10),
                        triple: Math.max(1, formVariants.triple - 10),
                        quad: Math.max(1, formVariants.quad - 10),
                        quint: Math.max(1, formVariants.quint - 10),
                        hexa: Math.max(1, formVariants.hexa - 10),
                        sharing: Math.max(1, formVariants.sharing - 10),
                        suite: Math.max(1, formVariants.suite - 10),
                      });
                    }}
                    className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 shadow cursor-pointer"
                    title="Automatically set B2B base rate and all 7 room variants to strictly 10 SAR less than retail"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto-Set -10 SAR Less</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block">Agent Double</label>
                    <input
                      type="number"
                      value={formAgentVariants.double}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFormAgentVariants({ ...formAgentVariants, double: val });
                        setFormAgentRate(val);
                      }}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Agent Triple</label>
                    <input
                      type="number"
                      value={formAgentVariants.triple}
                      onChange={(e) => setFormAgentVariants({ ...formAgentVariants, triple: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Agent Quad</label>
                    <input
                      type="number"
                      value={formAgentVariants.quad}
                      onChange={(e) => setFormAgentVariants({ ...formAgentVariants, quad: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Agent Quint</label>
                    <input
                      type="number"
                      value={formAgentVariants.quint}
                      onChange={(e) => setFormAgentVariants({ ...formAgentVariants, quint: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Agent Hexa</label>
                    <input
                      type="number"
                      value={formAgentVariants.hexa}
                      onChange={(e) => setFormAgentVariants({ ...formAgentVariants, hexa: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Agent Sharing</label>
                    <input
                      type="number"
                      value={formAgentVariants.sharing}
                      onChange={(e) => setFormAgentVariants({ ...formAgentVariants, sharing: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block">Agent Suite</label>
                    <input
                      type="number"
                      value={formAgentVariants.suite}
                      onChange={(e) => setFormAgentVariants({ ...formAgentVariants, suite: Number(e.target.value) })}
                      className="w-full p-1.5 rounded bg-[#08122c] border border-emerald-500/40 text-emerald-300 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Suite Tiers Editor (Junior / Executive / Royal) for Suite-Equipped 3–5★ Hotels */}
              {formClassTier !== 'Economy' && formHasSuites && formSuiteOptions.length > 0 && (
                <div className="space-y-2 p-3 rounded-xl bg-[#07112a] border border-[#d4af37]/50">
                  <p className="font-bold text-[#f3e5ab] uppercase text-[10px] tracking-wider">
                    Suite Tiers Weekday Base Rates (SAR / Night)
                  </p>
                  <div className="space-y-2">
                    {formSuiteOptions.map((suiteItem, sIdx) => (
                      <div key={suiteItem.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center bg-[#091533] p-2 rounded-lg border border-[#1b3469]">
                        <input
                          type="text"
                          value={suiteItem.name}
                          onChange={(e) => {
                            const next = [...formSuiteOptions];
                            next[sIdx] = { ...suiteItem, name: e.target.value };
                            setFormSuiteOptions(next);
                          }}
                          className="px-2 py-1 rounded bg-[#050c1e] border border-[#1b3469] text-white font-bold text-xs"
                        />
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-slate-400">Retail:</span>
                          <input
                            type="number"
                            value={suiteItem.retailSar}
                            onChange={(e) => {
                              const next = [...formSuiteOptions];
                              const retailVal = Math.max(1, Number(e.target.value));
                              next[sIdx] = {
                                ...suiteItem,
                                retailSar: retailVal,
                                agentSar: Math.max(1, retailVal - 10),
                              };
                              setFormSuiteOptions(next);
                            }}
                            className="w-full px-2 py-1 rounded bg-[#050c1e] border border-[#1b3469] text-[#f3e5ab] font-mono text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-emerald-400">Agent:</span>
                          <input
                            type="number"
                            value={suiteItem.agentSar}
                            onChange={(e) => {
                              const next = [...formSuiteOptions];
                              next[sIdx] = { ...suiteItem, agentSar: Math.max(1, Number(e.target.value)) };
                              setFormSuiteOptions(next);
                            }}
                            className="w-full px-2 py-1 rounded bg-[#050c1e] border border-emerald-500/40 text-emerald-300 font-mono text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Full Photo Manager: Replace, Remove, Upload, URL, Library, Gallery */}
              <AdminImageManager
                title="Hotel Photos (Change / Replace / Remove / Add New Gallery)"
                primaryImage={formImageUrlInput.trim() || formImage}
                imageRemoved={formImageRemoved}
                additionalImages={formAdditionalImages}
                defaultLibraryCategory={formCity === 'Madinah' ? 'Madinah Nabawi' : 'Makkah Haram'}
                onChangePrimary={(img, removed) => {
                  setFormImage(img);
                  setFormImageUrlInput('');
                  setFormImageRemoved(removed);
                  setFormImageCustom(true);
                }}
                onChangeAdditional={(imgs) => setFormAdditionalImages(imgs)}
              />

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveHotel}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow"
                >
                  Save Hotel Property & Rates
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingHotel(null);
                    setIsNewHotelModal(false);
                  }}
                  className="px-5 py-3 rounded-xl bg-[#142854] text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 2. TRANSPORT & TRAIN SECTION */}
      {/* ==================================================== */}
      {activeSection === 'transport' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469] flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">VIP Logistics & Chauffeur Fleet Rates</h3>
              <p className="text-xs text-slate-400">
                Edit transfer tariffs, replace/remove photos, and add gallery images for VIP GMC Yukon SUV, 49-seater coaches, Staria/HiAce vans, and Haramain bullet train.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {transportPackages.map((item) => {
              const hasImg = !item.imageRemoved || Boolean(item.image);
              const extraCount = item.additionalImages?.length || 0;
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-[#08122c] border border-[#1b3469] space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-24 h-16 rounded-xl bg-[#050c1e] border border-[#1b3469] overflow-hidden shrink-0 flex items-center justify-center relative">
                      {hasImg && item.image ? (
                        <img
                          src={getCleanImageUrl(item.image, 'transport')}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'transport')}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-rose-300 text-center px-1">
                          Photo Removed
                        </span>
                      )}
                      {extraCount > 0 && (
                        <span className="absolute bottom-1 right-1 text-[9px] font-bold bg-[#070e22]/90 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/40">
                          +{extraCount}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-[#d4af37]">{item.id}</span>
                        <h4 className="text-base font-bold text-white truncate">{item.title}</h4>
                        <p className="text-xs text-slate-400 truncate">{item.vehicleExamples}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-lg font-bold text-[#d4af37] font-mono tabular-nums block">
                          {formatSar(item.baseFareSar)}
                        </span>
                        <span className="text-xs text-emerald-400 font-mono font-bold tabular-nums block">
                          Agent Net: {formatSar(item.agentFareSar)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <span>Capacity: {item.capacity}</span>
                    <span>·</span>
                    <span>Luggage: {item.luggage}</span>
                  </div>

                  <div className="pt-2 border-t border-[#1b3469] flex items-center justify-between gap-2">
                    {hasImg && item.image ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateTransportPackages(
                            transportPackages.map((t) =>
                              t.id === item.id
                                ? { ...t, image: '', imageRemoved: true, imageCustom: true, additionalImages: [] }
                                : t
                            )
                          );
                          showToast(`Removed photo for ${item.title}`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Photo</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">No primary photo</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setEditingTransport(item)}
                      className="px-3 py-1.5 rounded-lg bg-[#142854] hover:bg-[#1a346e] text-[#f3e5ab] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Rates & Photos</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Transport Modal */}
      {editingTransport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-[#08122c] border-2 border-[#d4af37] rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar">
            <h3 className="text-lg font-bold text-white">Edit Transport: {editingTransport.title}</h3>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-bold">Display Title</label>
                <input
                  type="text"
                  value={editingTransport.title}
                  onChange={(e) => setEditingTransport({ ...editingTransport, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold">Vehicle Examples</label>
                <input
                  type="text"
                  value={editingTransport.vehicleExamples}
                  onChange={(e) => setEditingTransport({ ...editingTransport, vehicleExamples: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Retail Fare (SAR)</label>
                  <input
                    type="number"
                    value={editingTransport.baseFareSar}
                    onChange={(e) =>
                      setEditingTransport({ ...editingTransport, baseFareSar: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-emerald-400 font-bold">B2B Agent Net Fare (SAR)</label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingTransport({
                          ...editingTransport,
                          agentFareSar: Math.max(1, editingTransport.baseFareSar - 10),
                        })
                      }
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold underline cursor-pointer"
                    >
                      -10 SAR Rule
                    </button>
                  </div>
                  <input
                    type="number"
                    value={editingTransport.agentFareSar}
                    onChange={(e) =>
                      setEditingTransport({ ...editingTransport, agentFareSar: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-emerald-500/40 text-emerald-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Passenger Capacity</label>
                  <input
                    type="text"
                    value={editingTransport.capacity}
                    onChange={(e) => setEditingTransport({ ...editingTransport, capacity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Luggage Capacity</label>
                  <input
                    type="text"
                    value={editingTransport.luggage}
                    onChange={(e) => setEditingTransport({ ...editingTransport, luggage: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
              </div>

              <AdminImageManager
                title="Transport Photos (Change / Replace / Remove / Add Gallery)"
                primaryImage={editingTransport.image}
                imageRemoved={editingTransport.imageRemoved}
                additionalImages={editingTransport.additionalImages || []}
                defaultLibraryCategory="Transport Fleet"
                onChangePrimary={(img, removed) =>
                  setEditingTransport({
                    ...editingTransport,
                    image: img,
                    imageRemoved: removed,
                    imageCustom: true,
                  })
                }
                onChangeAdditional={(imgs) =>
                  setEditingTransport({
                    ...editingTransport,
                    additionalImages: imgs,
                  })
                }
              />

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => handleSaveTransport(editingTransport)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  Save Transport Rates & Photos
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTransport(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#142854] text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 3. VISA PROCESSING RATES SECTION */}
      {/* ==================================================== */}
      {activeSection === 'visas' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469]">
            <h3 className="text-base font-bold text-white">Saudi MOFA Visa Processing Tariffs</h3>
            <p className="text-xs text-slate-400">
              Edit application fees, turnaround times, and card images for Umrah 90-Days, Hajj, Tourist E-Visa, Family Visit, and Business Visa categories.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visaPackages.map((visa) => {
              const hasImg = !visa.imageRemoved && Boolean(visa.image);
              const extraCount = visa.additionalImages?.length || 0;
              return (
                <div
                  key={visa.id}
                  className="p-5 rounded-2xl bg-[#08122c] border border-[#1b3469] space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 rounded-xl bg-[#050c1e] border border-[#1b3469] overflow-hidden shrink-0 flex items-center justify-center relative">
                        {hasImg ? (
                          <img
                            src={getCleanImageUrl(visa.image, 'visa')}
                            alt={visa.type}
                            referrerPolicy="no-referrer"
                            onError={(e) => handleImageFallback(e, 'visa')}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[9px] font-bold text-rose-300 text-center px-1">
                            {visa.imageRemoved ? 'Removed' : 'Default'}
                          </span>
                        )}
                        {extraCount > 0 && (
                          <span className="absolute bottom-0.5 right-0.5 text-[8px] font-bold bg-[#070e22]/90 text-emerald-300 px-1 rounded">
                            +{extraCount}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-[#d4af37]">{visa.validity}</span>
                        <h4 className="text-base font-bold text-white">{visa.type}</h4>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300">{visa.description}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#050c1e] border border-[#162a54] text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Retail Fee:</span>
                      <span className="font-bold text-[#d4af37] font-mono tabular-nums">{formatSar(visa.retailPriceSar)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">B2B Agent Net Fee:</span>
                      <span className="font-bold text-emerald-400 font-mono tabular-nums">{formatSar(visa.agentPriceSar)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                      <span>Turnaround:</span>
                      <span className="text-white font-bold">{visa.turnaround || '24-48 Hours'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingVisa(visa)}
                      className="flex-1 py-1.5 rounded-lg bg-[#142854] hover:bg-[#1a346e] text-[#f3e5ab] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Tariff & Photos</span>
                    </button>
                    {hasImg && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateVisaPackages(
                            visaPackages.map((v) =>
                              v.id === visa.id
                                ? { ...v, image: '', imageRemoved: true, imageCustom: true, additionalImages: [] }
                                : v
                            )
                          );
                          showToast(`Removed photo for ${visa.type}`);
                        }}
                        title="Remove Visa Image"
                        className="p-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Visa Modal */}
      {editingVisa && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-[#08122c] border-2 border-[#d4af37] rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar">
            <h3 className="text-lg font-bold text-white">Edit Visa: {editingVisa.type}</h3>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Retail Fee (SAR)</label>
                  <input
                    type="number"
                    value={editingVisa.retailPriceSar}
                    onChange={(e) => setEditingVisa({ ...editingVisa, retailPriceSar: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-emerald-400 font-bold">B2B Agent Fee (SAR)</label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingVisa({
                          ...editingVisa,
                          agentPriceSar: Math.max(1, editingVisa.retailPriceSar - 10),
                        })
                      }
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold underline cursor-pointer"
                    >
                      -10 SAR Rule
                    </button>
                  </div>
                  <input
                    type="number"
                    value={editingVisa.agentPriceSar}
                    onChange={(e) => setEditingVisa({ ...editingVisa, agentPriceSar: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-emerald-500/40 text-emerald-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold">Processing Turnaround</label>
                <input
                  type="text"
                  value={editingVisa.turnaround || '24 - 48 Hours'}
                  onChange={(e) => setEditingVisa({ ...editingVisa, turnaround: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold">Visa Description</label>
                <textarea
                  rows={2}
                  value={editingVisa.description}
                  onChange={(e) => setEditingVisa({ ...editingVisa, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                />
              </div>

              <AdminImageManager
                title="Visa Card Photos (Change / Replace / Remove / Add Gallery)"
                primaryImage={editingVisa.image}
                imageRemoved={editingVisa.imageRemoved}
                additionalImages={editingVisa.additionalImages || []}
                defaultLibraryCategory="Tours & Visas"
                onChangePrimary={(img, removed) =>
                  setEditingVisa({
                    ...editingVisa,
                    image: img,
                    imageRemoved: removed,
                    imageCustom: true,
                  })
                }
                onChangeAdditional={(imgs) =>
                  setEditingVisa({
                    ...editingVisa,
                    additionalImages: imgs,
                  })
                }
              />

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSaveVisa(editingVisa)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  Save Visa Tariff & Photos
                </button>
                <button
                  type="button"
                  onClick={() => setEditingVisa(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#142854] text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 4. TOURS & VEHICLE VARIANTS SECTION */}
      {/* ==================================================== */}
      {activeSection === 'tours' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469]">
            <h3 className="text-base font-bold text-white">
              Heritage Tours & Vehicle Variant Rate List (Sedan, GMC Yukon, Coaster, Coach)
            </h3>
            <p className="text-xs text-slate-400">
              Edit rates by vehicle category, replace/remove photos, and add gallery images for every guided tour.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {toursPackages.map((tour) => {
              const vars = tour.vehicleVariants || {
                sedan: tour.priceSar,
                gmc: tour.priceSar + 200,
                coaster: tour.priceSar + 500,
                coach: tour.priceSar + 1200,
                agentSedan: tour.agentRateSar,
                agentGmc: tour.agentRateSar + 180,
                agentCoaster: tour.agentRateSar + 440,
                agentCoach: tour.agentRateSar + 1050,
              };
              const hasImg = !tour.imageRemoved && Boolean(tour.image);
              const extraCount = tour.additionalImages?.length || 0;

              return (
                <div
                  key={tour.id}
                  className="p-5 rounded-2xl bg-[#08122c] border border-[#1b3469] space-y-3.5"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-24 h-16 rounded-xl bg-[#050c1e] border border-[#1b3469] overflow-hidden shrink-0 flex items-center justify-center relative">
                      {hasImg ? (
                        <img
                          src={getCleanImageUrl(tour.image, 'tours')}
                          alt={tour.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'tours')}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-rose-300 text-center px-1">
                          Photo Removed
                        </span>
                      )}
                      {extraCount > 0 && (
                        <span className="absolute bottom-1 right-1 text-[9px] font-bold bg-[#070e22]/90 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/40">
                          +{extraCount}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-[#d4af37]">{tour.region}</span>
                        <h4 className="text-base font-bold text-white truncate">{tour.title}</h4>
                        <p className="text-xs text-[#d4af37] truncate">{tour.arabicTitle}</p>
                      </div>
                      <span className="text-xs text-slate-400 font-mono shrink-0">{tour.duration}</span>
                    </div>
                  </div>

                  {/* Vehicle Variants Matrix for this Tour */}
                  <div className="p-3 rounded-xl bg-[#050c1e] border border-[#162a54] space-y-2 text-xs">
                    <p className="text-[10px] font-bold uppercase text-slate-300">Vehicle Category Rates (SAR):</p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="bg-[#08122c] p-2 rounded text-center">
                        <span className="text-[10px] text-slate-400 block">Sedan Taxi</span>
                        <span className="font-bold text-[#d4af37] font-mono tabular-nums">{vars.sedan}</span>
                        <span className="text-[9px] text-emerald-400 font-mono block tabular-nums">B2B: {vars.agentSedan}</span>
                      </div>
                      <div className="bg-[#08122c] p-2 rounded text-center">
                        <span className="text-[10px] text-slate-400 block">GMC Yukon XL</span>
                        <span className="font-bold text-[#d4af37] font-mono tabular-nums">{vars.gmc}</span>
                        <span className="text-[9px] text-emerald-400 font-mono block tabular-nums">B2B: {vars.agentGmc}</span>
                      </div>
                      <div className="bg-[#08122c] p-2 rounded text-center">
                        <span className="text-[10px] text-slate-400 block">Coaster 22-Seat</span>
                        <span className="font-bold text-[#d4af37] font-mono tabular-nums">{vars.coaster}</span>
                        <span className="text-[9px] text-emerald-400 font-mono block tabular-nums">B2B: {vars.agentCoaster}</span>
                      </div>
                      <div className="bg-[#08122c] p-2 rounded text-center">
                        <span className="text-[10px] text-slate-400 block">49-Seat Coach</span>
                        <span className="font-bold text-[#d4af37] font-mono tabular-nums">{vars.coach}</span>
                        <span className="text-[9px] text-emerald-400 font-mono block tabular-nums">B2B: {vars.agentCoach}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {hasImg ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateToursPackages(
                            toursPackages.map((t) =>
                              t.id === tour.id
                                ? { ...t, image: '', imageRemoved: true, imageCustom: true, additionalImages: [] }
                                : t
                            )
                          );
                          showToast(`Removed photo for ${tour.title}`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Photo</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">No primary photo</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setEditingTour(tour)}
                      className="px-3 py-1.5 rounded-lg bg-[#142854] hover:bg-[#1a346e] text-[#f3e5ab] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Rates & Photos</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Tour & Vehicle Variants Modal */}
      {editingTour && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-[#08122c] border-2 border-[#d4af37] rounded-3xl p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar">
            <h3 className="text-lg font-bold text-white">Edit Tour Rates & Photos: {editingTour.title}</h3>
            
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Tour Title</label>
                  <input
                    type="text"
                    value={editingTour.title}
                    onChange={(e) => setEditingTour({ ...editingTour, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Duration</label>
                  <input
                    type="text"
                    value={editingTour.duration}
                    onChange={(e) => setEditingTour({ ...editingTour, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#050c1e] border border-[#1b3469]">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Base Retail Tour Price (SAR)</label>
                  <input
                    type="number"
                    value={editingTour.priceSar}
                    onChange={(e) => setEditingTour({ ...editingTour, priceSar: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#08122c] border border-[#1b3469] text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-emerald-400 font-bold">Base B2B Agent Rate (SAR)</label>
                    <button
                      type="button"
                      onClick={() => {
                        const baseRetail = editingTour.priceSar;
                        const v = editingTour.vehicleVariants;
                        setEditingTour({
                          ...editingTour,
                          agentRateSar: Math.max(1, baseRetail - 10),
                          vehicleVariants: v
                            ? {
                                ...v,
                                agentSedan: Math.max(1, (v.sedan || baseRetail) - 10),
                                agentGmc: Math.max(1, (v.gmc || baseRetail + 200) - 10),
                                agentCoaster: Math.max(1, (v.coaster || baseRetail + 500) - 10),
                                agentCoach: Math.max(1, (v.coach || baseRetail + 1200) - 10),
                              }
                            : undefined,
                        });
                      }}
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold underline cursor-pointer"
                    >
                      -10 SAR Rule (All Vehicles)
                    </button>
                  </div>
                  <input
                    type="number"
                    value={editingTour.agentRateSar}
                    onChange={(e) => setEditingTour({ ...editingTour, agentRateSar: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-[#08122c] border border-emerald-500/40 text-emerald-300 font-mono font-bold"
                  />
                </div>
              </div>

              {/* Vehicle Category Rates for this Tour */}
              <div className="space-y-2 p-3 rounded-xl bg-[#050c1e] border border-[#1b3469]">
                <p className="font-bold text-[#d4af37] uppercase text-[10px] tracking-wider">
                  Vehicle Category Tour Rates (Retail & B2B Agent Net)
                </p>

                <div className="space-y-2">
                  {/* Sedan */}
                  <div className="grid grid-cols-2 gap-2 bg-[#08122c] p-2 rounded-lg">
                    <div>
                      <label className="text-[10px] text-slate-300 block">Sedan Taxi Retail (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.sedan || editingTour.priceSar}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              sedan: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-emerald-400 block">Sedan B2B Agent Net (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.agentSedan || editingTour.agentRateSar}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              agentSedan: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-emerald-300 font-mono"
                      />
                    </div>
                  </div>

                  {/* GMC Yukon XL */}
                  <div className="grid grid-cols-2 gap-2 bg-[#08122c] p-2 rounded-lg">
                    <div>
                      <label className="text-[10px] text-slate-300 block">GMC Yukon XL SUV Retail (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.gmc || (editingTour.priceSar + 200)}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              gmc: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-emerald-400 block">GMC Yukon B2B Agent Net (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.agentGmc || (editingTour.agentRateSar + 180)}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              agentGmc: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-emerald-300 font-mono"
                      />
                    </div>
                  </div>

                  {/* Coaster */}
                  <div className="grid grid-cols-2 gap-2 bg-[#08122c] p-2 rounded-lg">
                    <div>
                      <label className="text-[10px] text-slate-300 block">Toyota Coaster 22-Seat Retail (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.coaster || (editingTour.priceSar + 500)}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              coaster: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-emerald-400 block">Coaster B2B Agent Net (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.agentCoaster || (editingTour.agentRateSar + 440)}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              agentCoaster: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-emerald-300 font-mono"
                      />
                    </div>
                  </div>

                  {/* Coach */}
                  <div className="grid grid-cols-2 gap-2 bg-[#08122c] p-2 rounded-lg">
                    <div>
                      <label className="text-[10px] text-slate-300 block">VIP 49-Seater Coach Retail (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.coach || (editingTour.priceSar + 1200)}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              coach: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-emerald-400 block">Coach B2B Agent Net (SAR)</label>
                      <input
                        type="number"
                        value={editingTour.vehicleVariants?.agentCoach || (editingTour.agentRateSar + 1050)}
                        onChange={(e) =>
                          setEditingTour({
                            ...editingTour,
                            vehicleVariants: {
                              ...(editingTour.vehicleVariants || {} as any),
                              agentCoach: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full p-1.5 rounded bg-[#050c1e] text-emerald-300 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <AdminImageManager
                title="Tour Photos (Change / Replace / Remove / Add Gallery)"
                primaryImage={editingTour.image}
                imageRemoved={editingTour.imageRemoved}
                additionalImages={editingTour.additionalImages || []}
                defaultLibraryCategory="Tours & Visas"
                onChangePrimary={(img, removed) =>
                  setEditingTour({
                    ...editingTour,
                    image: img,
                    imageRemoved: removed,
                    imageCustom: true,
                  })
                }
                onChangeAdditional={(imgs) =>
                  setEditingTour({
                    ...editingTour,
                    additionalImages: imgs,
                  })
                }
              />

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSaveTour(editingTour)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  Save Tour Rates & Photos
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTour(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#142854] text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 5. UMRAH GROUND PACKAGES SECTION */}
      {/* ==================================================== */}
      {activeSection === 'packages' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469]">
            <h3 className="text-base font-bold text-white">All-Inclusive Umrah Ground Packages</h3>
            <p className="text-xs text-slate-400">
              Manage complete ground packages, replace/remove photos, add gallery images, and adjust pilgrim & B2B rates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {umrahPackages.map((pkg) => {
              const hasImg = !pkg.imageRemoved && Boolean(pkg.image);
              const extraCount = pkg.additionalImages?.length || 0;
              return (
                <div
                  key={pkg.id}
                  className="p-5 rounded-2xl bg-[#08122c] border border-[#1b3469] space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="h-28 w-full rounded-xl bg-[#050c1e] border border-[#1b3469] overflow-hidden flex items-center justify-center relative">
                      {hasImg ? (
                        <img
                          src={getCleanImageUrl(pkg.image, 'makkah')}
                          alt={pkg.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'makkah')}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] font-bold text-rose-300">
                          {pkg.imageRemoved ? 'Photo Removed' : 'No Photo'}
                        </span>
                      )}
                      {extraCount > 0 && (
                        <span className="absolute bottom-1.5 right-1.5 text-[9px] font-bold bg-[#070e22]/90 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/40">
                          +{extraCount} Gallery
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase text-[#d4af37]">{pkg.duration}</span>
                      <h4 className="text-base font-bold text-white">{pkg.title}</h4>
                      <p className="text-xs text-[#d4af37]">{pkg.arabicTitle}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#050c1e] border border-[#162a54] text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Pilgrim Retail SAR:</span>
                      <span className="font-bold text-[#d4af37] font-mono tabular-nums">{formatSar(pkg.retailPriceSar)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">B2B Agent Net SAR:</span>
                      <span className="font-bold text-emerald-400 font-mono tabular-nums">{formatSar(pkg.agentPriceSar)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPackage(pkg)}
                      className="flex-1 py-1.5 rounded-lg bg-[#142854] hover:bg-[#1a346e] text-[#f3e5ab] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Rates & Photos</span>
                    </button>
                    {hasImg && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateUmrahPackages(
                            umrahPackages.map((p) =>
                              p.id === pkg.id
                                ? { ...p, image: '', imageRemoved: true, imageCustom: true, additionalImages: [] }
                                : p
                            )
                          );
                          showToast(`Removed photo for ${pkg.title}`);
                        }}
                        title="Remove Package Image"
                        className="p-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-500/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Umrah Package Modal */}
      {editingPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-xl bg-[#08122c] border-2 border-[#d4af37] rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar">
            <h3 className="text-lg font-bold text-white">Edit Package: {editingPackage.title}</h3>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Package Title</label>
                  <input
                    type="text"
                    value={editingPackage.title}
                    onChange={(e) => setEditingPackage({ ...editingPackage, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Arabic Title</label>
                  <input
                    type="text"
                    value={editingPackage.arabicTitle}
                    onChange={(e) => setEditingPackage({ ...editingPackage, arabicTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold">Retail Rate (SAR / Pilgrim)</label>
                  <input
                    type="number"
                    value={editingPackage.retailPriceSar}
                    onChange={(e) =>
                      setEditingPackage({ ...editingPackage, retailPriceSar: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-emerald-400 font-bold">B2B Agent Net Rate (SAR)</label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingPackage({
                          ...editingPackage,
                          agentPriceSar: Math.max(1, editingPackage.retailPriceSar - 10),
                        })
                      }
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold underline cursor-pointer"
                    >
                      -10 SAR Rule
                    </button>
                  </div>
                  <input
                    type="number"
                    value={editingPackage.agentPriceSar}
                    onChange={(e) =>
                      setEditingPackage({ ...editingPackage, agentPriceSar: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-emerald-500/40 text-emerald-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-300 font-bold">Duration Tag</label>
                <input
                  type="text"
                  value={editingPackage.duration}
                  onChange={(e) => setEditingPackage({ ...editingPackage, duration: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                />
              </div>

              <AdminImageManager
                title="Umrah Package Photos (Change / Replace / Remove / Add Gallery)"
                primaryImage={editingPackage.image}
                imageRemoved={editingPackage.imageRemoved}
                additionalImages={editingPackage.additionalImages || []}
                defaultLibraryCategory="Makkah Haram"
                onChangePrimary={(img, removed) =>
                  setEditingPackage({
                    ...editingPackage,
                    image: img,
                    imageRemoved: removed,
                    imageCustom: true,
                  })
                }
                onChangeAdditional={(imgs) =>
                  setEditingPackage({
                    ...editingPackage,
                    additionalImages: imgs,
                  })
                }
              />

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSavePackage(editingPackage)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                >
                  Save Package Rates & Photos
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPackage(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#142854] text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* 6. HUBS, PLACES & OPERATIONS DIRECTORY MANAGEMENT */}
      {/* ==================================================== */}
      {activeSection === 'staff' && (
        <div className="space-y-5">
          {/* Sub-tab Navigation between Hubs & Staff */}
          <div className="flex items-center justify-between flex-wrap gap-3 p-3 rounded-2xl bg-[#08122c] border border-[#1b3469]">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold">Directory Category:</span>
              <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162]">
                <button
                  type="button"
                  onClick={() => setStaffDirectoryMode('hubs')}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    staffDirectoryMode === 'hubs'
                      ? 'bg-gradient-to-r from-amber-500 to-[#d4af37] text-[#070e22] shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Ground Hubs & Places ({branchHubs.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStaffDirectoryMode('staff')}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    staffDirectoryMode === 'staff'
                      ? 'bg-gradient-to-r from-amber-500 to-[#d4af37] text-[#070e22] shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Staff & Field Personnel ({staffList.length})</span>
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              {staffDirectoryMode === 'hubs' ? (
                <span>All regional hubs, places, phone & official email contacts can be edited or deleted</span>
              ) : (
                <span>All personnel, managers, phone numbers, and emails can be edited or deleted</span>
              )}
            </div>
          </div>

          {/* ========================================== */}
          {/* 6A. HUBS & OPERATIONAL DESKS SUB-VIEW */}
          {/* ========================================== */}
          {staffDirectoryMode === 'hubs' && (
            <div className="space-y-5">
              {/* Controls Bar for Hubs */}
              <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162]">
                    {(['All', 'Makkah', 'Madinah', 'Jeddah', 'Taif'] as const).map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedHubCity(city)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                          selectedHubCity === city
                            ? 'bg-[#d4af37] text-[#070e22]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchHub}
                      onChange={(e) => setSearchHub(e.target.value)}
                      placeholder="Search hub, place, manager, or email..."
                      className="pl-8 pr-3 py-1.5 rounded-xl bg-[#050c1e] border border-[#1a3162] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => hubFileInputRef.current?.click()}
                    title="Import JSON file of regional hubs & desks"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#132a5a] hover:bg-[#1a3978] text-[#f3e5ab] font-bold text-xs border border-[#2b4d96] transition-colors shadow"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>Upload Hubs (JSON)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportHubsJson}
                    title="Export regional hubs list as JSON"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0e2148] hover:bg-[#153069] text-slate-200 font-bold text-xs border border-[#1b3469] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export JSON</span>
                  </button>

                  <button
                    type="button"
                    onClick={openNewHubModal}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-slate-950 font-bold text-xs shadow-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Ground Hub / Place</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetHubsToDefault}
                    title="Reset to default company operational hubs"
                    className="p-2 rounded-xl bg-[#050c1e] hover:bg-[#102046] text-slate-400 hover:text-white border border-[#1a3162]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Notice Banner */}
              <div className="p-3.5 rounded-xl bg-[#091739] border border-[#1e3c78] flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0" />
                  <span>
                    <strong>Regional Operational Hubs & Desks:</strong> Add, edit, or remove dispatch stations, Haramain train meet points, airport logistics desks, and ground desks. All names, mobile numbers, WhatsApp lines, and official emails can be modified anytime.
                  </span>
                </div>
                <span className="text-amber-400 font-mono font-bold whitespace-nowrap ml-2">
                  {branchHubs.length} Configured Hubs
                </span>
              </div>

              {/* Hubs Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {branchHubs
                  .filter((hub) => {
                    if (selectedHubCity !== 'All' && hub.city.toLowerCase() !== selectedHubCity.toLowerCase()) {
                      return false;
                    }
                    if (searchHub) {
                      const query = searchHub.toLowerCase();
                      return (
                        hub.titleEn.toLowerCase().includes(query) ||
                        hub.titleAr.toLowerCase().includes(query) ||
                        hub.locationEn.toLowerCase().includes(query) ||
                        hub.leadName.toLowerCase().includes(query) ||
                        hub.email.toLowerCase().includes(query) ||
                        hub.phone.includes(query)
                      );
                    }
                    return true;
                  })
                  .map((hub) => (
                    <div
                      key={hub.id}
                      className="p-5 rounded-2xl bg-[#071129] border border-[#1b3469] hover:border-[#d4af37] transition-all space-y-4 flex flex-col justify-between shadow-lg"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1">
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#142956] text-[#f3e5ab] border border-[#234589]">
                              {hub.city} Desk
                            </span>
                            <h4 className="text-sm font-bold text-white line-clamp-1">
                              {hub.titleEn}
                            </h4>
                            <p className="text-xs text-[#d4af37] font-arabic font-semibold" dir="rtl">
                              {hub.titleAr}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditHub(hub)}
                              className="p-1.5 rounded-lg bg-[#142854] hover:bg-[#1f3e82] text-slate-300 hover:text-white transition-colors"
                              title="Edit Hub Details"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteHub(hub.id, hub.titleEn)}
                              className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 hover:text-white transition-colors"
                              title="Delete Hub"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Location address */}
                        <div className="p-2.5 rounded-xl bg-[#050c1e] border border-[#132854] space-y-1 text-xs">
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                            <span className="text-[11px] leading-tight text-slate-200">{hub.locationEn}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-arabic text-right leading-tight" dir="rtl">
                            {hub.locationAr}
                          </p>
                        </div>

                        {/* Operations Lead */}
                        <div className="p-2.5 rounded-xl bg-[#091636] border border-[#1c3a72] space-y-1">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            Operations Lead / Desk Manager
                          </div>
                          <div className="text-xs font-bold text-white">
                            {hub.leadName}
                          </div>
                          <div className="text-[11px] text-amber-300">
                            {hub.leadRoleEn}
                          </div>
                          <div className="text-[10px] text-slate-400 font-arabic text-right" dir="rtl">
                            {hub.leadRoleAr}
                          </div>
                        </div>

                        {/* Direct Contacts: Phone & Email */}
                        <div className="pt-2 border-t border-[#132854] space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                              <Phone className="w-3 h-3 text-[#d4af37]" />
                              <span>Mobile / Phone:</span>
                            </span>
                            <a
                              href={`tel:${hub.phone}`}
                              className="font-mono text-slate-200 hover:text-white hover:underline text-[11px]"
                            >
                              {hub.phone}
                            </a>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                              <Mail className="w-3 h-3 text-[#d4af37]" />
                              <span>Official Email:</span>
                            </span>
                            <a
                              href={`mailto:${hub.email}`}
                              className="font-mono text-emerald-300 hover:text-emerald-200 hover:underline text-[11px] truncate max-w-[170px]"
                            >
                              {hub.email}
                            </a>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3 h-3 text-[#d4af37]" />
                              <span>Operating Hours:</span>
                            </span>
                            <span className="text-slate-300 text-[10px]">{hub.hoursEn}</span>
                          </div>
                        </div>
                      </div>

                      {/* WhatsApp Hotline */}
                      <a
                        href={`https://wa.me/${hub.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                          `*NAJMAT SAFAR SERVICE COMPANY (شركة نجمة سفر للخدمات)*\n` +
                          `Assalam-o-Alaikum ${hub.leadName},\n` +
                          `Inquiry regarding ${hub.titleEn} operations and pilgrim coordination.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-3 rounded-xl bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow border border-emerald-400/30"
                      >
                        <span>Connect on WhatsApp</span>
                        <span className="font-mono text-[10px] text-emerald-200">({hub.whatsapp})</span>
                      </a>
                    </div>
                  ))}
              </div>

              {/* Add / Edit Hub Modal */}
              {(editingHub || isNewHubModal) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                  <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingHub(null);
                        setIsNewHubModal(false);
                      }}
                      className="absolute top-4 right-4 text-slate-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-2 pb-3 border-b border-[#1b3469]">
                      <MapPin className="w-5 h-5 text-[#d4af37]" />
                      <h3 className="text-base font-bold text-white">
                        {editingHub ? `Edit Hub · ${editingHub.titleEn}` : 'Add New Ground Hub or Place'}
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      {/* Title EN & AR */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Hub / Desk Title (English) *</label>
                          <input
                            type="text"
                            value={hubTitleEn}
                            onChange={(e) => setHubTitleEn(e.target.value)}
                            placeholder="e.g. Makkah Clock Tower Desk"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Hub / Desk Title (Arabic)</label>
                          <input
                            type="text"
                            value={hubTitleAr}
                            onChange={(e) => setHubTitleAr(e.target.value)}
                            placeholder="e.g. مكتب أبراج الساعة بمكة المكرمة"
                            dir="rtl"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-arabic"
                          />
                        </div>
                      </div>

                      {/* City & Address */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">City / Location</label>
                          <select
                            value={hubCity}
                            onChange={(e) => setHubCity(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                          >
                            <option value="Makkah">Makkah</option>
                            <option value="Madinah">Madinah</option>
                            <option value="Jeddah">Jeddah</option>
                            <option value="Taif">Taif</option>
                            <option value="Riyadh">Riyadh</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-slate-300 font-bold">Physical Location (English)</label>
                          <input
                            type="text"
                            value={hubLocationEn}
                            onChange={(e) => setHubLocationEn(e.target.value)}
                            placeholder="e.g. Ibrahim Al Khalil Road, Ground Floor, Near Gate 79"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-slate-300 font-bold">Physical Location (Arabic)</label>
                        <input
                          type="text"
                          value={hubLocationAr}
                          onChange={(e) => setHubLocationAr(e.target.value)}
                          placeholder="e.g. طريق إبراهيم الخليل، الدور الأرضي، بالقرب من بوابة 79"
                          dir="rtl"
                          className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-arabic"
                        />
                      </div>

                      {/* Operations Lead / Manager */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Lead Manager Name *</label>
                          <input
                            type="text"
                            value={hubLeadName}
                            onChange={(e) => setHubLeadName(e.target.value)}
                            placeholder="e.g. Brother Tariq Al-Makki"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Role Title (English)</label>
                          <input
                            type="text"
                            value={hubLeadRoleEn}
                            onChange={(e) => setHubLeadRoleEn(e.target.value)}
                            placeholder="e.g. Haram Arrival Protocol Lead"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Role Title (Arabic)</label>
                          <input
                            type="text"
                            value={hubLeadRoleAr}
                            onChange={(e) => setHubLeadRoleAr(e.target.value)}
                            placeholder="e.g. مشرف استقبال الحرم"
                            dir="rtl"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-arabic"
                          />
                        </div>
                      </div>

                      {/* Phone, WhatsApp, and Official Email */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Mobile / Phone Number</label>
                          <input
                            type="text"
                            value={hubPhone}
                            onChange={(e) => setHubPhone(e.target.value)}
                            placeholder="+966 54 889 1234"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">WhatsApp Hotline Number</label>
                          <input
                            type="text"
                            value={hubWhatsapp}
                            onChange={(e) => setHubWhatsapp(e.target.value)}
                            placeholder="+966 54 889 1234"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Official Hub Email *</label>
                          <input
                            type="email"
                            value={hubEmail}
                            onChange={(e) => setHubEmail(e.target.value)}
                            placeholder="makkah.ops@najmatsafar.com"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                          />
                        </div>
                      </div>

                      {/* Operating Hours */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Operating Hours (English)</label>
                          <input
                            type="text"
                            value={hubHoursEn}
                            onChange={(e) => setHubHoursEn(e.target.value)}
                            placeholder="e.g. 24/7 Continuous Operations"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Operating Hours (Arabic)</label>
                          <input
                            type="text"
                            value={hubHoursAr}
                            onChange={(e) => setHubHoursAr(e.target.value)}
                            placeholder="e.g. خدمة مستمرة 24 ساعة طوال موسم العمرة"
                            dir="rtl"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-arabic"
                          />
                        </div>
                      </div>

                      {/* Services & Features */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Key Features (English, comma-separated)</label>
                          <input
                            type="text"
                            value={hubFeaturesEn}
                            onChange={(e) => setHubFeaturesEn(e.target.value)}
                            placeholder="Luggage storage, Wheelchair assistance, Shuttle dispatch"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-slate-300 font-bold">Key Features (Arabic, comma-separated)</label>
                          <input
                            type="text"
                            value={hubFeaturesAr}
                            onChange={(e) => setHubFeaturesAr(e.target.value)}
                            placeholder="تنسيق استلام الأمتعة، كراسي متحركة، تنظيم الحافلات"
                            dir="rtl"
                            className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-arabic"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-3">
                        <button
                          type="button"
                          onClick={handleSaveHub}
                          className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-[#d4af37] hover:brightness-110 text-slate-950 font-bold"
                        >
                          {editingHub ? 'Save Hub Changes' : 'Create Ground Hub'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingHub(null);
                            setIsNewHubModal(false);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-[#142854] text-slate-300 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================== */}
          {/* 6B. STAFF & FIELD PERSONNEL SUB-VIEW */}
          {/* ========================================== */}
          {staffDirectoryMode === 'staff' && (
            <div className="space-y-5">
              {/* Controls Bar */}
              <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162]">
                    {(['All', 'Makkah', 'Madinah', 'Jeddah', 'Head Office'] as const).map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => setSelectedStaffCity(city)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                          selectedStaffCity === city
                            ? 'bg-[#d4af37] text-[#070e22]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchStaff}
                  onChange={(e) => setSearchStaff(e.target.value)}
                  placeholder="Search staff name or role..."
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-[#050c1e] border border-[#1a3162] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Upload Staff File button */}
              <button
                type="button"
                onClick={() => staffFileInputRef.current?.click()}
                title="Import your own custom JSON file with managers and employee details for Makkah, Madinah, etc."
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#132a5a] hover:bg-[#1a3978] text-[#f3e5ab] font-bold text-xs border border-[#2b4d96] transition-colors shadow"
              >
                <Upload className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>Upload Staff File (JSON)</span>
              </button>

              {/* Export Staff File button */}
              <button
                type="button"
                onClick={handleExportStaffJson}
                title="Export current staff list as JSON file"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0e2148] hover:bg-[#153069] text-slate-200 font-bold text-xs border border-[#1b3469] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={openNewStaffModal}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-bold text-xs shadow-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Team Member</span>
              </button>

              <button
                type="button"
                onClick={handleResetStaffToDefault}
                title="Reset to default company directory"
                className="p-2 rounded-xl bg-[#050c1e] hover:bg-[#102046] text-slate-400 hover:text-white border border-[#1a3162]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Notice about custom staff upload */}
          <div className="p-3.5 rounded-xl bg-[#091739] border border-[#1e3c78] flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span>
                <strong>Operations & Field Staff:</strong> Manage your Makkah & Madinah ground personnel, airport meet & greet teams, dispatchers, and guides. You can edit any details or upload your own custom staff file anytime.
              </span>
            </div>
            <span className="text-emerald-400 font-mono font-bold whitespace-nowrap ml-2">
              {staffList.length} Active Records
            </span>
          </div>

          {/* Staff Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {staffList
              .filter((s) => {
                const matchCity = selectedStaffCity === 'All' || s.city === selectedStaffCity;
                const matchSearch =
                  !searchStaff ||
                  s.name.toLowerCase().includes(searchStaff.toLowerCase()) ||
                  (s.arabicName && s.arabicName.includes(searchStaff)) ||
                  s.role.toLowerCase().includes(searchStaff.toLowerCase()) ||
                  s.department.toLowerCase().includes(searchStaff.toLowerCase());
                return matchCity && matchSearch;
              })
              .map((staff) => (
                <div
                  key={staff.id}
                  className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469] hover:border-[#d4af37]/60 transition-all space-y-3 relative group shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#142854] text-[#d4af37] border border-[#234283]">
                          📍 {staff.city}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
                          {staff.status}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300">
                          {staff.department}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1.5">
                        {staff.name}
                      </h4>
                      {staff.arabicName && (
                        <p className="text-xs text-[#d4af37] font-arabic font-semibold mt-0.5">
                          {staff.arabicName}
                        </p>
                      )}
                      <p className="text-xs text-slate-300 mt-1">
                        {staff.role}
                      </p>
                      {staff.arabicRole && (
                        <p className="text-[11px] text-slate-400 font-arabic">
                          {staff.arabicRole}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditStaff(staff)}
                        className="p-1.5 rounded-lg bg-[#142854] hover:bg-[#1f3e82] text-slate-300 hover:text-white"
                        title="Edit Details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStaff(staff.id, staff.name)}
                        className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 hover:text-white"
                        title="Delete Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Direct Contact Bar */}
                  <div className="pt-2 border-t border-[#152a55] space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-300">
                      <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                        <Phone className="w-3 h-3 text-[#d4af37]" />
                        <span>Phone:</span>
                      </span>
                      <a
                        href={`tel:${staff.phone}`}
                        className="font-mono text-slate-200 hover:text-white hover:underline text-[11px]"
                      >
                        {staff.phone}
                      </a>
                    </div>

                    <div className="flex items-center justify-between text-slate-300">
                      <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                        <Mail className="w-3 h-3 text-[#d4af37]" />
                        <span>Email:</span>
                      </span>
                      <a
                        href={`mailto:${staff.email}`}
                        className="font-mono text-slate-300 hover:text-white hover:underline text-[10px] truncate max-w-[170px]"
                      >
                        {staff.email}
                      </a>
                    </div>
                  </div>

                  {/* WhatsApp Action Button */}
                  <a
                    href={`https://wa.me/${staff.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                      `*NAJMAT SAFAR SERVICE COMPANY (شركة نجمة سفر للخدمات)*\n` +
                      `Assalam-o-Alaikum ${staff.name},\n` +
                      `Inquiry from Central Management / Operations Desk regarding Makkah & Madinah Pilgrim Dispatch.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600/80 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow border border-emerald-400/30"
                  >
                    <span>Connect on WhatsApp</span>
                    <span className="font-mono text-[10px] text-emerald-200">({staff.whatsapp})</span>
                  </a>
                </div>
              ))}
          </div>

          {/* Add / Edit Staff Modal */}
          {(editingStaff || isNewStaffModal) && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
              <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    setEditingStaff(null);
                    setIsNewStaffModal(false);
                  }}
                  className="absolute top-4 right-4 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2 pb-3 border-b border-[#1b3469]">
                  <Users className="w-5 h-5 text-[#d4af37]" />
                  <h3 className="text-base font-bold text-white">
                    {editingStaff ? `Edit Staff Member · ${editingStaff.name}` : 'Add New Staff Member'}
                  </h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Full Name (English)</label>
                      <input
                        type="text"
                        value={staffFormName}
                        onChange={(e) => setStaffFormName(e.target.value)}
                        placeholder="e.g. Brother M Sheraz Ahmad"
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Name (Arabic)</label>
                      <input
                        type="text"
                        value={staffFormArabicName}
                        onChange={(e) => setStaffFormArabicName(e.target.value)}
                        placeholder="e.g. محمد شيراز أحمد"
                        dir="rtl"
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-arabic"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Role / Job Title</label>
                      <input
                        type="text"
                        value={staffFormRole}
                        onChange={(e) => setStaffFormRole(e.target.value)}
                        placeholder="e.g. Reservations Manager"
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Role (Arabic)</label>
                      <input
                        type="text"
                        value={staffFormArabicRole}
                        onChange={(e) => setStaffFormArabicRole(e.target.value)}
                        placeholder="e.g. مدير الحجوزات والفنادق"
                        dir="rtl"
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-arabic"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">City Location</label>
                      <select
                        value={staffFormCity}
                        onChange={(e) => setStaffFormCity(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                      >
                        <option value="Makkah">Makkah</option>
                        <option value="Madinah">Madinah</option>
                        <option value="Jeddah">Jeddah</option>
                        <option value="Head Office">Head Office</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Department</label>
                      <select
                        value={staffFormDepartment}
                        onChange={(e) => setStaffFormDepartment(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                      >
                        <option value="Reservations">Reservations</option>
                        <option value="Management">Management</option>
                        <option value="Operations">Operations</option>
                        <option value="Fleet & Logistics">Fleet & Logistics</option>
                        <option value="Ziyarat Guide">Ziyarat Guide</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Duty Status</label>
                      <select
                        value={staffFormStatus}
                        onChange={(e) => setStaffFormStatus(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white"
                      >
                        <option value="Active on Duty">Active on Duty</option>
                        <option value="On Standby">On Standby</option>
                        <option value="On Leave">On Leave</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Phone Number</label>
                      <input
                        type="text"
                        value={staffFormPhone}
                        onChange={(e) => setStaffFormPhone(e.target.value)}
                        placeholder="+966 51 056 4438"
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">WhatsApp Number</label>
                      <input
                        type="text"
                        value={staffFormWhatsapp}
                        onChange={(e) => setStaffFormWhatsapp(e.target.value)}
                        placeholder="+92 329 4457498"
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-300 font-bold">Official Email</label>
                      <input
                        type="email"
                        value={staffFormEmail}
                        onChange={(e) => setStaffFormEmail(e.target.value)}
                        placeholder="staff@najmatsafar.com"
                        className="w-full px-3 py-2 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-3">
                    <button
                      type="button"
                      onClick={handleSaveStaff}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-bold"
                    >
                      {editingStaff ? 'Save Changes' : 'Add Team Member'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStaff(null);
                        setIsNewStaffModal(false);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#142854] text-slate-300 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
            </div>
          )}
        </div>
      )}

      {/* ==================================================== */}
      {/* 7. BOOKINGS MASTER LOG DB MANAGEMENT */}
      {/* ==================================================== */}
      {activeSection === 'masterlog' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#08122c] border border-[#1b3469] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white">Bookings Master Log Database</h3>
              <p className="text-xs text-slate-400">
                Restricted admin access to all pilgrim bookings, B2B wholesale vouchers, payment methods, and statuses.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={logFilterStatus}
                onChange={(e) => setLogFilterStatus(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white text-xs"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <input
                type="text"
                placeholder="Search bookings..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#050c1e] border border-[#1b3469] text-white text-xs"
              />
            </div>
          </div>

          {/* Bookings Table */}
          <div className="rounded-2xl bg-[#08122c] border border-[#1b3469] overflow-hidden shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#050c1e] text-slate-400 font-bold uppercase text-[10px] border-b border-[#1b3469]">
                <tr>
                  <th className="p-3">Ref ID</th>
                  <th className="p-3">Client / Agency</th>
                  <th className="p-3">Service & Summary</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#16274e] text-slate-200">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#0c1a3b]/60 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#f3e5ab] whitespace-nowrap">{b.id}</td>
                    <td className="p-3">
                      <p className="font-bold text-white">{b.clientName}</p>
                      <p className="text-[11px] text-slate-400">{b.whatsappNumber}</p>
                      {b.agentAgencyName && (
                        <span className="text-[10px] text-emerald-400 font-semibold block">
                          Agency: {b.agentAgencyName}
                        </span>
                      )}
                    </td>
                    <td className="p-3 max-w-xs">
                      <span className="text-[10px] font-bold uppercase text-[#d4af37] block">
                        {b.category} · {b.portalType}
                      </span>
                      <p className="truncate text-slate-300">{b.summary}</p>
                    </td>
                    <td className="p-3 font-mono font-bold text-[#d4af37] whitespace-nowrap">
                      {formatSar(b.estimatedPriceSar)}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#142854] text-[#f3e5ab] border border-[#2b4c92] block w-fit">
                        {b.paymentMethod || 'Direct Contact'}
                      </span>
                      {b.paymentReference && (
                        <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                          {b.paymentReference}
                        </span>
                      )}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <select
                        value={b.status}
                        onChange={(e) => handleUpdateBookingStatus(b.id, e.target.value as BookingStatus)}
                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border bg-[#050c1e] ${
                          b.status === 'Confirmed'
                            ? 'text-emerald-300 border-emerald-500/50'
                            : b.status === 'Under Review'
                            ? 'text-amber-300 border-amber-500/50'
                            : b.status === 'Cancelled'
                            ? 'text-red-300 border-red-500/50'
                            : 'text-blue-300 border-blue-500/50'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(b.id)}
                        className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300"
                        title="Delete Entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
