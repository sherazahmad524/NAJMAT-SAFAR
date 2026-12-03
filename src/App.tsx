import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { HeroHome } from './components/HeroHome';
import { VisaModule } from './components/VisaModule';
import { HotelModule } from './components/HotelModule';
import { TransportModule } from './components/TransportModule';
import { HeritageToursModule } from './components/HeritageToursModule';
import { BookingsMasterLog } from './components/BookingsMasterLog';
import { WhatsAppSupportBar } from './components/WhatsAppSupportBar';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import {
  AuthModal,
  ADMIN_REMEMBER_KEY,
  ADMIN_AUTH_TOKEN_VALUE,
  AuthAccountRole,
} from './components/AuthModal';
import { PaymentModal } from './components/PaymentModal';
import { CatalogueModule, CatalogueCategory } from './components/CatalogueModule';
import { AgentWholesaleHubModal } from './components/AgentWholesaleHubModal';
import { BranchDirectoryModal } from './components/BranchDirectoryModal';
import { AndroidInstallBanner } from './components/AndroidInstallBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { CurrencyCode, setActiveCurrency } from './components/CurrencyConverterWidget';
import { PilgrimTrackingHub } from './components/PilgrimTrackingHub';
import { UmrahItineraryPlanner } from './components/UmrahItineraryPlanner';
import { WhatsAppBroadcastModal } from './components/WhatsAppBroadcastModal';
import { DriverDispatchDashboard } from './components/DriverDispatchDashboard';
import { ZiyaraatAudioTour } from './components/ZiyaraatAudioTour';
import { PrayerTimesWeatherWidget } from './components/PrayerTimesWeatherWidget';
import { GroupRoomingMatrix } from './components/GroupRoomingMatrix';
import { PilgrimEmergencySos } from './components/PilgrimEmergencySos';
import { TransparentPriceCalculator } from './components/TransparentPriceCalculator';
import { GoogleMapsHub } from './components/GoogleMapsHub';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  MasterBooking,
  UserMode,
  BookingStatus,
  HotelData,
  UserAccount,
  TransportPackageData,
  VisaPackageData,
  TourPackage,
  UmrahPackageData,
  AppLanguage,
  CompanyStaff,
  BranchHub,
} from './types/booking';
import {
  INITIAL_MASTER_BOOKINGS,
  MAKKAH_HOTELS,
  MADINAH_HOTELS,
  INITIAL_TRANSPORT_PACKAGES,
  INITIAL_VISA_PACKAGES,
  INITIAL_UMRAH_PACKAGES,
  INITIAL_COMPANY_STAFF,
  INITIAL_BRANCH_HUBS,
  HERITAGE_TOURS,
} from './data/travelData';
import {
  ShieldAlert,
  Lock,
  Crown,
  KeyRound,
  ArrowRight,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  X,
  AlertTriangle,
} from 'lucide-react';
import {
  RESERVATIONS_MANAGER_NAME,
  CONTACT_WHATSAPP,
} from './utils/whatsapp';
import { getCleanImageUrl } from './utils/imageUtils';

const LOCAL_STORAGE_KEY = 'najmat_safar_master_bookings_v4';
const USER_MODE_STORAGE_KEY = 'najmat_safar_user_mode_v4';
const HOTELS_STORAGE_KEY = 'najmat_safar_hotels_catalog_v6';
const TRANSPORT_STORAGE_KEY = 'najmat_safar_transport_packages_v5';
const VISAS_STORAGE_KEY = 'najmat_safar_visas_packages_v4';
const TOURS_STORAGE_KEY = 'najmat_safar_tours_packages_v4';
const UMRAH_STORAGE_KEY = 'najmat_safar_umrah_packages_v4';
const STAFF_STORAGE_KEY = 'najmat_safar_staff_v4';
const BRANCH_HUBS_STORAGE_KEY = 'najmat_safar_branch_hubs_v1';
const LANG_STORAGE_KEY = 'najmat_safar_lang_v4';
const USER_ACCOUNT_STORAGE_KEY = 'najmat_safar_current_user_v4';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [catalogueCategory, setCatalogueCategory] = useState<CatalogueCategory>('all');
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authNoticeMessage, setAuthNoticeMessage] = useState<string>('');
  const [currency, setCurrency] = useState<CurrencyCode>('SAR');
  const [whatsappBroadcastOpen, setWhatsappBroadcastOpen] = useState<boolean>(false);

  const handleOpenCatalogueCategory = (category: CatalogueCategory = 'all') => {
    setCatalogueCategory(category);
    setActiveTab('catalogue');
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // ignore
    }
  };

  // Sync active formatter currency immediately during render and upon toggle
  setActiveCurrency(currency);
  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setActiveCurrency(nextCurrency);
    setCurrency(nextCurrency);
  };

  // App Language State (en or ar)
  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {
      // fallback
    }
    return 'en';
  });

  // Sync document RTL/LTR with selected language
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    } catch {
      // ignore
    }
  }, [language]);

  // Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      const savedToken = localStorage.getItem(ADMIN_REMEMBER_KEY);
      return (
        savedToken === ADMIN_AUTH_TOKEN_VALUE ||
        savedToken === 'sheraz.ahmad.5241_authenticated'
      );
    } catch {
      return false;
    }
  });
  const [authInitialRole, setAuthInitialRole] = useState<AuthAccountRole>('customer');
  const [adminTargetFeature, setAdminTargetFeature] = useState<string>('Admin Rates & Inventory Panel');
  const [pendingAdminTargetTab, setPendingAdminTargetTab] = useState<string | null>(null);

  // Authenticated customer/agent user state
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(USER_ACCOUNT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  const [agentHubOpen, setAgentHubOpen] = useState<boolean>(false);
  const [branchDirectoryOpen, setBranchDirectoryOpen] = useState<boolean>(false);



  // 1-Tap Direct Android Install
  const {
    isInstallable,
    isStandalone,
    install: triggerPWAInstall,
  } = usePWAInstall();

  // User-facing Toast Notification State (Errors, Validation Alerts, Confirmations)
  const [toast, setToast] = useState<{
    id: string;
    type: 'error' | 'success' | 'warning';
    title: string;
    message: string;
  } | null>(null);

  const showToast = (type: 'error' | 'success' | 'warning', title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToast({ id, type, title, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Always display Direct Customer Rates across all portals and exported catalogues
  const [userMode, setUserModeState] = useState<UserMode>('customer');
  const setUserMode = (_mode: UserMode) => {
    setUserModeState('customer');
  };

  // Payment Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState<boolean>(false);
  const [pendingBookingToPay, setPendingBookingToPay] = useState<{
    booking: MasterBooking;
    details: {
      title: string;
      category: string;
      summary: string;
      totalAmountSar: number;
    };
  } | null>(null);

  // Dynamic hotels catalog state (customizable via Admin Panel)
  const [hotelsCatalog, setHotelsCatalog] = useState<HotelData[]>(() => {
    const seedHotels = [...MAKKAH_HOTELS, ...MADINAH_HOTELS];
    const seedMap = new Map(seedHotels.map((item) => [item.id, item]));
    try {
      const saved = localStorage.getItem(HOTELS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((h: HotelData) => {
            const seed = seedMap.get(h.id);
            const fallbackWeekendPct =
              h.classTier === '5-Star'
                ? 20
                : h.classTier === '4-Star'
                ? 18
                : h.classTier === '3-Star'
                ? 15
                : 12;
            const resolvedHasSuites =
              h.classTier === 'Economy'
                ? false
                : typeof h.hasSuites === 'boolean'
                ? h.hasSuites
                : seed?.hasSuites ?? (h.classTier === '5-Star' || h.classTier === '4-Star');

            return {
              ...h,
              hasSuites: resolvedHasSuites,
              weekendUpliftPct: h.weekendUpliftPct ?? seed?.weekendUpliftPct ?? fallbackWeekendPct,
              suiteOptions:
                h.suiteOptions && h.suiteOptions.length > 0
                  ? h.suiteOptions
                  : resolvedHasSuites
                  ? seed?.suiteOptions ?? []
                  : [],
              image: h.imageRemoved && !h.image
                ? ''
                : getCleanImageUrl(h.image, h.city === 'Makkah' ? 'makkah_hotel' : 'madinah_hotel'),
            };
          });
        }
      }
    } catch {
      // fallback
    }
    return seedHotels;
  });

  // Dynamic transport fleet packages state (customizable via Admin Panel)
  const [transportPackages, setTransportPackages] = useState<TransportPackageData[]>(() => {
    try {
      const saved = localStorage.getItem(TRANSPORT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((t: TransportPackageData) => ({
            ...t,
            image: t.imageRemoved && !t.image ? '' : getCleanImageUrl(t.image, 'transport'),
          }));
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_TRANSPORT_PACKAGES;
  });

  // Dynamic visa packages state (customizable via Admin Panel)
  const [visaPackages, setVisaPackages] = useState<VisaPackageData[]>(() => {
    try {
      const saved = localStorage.getItem(VISAS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_VISA_PACKAGES;
  });

  // Dynamic heritage tours packages state (customizable via Admin Panel)
  const [toursPackages, setToursPackages] = useState<TourPackage[]>(() => {
    try {
      const saved = localStorage.getItem(TOURS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((tour: TourPackage) => ({
            ...tour,
            image: tour.imageRemoved && !tour.image ? '' : getCleanImageUrl(tour.image, 'tours'),
          }));
        }
      }
    } catch {
      // fallback
    }
    return HERITAGE_TOURS;
  });

  // Dynamic umrah ground packages state (customizable via Admin Panel)
  const [umrahPackages, setUmrahPackages] = useState<UmrahPackageData[]>(() => {
    try {
      const saved = localStorage.getItem(UMRAH_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_UMRAH_PACKAGES;
  });

  // Dynamic operations staff directory (customizable via Admin Panel / JSON import)
  const [staffList, setStaffList] = useState<CompanyStaff[]>(() => {
    try {
      const saved = localStorage.getItem(STAFF_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_COMPANY_STAFF;
  });

  // Dynamic regional operations hubs & places (Makkah, Madinah, Jeddah Airport, Taif, etc. - customizable via Admin Panel)
  const [branchHubs, setBranchHubs] = useState<BranchHub[]>(() => {
    try {
      const saved = localStorage.getItem(BRANCH_HUBS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_BRANCH_HUBS;
  });

  const handleResetBranchHubs = () => {
    setBranchHubs(INITIAL_BRANCH_HUBS);
    try {
      localStorage.setItem(BRANCH_HUBS_STORAGE_KEY, JSON.stringify(INITIAL_BRANCH_HUBS));
    } catch {
      // ignore
    }
    showToast('success', 'Ground Hubs Reset', 'Reset ground hubs & places to official defaults.');
  };

  // Bookings master list state (supports both legacy plain text and secure encrypted payload)
  const [bookings, setBookings] = useState<MasterBooking[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved && !saved.startsWith('ENC::v2::')) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_MASTER_BOOKINGS;
  });



  // Ensure persisted pricing mode remains Direct Customer Rates
  useEffect(() => {
    try {
      localStorage.setItem(USER_MODE_STORAGE_KEY, 'customer');
    } catch {
      // ignore
    }
  }, [userMode]);

  // Persist currentUser while keeping displayed rates set to Direct Customer Rates
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(USER_ACCOUNT_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(USER_ACCOUNT_STORAGE_KEY);
      }
      setUserModeState('customer');
    } catch {
      // ignore
    }
  }, [currentUser]);

  // Persist dynamic catalogs
  useEffect(() => {
    try {
      localStorage.setItem(HOTELS_STORAGE_KEY, JSON.stringify(hotelsCatalog));
    } catch {
      // ignore
    }
  }, [hotelsCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(TRANSPORT_STORAGE_KEY, JSON.stringify(transportPackages));
    } catch {
      // ignore
    }
  }, [transportPackages]);

  useEffect(() => {
    try {
      localStorage.setItem(VISAS_STORAGE_KEY, JSON.stringify(visaPackages));
    } catch {
      // ignore
    }
  }, [visaPackages]);

  useEffect(() => {
    try {
      localStorage.setItem(TOURS_STORAGE_KEY, JSON.stringify(toursPackages));
    } catch {
      // ignore
    }
  }, [toursPackages]);

  useEffect(() => {
    try {
      localStorage.setItem(UMRAH_STORAGE_KEY, JSON.stringify(umrahPackages));
    } catch {
      // ignore
    }
  }, [umrahPackages]);

  useEffect(() => {
    try {
      localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staffList));
    } catch {
      // ignore
    }
  }, [staffList]);

  useEffect(() => {
    try {
      localStorage.setItem(BRANCH_HUBS_STORAGE_KEY, JSON.stringify(branchHubs));
    } catch {
      // ignore
    }
  }, [branchHubs]);

  // Persist bookings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  // Shared validation helper for both direct Master Log adds and pre-payment checkout
  const validateBooking = (newBooking: MasterBooking): boolean => {
    // 1. Mandatory Client Name Check
    if (!newBooking.clientName || newBooking.clientName.trim().length < 2) {
      showToast(
        'error',
        language === 'ar' ? 'بيانات العميل غير مكتملة' : 'Missing Client Name',
        language === 'ar'
          ? 'يرجى إدخال اسم العميل أو المعتمر الرئيسي بشكل صحيح (حرفين على الأقل).'
          : 'Please provide a valid primary client or pilgrim name (at least 2 characters).'
      );
      return false;
    }

    // 2. Mandatory Contact Phone / WhatsApp Check
    const contactRaw = (newBooking.contactPhone || newBooking.whatsappNumber || '').replace(/\D/g, '');
    if (!contactRaw || contactRaw.length < 7) {
      showToast(
        'error',
        language === 'ar' ? 'رقم الاتصال غير صحيح' : 'Invalid Contact Number',
        language === 'ar'
          ? 'يرجى إدخال رقم هاتف أو واتساب صالح للتواصل ومتابعة تأكيد الحجز (7 أرقام على الأقل).'
          : 'Please provide a valid mobile or WhatsApp contact number (at least 7 digits) for booking confirmation.'
      );
      return false;
    }

    // 3. Category Validation & Category-Specific Mandatory Fields
    if (!newBooking.category || !['hotel', 'transport', 'tour', 'visa'].includes(newBooking.category)) {
      showToast(
        'error',
        language === 'ar' ? 'نوع الحجز غير معروف' : 'Invalid Booking Category',
        language === 'ar'
          ? 'لم يتم تحديد تصنيف الخدمة بشكل سليم.'
          : 'The specified booking category is invalid or missing.'
      );
      return false;
    }

    // 3A. Hotel Specific Validation: Check-in, Check-out, room count, nights
    if (newBooking.category === 'hotel') {
      const hd = newBooking.hotelDetails;
      if (!hd) {
        showToast(
          'error',
          language === 'ar' ? 'بيانات الفندق مفقودة' : 'Missing Hotel Details',
          language === 'ar' ? 'تفاصيل حجز الفندق غير متوفرة.' : 'Hotel reservation parameters are missing.'
        );
        return false;
      }
      if (!hd.checkInDate || !hd.checkOutDate) {
        showToast(
          'error',
          language === 'ar' ? 'تواريخ الإقامة مطلوبة' : 'Missing Stay Dates',
          language === 'ar'
            ? 'يرجى تحديد تاريخ الوصول وتاريخ المغادرة للإقامة الفندقية.'
            : 'Please specify both Check-In and Check-Out dates for the hotel stay.'
        );
        return false;
      }
      const checkInTime = new Date(hd.checkInDate).getTime();
      const checkOutTime = new Date(hd.checkOutDate).getTime();
      if (isNaN(checkInTime) || isNaN(checkOutTime) || checkOutTime <= checkInTime) {
        showToast(
          'error',
          language === 'ar' ? 'تواريخ غير منطقية' : 'Invalid Date Range',
          language === 'ar'
            ? 'تاريخ المغادرة يجب أن يكون بعد تاريخ الوصول بيوم واحد على الأقل.'
            : 'Check-Out date must be at least one day after Check-In date.'
        );
        return false;
      }
      if (!hd.roomCount || hd.roomCount < 1) {
        showToast(
          'error',
          language === 'ar' ? 'عدد الغرف غير صالح' : 'Invalid Room Count',
          language === 'ar'
            ? 'يجب حجز غرفة واحدة على الأقل.'
            : 'Please select at least 1 room for this reservation.'
        );
        return false;
      }
    }

    // 3B. Transport Specific Validation: Travel Date, Passengers Count, Pickup & Dropoff
    if (newBooking.category === 'transport') {
      const td = newBooking.transportDetails;
      if (!td) {
        showToast(
          'error',
          language === 'ar' ? 'بيانات النقل مفقودة' : 'Missing Transport Details',
          language === 'ar' ? 'تفاصيل الرحلة والأسطول مفقودة.' : 'Transport logistics details are missing.'
        );
        return false;
      }
      if (!td.travelDate || td.travelDate.trim() === '') {
        showToast(
          'error',
          language === 'ar' ? 'تاريخ الرحلة مطلوب' : 'Missing Travel Date',
          language === 'ar'
            ? 'يرجى تحديد تاريخ الرحلة أو النقل المطلوب.'
            : 'Please specify the scheduled travel date for your transport.'
        );
        return false;
      }
      if (!td.passengersCount || td.passengersCount < 1) {
        showToast(
          'error',
          language === 'ar' ? 'عدد الركاب غير صالح' : 'Invalid Passenger Count',
          language === 'ar'
            ? 'يرجى تحديد راكب واحد على الأقل لحجز المركبة أو القطار.'
            : 'Please specify at least 1 passenger for vehicle or train transfer.'
        );
        return false;
      }
      if (!td.pickupLocation || !td.dropoffDestination) {
        showToast(
          'error',
          language === 'ar' ? 'مسار الرحلة مطلوب' : 'Missing Route Locations',
          language === 'ar'
            ? 'يرجى تحديد موقع الانطلاق والوجهة المطلوبة.'
            : 'Please specify both pickup location and drop-off destination.'
        );
        return false;
      }
    }

    // 3C. Tour Specific Validation: Tour Date, Group Size
    if (newBooking.category === 'tour') {
      const tourD = newBooking.tourDetails;
      if (!tourD) {
        showToast(
          'error',
          language === 'ar' ? 'بيانات المزارات مفقودة' : 'Missing Tour Details',
          language === 'ar' ? 'تفاصيل جولة المزارات غير متوفرة.' : 'Heritage tour specifications are missing.'
        );
        return false;
      }
      if (!tourD.tourDate || tourD.tourDate.trim() === '') {
        showToast(
          'error',
          language === 'ar' ? 'تاريخ الجولة مطلوب' : 'Missing Tour Date',
          language === 'ar'
            ? 'يرجى تحديد تاريخ انطلاق جولة المزارات والتراث.'
            : 'Please specify the tour departure date.'
        );
        return false;
      }
      if (!tourD.groupSize || tourD.groupSize < 1) {
        showToast(
          'error',
          language === 'ar' ? 'عدد أفراد المجموعة غير صالح' : 'Invalid Group Size',
          language === 'ar'
            ? 'يرجى تحديد عدد أفراد المجموعة (شخص واحد على الأقل).'
            : 'Please specify a group size of at least 1 passenger.'
        );
        return false;
      }
    }

    // 3D. Visa Specific Validation: Applicants count, passport number, nationality
    if (newBooking.category === 'visa') {
      const vd = newBooking.visaDetails;
      if (!vd) {
        showToast(
          'error',
          language === 'ar' ? 'بيانات التأشيرة مفقودة' : 'Missing Visa Details',
          language === 'ar' ? 'تفاصيل طلب التأشيرة غير متوفرة.' : 'Visa application parameters are missing.'
        );
        return false;
      }
      if (!vd.applicantsCount || vd.applicantsCount < 1) {
        showToast(
          'error',
          language === 'ar' ? 'عدد المتقدمين غير صالح' : 'Invalid Applicants Count',
          language === 'ar'
            ? 'يرجى تحديد متقدم واحد على الأقل للحصول على التأشيرة.'
            : 'Please specify at least 1 visa applicant.'
        );
        return false;
      }
      if (!vd.passportNumber || vd.passportNumber.trim().length < 4) {
        showToast(
          'error',
          language === 'ar' ? 'رقم الجواز غير صالح' : 'Invalid Passport Number',
          language === 'ar'
            ? 'يرجى إدخال رقم جواز سفر صحيح للمتقدم الرئيسي (4 خانات على الأقل).'
            : 'Please provide a valid passport number for the primary applicant (at least 4 characters).'
        );
        return false;
      }
      if (!vd.nationality || vd.nationality.trim() === '') {
        showToast(
          'error',
          language === 'ar' ? 'الجنسية مطلوبة' : 'Missing Nationality',
          language === 'ar'
            ? 'يرجى تحديد جنسية المتقدم الرئيسي.'
            : 'Please specify the nationality of the primary applicant.'
        );
        return false;
      }
    }

    return true;
  };

  // Enhanced add new booking handler with collision-safe ID and validation
  const handleAddBooking = (newBooking: MasterBooking): boolean => {
    if (!validateBooking(newBooking)) {
      return false;
    }

    let safeBooking = newBooking;
    setBookings((prev) => {
      if (prev.some((b) => b.id === newBooking.id)) {
        safeBooking = {
          ...newBooking,
          id: `${newBooking.id}-${Math.floor(10 + Math.random() * 89)}`,
        };
      }
      return [safeBooking, ...prev];
    });

    showToast(
      'success',
      language === 'ar' ? 'تم تسجيل الحجز بنجاح' : 'Booking Successfully Logged',
      language === 'ar'
        ? `تمت إضافة الحجز رقم #${safeBooking.id} إلى سجل الحجوزات بنجاح.`
        : `Booking #${safeBooking.id} has been validated and added to the Master Log.`
    );
    return true;
  };

  // Update booking status
  const handleUpdateStatus = (id: string, newStatus: BookingStatus) => {
    setBookings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  // Reset to demo data
  const handleResetData = () => {
    setBookings(INITIAL_MASTER_BOOKINGS);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  };

  // Reset hotels catalog
  const handleResetHotels = () => {
    setHotelsCatalog([...MAKKAH_HOTELS, ...MADINAH_HOTELS]);
    localStorage.removeItem(HOTELS_STORAGE_KEY);
  };

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    setUserModeState('customer');
    setAuthNoticeMessage('');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserMode('customer');
  };

  // Open Auth Modal with custom notice message
  const handlePromptAuth = (reason?: string) => {
    setAuthInitialRole(userMode === 'agent' ? 'agent' : 'customer');
    setAuthNoticeMessage(
      reason || 'Please sign in or register an account before proceeding with booking requests, tentative holds, or confirmed reservations.'
    );
    setAuthModalOpen(true);
  };

  // Unified Admin Auth Flow Handlers (opens single AuthModal on Admin tab)
  const handleOpenAdminAuth = (targetTab?: string) => {
    setPendingAdminTargetTab(targetTab || null);
    setAdminTargetFeature(
      targetTab === 'masterlog' ? 'Bookings Master Log DB' : 'Admin Rates & Inventory Panel'
    );
    setAuthInitialRole('admin');
    setAuthNoticeMessage('');
    setAuthModalOpen(true);
  };

  const handleAdminAuthSuccess = () => {
    setIsAdminAuthenticated(true);
    setAuthModalOpen(false);
    if (pendingAdminTargetTab) {
      setActiveTab(pendingAdminTargetTab);
      setPendingAdminTargetTab(null);
    } else {
      setActiveTab('admin');
    }
  };

  const handleLockAdmin = () => {
    setIsAdminAuthenticated(false);
    setUserMode('customer');
    localStorage.removeItem(ADMIN_REMEMBER_KEY);
    if (activeTab === 'admin' || activeTab === 'masterlog') {
      setActiveTab('home');
    }
  };

  // Checkout & Payment Flow Trigger (Validates booking BEFORE opening PaymentModal)
  const handleInitiatePaymentFlow = (
    booking: MasterBooking,
    details: {
      title: string;
      category: string;
      summary: string;
      totalAmountSar: number;
    }
  ) => {
    if (!validateBooking(booking)) {
      return;
    }
    setPendingBookingToPay({ booking, details });
    setPaymentModalOpen(true);
  };

  // Payment Modal Success Callback (leaves modal open so receipt & printable voucher stay visible until user closes)
  const handlePaymentSuccess = (paymentResult: {
    method: 'Credit Card' | 'Bank Transfer' | 'Tentative / Pay on Arrival';
    status: 'Paid' | 'Pending Verification' | 'Tentative';
    reference: string;
    cardLast4?: string;
    notes?: string;
  }): boolean => {
    if (!pendingBookingToPay) return false;

    const baseBooking = pendingBookingToPay.booking;
    const paymentNote = `Payment: ${paymentResult.method} (${paymentResult.status}) - Ref #${paymentResult.reference}`;

    const finalizedBooking: MasterBooking = {
      ...baseBooking,
      status: paymentResult.method === 'Credit Card' ? 'Confirmed' : 'Pending',
      paymentMethod: paymentResult.method,
      paymentStatus: paymentResult.status,
      paymentReference: paymentResult.reference,
      cardLast4: paymentResult.cardLast4,
      specialNotes: baseBooking.specialNotes
        ? `${baseBooking.specialNotes} | ${paymentNote}`
        : paymentNote,
    };

    return handleAddBooking(finalizedBooking);
  };

  const getScreenDisplayName = () => {
    switch (activeTab) {
      case 'catalogue':
        return 'Official Services Catalogue';
      case 'visa':
        return 'Visa Processing';
      case 'hotels':
        return 'Makkah & Madinah Hotels';
      case 'transport':
        return 'Logistics & VIP Fleet';
      case 'tours':
        return 'Saudi Heritage Tours';
      case 'masterlog':
        return 'Bookings Master Log';
      case 'admin':
        return 'Admin Rates & Inventory';
      default:
        return 'Home & Portal';
    }
  };

  return (
    <div className="min-h-screen bg-[#080f22] text-slate-100 flex flex-col font-sans selection:bg-[#d4af37]/30 selection:text-amber-100 w-full max-w-full overflow-x-clip">
      {/* 1-Tap Direct Android Install Banner */}
      <AndroidInstallBanner language={language} />

      {/* Persistent Top Navigation Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        catalogueCategory={catalogueCategory}
        onOpenCatalogueCategory={handleOpenCatalogueCategory}
        userMode={userMode}
        setUserMode={setUserMode}
        bookingCount={bookings.length}
        currentUser={currentUser}
        language={language}
        onToggleLanguage={setLanguage}
        onOpenAuthModal={() => {
          setAuthInitialRole(userMode === 'agent' ? 'agent' : 'customer');
          setAuthNoticeMessage('');
          setAuthModalOpen(true);
        }}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdminAuthModal={handleOpenAdminAuth}
        onLockAdmin={handleLockAdmin}
        onOpenBranchDirectory={() => setBranchDirectoryOpen(true)}

        onTriggerInstall={triggerPWAInstall}
        isInstallable={isInstallable}
        isStandalone={isStandalone}
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        onOpenWhatsAppBroadcast={() => setWhatsappBroadcastOpen(true)}
        hotelsCount={{
          makkah: hotelsCatalog.filter((h) => h.city === 'Makkah').length,
          madinah: hotelsCatalog.filter((h) => h.city === 'Madinah').length,
        }}
        transportCount={transportPackages.length}
        visaCount={visaPackages.length}
        tourCount={toursPackages.length}
      />

      {/* Main Adaptive Viewport Container */}
      <main className="flex-grow w-full max-w-full">
        {activeTab === 'home' && (
          <HeroHome
            userMode={userMode}
            setUserMode={setUserMode}
            setActiveTab={setActiveTab}
            onOpenCatalogueCategory={handleOpenCatalogueCategory}
            bookingCount={bookings.length}
            language={language}
            onOpenBranchDirectory={() => setBranchDirectoryOpen(true)}
            isAdminAuthenticated={isAdminAuthenticated}
            onOpenAdminAuthModal={handleOpenAdminAuth}
          />
        )}

        {activeTab === 'catalogue' && (
          <CatalogueModule
            userMode={userMode}
            hotelsList={hotelsCatalog}
            transportPackages={transportPackages}
            visaPackages={visaPackages}
            toursPackages={toursPackages}
            umrahPackages={umrahPackages}
            language={language}
            onNavigateToTab={setActiveTab}
            initialCategory={catalogueCategory}
            activeCategory={catalogueCategory}
            onCategoryChange={setCatalogueCategory}
          />
        )}

        {activeTab === 'hotels' && (
          <HotelModule
            userMode={userMode}
            onAddBooking={handleAddBooking}
            onOpenMasterLog={() => {
              if (!isAdminAuthenticated) {
                handleOpenAdminAuth('masterlog');
              } else {
                setActiveTab('masterlog');
              }
            }}
            hotelsList={hotelsCatalog}
            currentUser={currentUser}
            language={language}
            onOpenAdminPanel={() => {
              if (!isAdminAuthenticated) {
                handleOpenAdminAuth('admin');
              } else {
                setActiveTab('admin');
              }
            }}
            onOpenAuthModal={handlePromptAuth}
            onRequestPayment={handleInitiatePaymentFlow}
          />
        )}

        {activeTab === 'visa' && (
          <VisaModule
            userMode={userMode}
            onAddBooking={handleAddBooking}
            onOpenMasterLog={() => {
              if (!isAdminAuthenticated) {
                handleOpenAdminAuth('masterlog');
              } else {
                setActiveTab('masterlog');
              }
            }}
            visaPackages={visaPackages}
            currentUser={currentUser}
            language={language}
            onOpenAuthModal={handlePromptAuth}
            onRequestPayment={handleInitiatePaymentFlow}
          />
        )}

        {activeTab === 'transport' && (
          <TransportModule
            userMode={userMode}
            onAddBooking={handleAddBooking}
            onOpenMasterLog={() => {
              if (!isAdminAuthenticated) {
                handleOpenAdminAuth('masterlog');
              } else {
                setActiveTab('masterlog');
              }
            }}
            transportPackages={transportPackages}
            currentUser={currentUser}
            language={language}
            onOpenAuthModal={handlePromptAuth}
            onRequestPayment={handleInitiatePaymentFlow}
          />
        )}

        {activeTab === 'tours' && (
          <HeritageToursModule
            userMode={userMode}
            onAddBooking={handleAddBooking}
            onOpenMasterLog={() => {
              if (!isAdminAuthenticated) {
                handleOpenAdminAuth('masterlog');
              } else {
                setActiveTab('masterlog');
              }
            }}
            toursPackages={toursPackages}
            currentUser={currentUser}
            language={language}
            onOpenAuthModal={handlePromptAuth}
            onRequestPayment={handleInitiatePaymentFlow}
          />
        )}

        {activeTab === 'tracking' && (
          <PilgrimTrackingHub bookings={bookings} language={language} />
        )}

        {activeTab === 'itinerary' && (
          <UmrahItineraryPlanner language={language} />
        )}

        {activeTab === 'drivers' && (
          <DriverDispatchDashboard bookings={bookings} language={language} />
        )}

        {activeTab === 'audio' && (
          <ZiyaraatAudioTour language={language} />
        )}

        {activeTab === 'prayer' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <PrayerTimesWeatherWidget language={language} />
          </div>
        )}

        {activeTab === 'rooming' && (
          <GroupRoomingMatrix bookings={bookings} language={language} />
        )}

        {activeTab === 'sos' && (
          <PilgrimEmergencySos language={language} />
        )}

        {activeTab === 'calculator' && (
          <TransparentPriceCalculator language={language} />
        )}

        {activeTab === 'map' && (
          <GoogleMapsHub language={language} />
        )}

        {/* Gated Bookings Master Log (Only accessible by M Sheraz Ahmad) */}
        {activeTab === 'masterlog' &&
          (isAdminAuthenticated ? (
            <BookingsMasterLog
              bookings={bookings}
              onUpdateStatus={handleUpdateStatus}
              onResetData={handleResetData}
            />
          ) : (
            <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
              <div className="w-20 h-20 rounded-2xl bg-amber-500/10 border-2 border-[#d4af37] text-[#d4af37] flex items-center justify-center mx-auto shadow-2xl shadow-[#d4af37]/20">
                <Lock className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#142956] border border-[#2a4d96] text-[#f3e5ab]">
                  <Crown className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Restricted Administrator DB</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                  Bookings Master Log DB is Locked
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
                  Access to the central booking registry and customer transaction records is strictly
                  reserved for Administrator <strong className="text-[#f3e5ab]">{RESERVATIONS_MANAGER_NAME}</strong>.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#091533] border border-[#1b3469] text-left max-w-md mx-auto space-y-3 text-xs text-slate-300">
                <div className="flex items-center gap-2 text-slate-400">
                  <KeyRound className="w-4 h-4 text-[#d4af37]" />
                  <span>Authorized Administrator ID:</span>
                </div>
                <div className="font-mono text-emerald-400 bg-[#060e22] p-2.5 rounded-xl border border-[#162a56]">
                  sheraz.ahmad.5241
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenAdminAuth('masterlog')}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38f28] text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Unlock Master Log DB</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="px-5 py-3 rounded-xl bg-[#0d1d42] hover:bg-[#152e66] text-slate-200 font-semibold text-xs transition-colors border border-[#1e3e7e]"
                >
                  Return to Home
                </button>
              </div>
            </div>
          ))}

        {/* Gated Admin Rates & Inventory Panel (Only accessible by M Sheraz Ahmad) */}
        {activeTab === 'admin' &&
          (isAdminAuthenticated ? (
            <AdminPanel
              hotels={hotelsCatalog}
              onUpdateHotels={setHotelsCatalog}
              onResetHotels={handleResetHotels}
              transportPackages={transportPackages}
              onUpdateTransportPackages={setTransportPackages}
              visaPackages={visaPackages}
              onUpdateVisaPackages={setVisaPackages}
              toursPackages={toursPackages}
              onUpdateToursPackages={setToursPackages}
              umrahPackages={umrahPackages}
              onUpdateUmrahPackages={setUmrahPackages}
              staffList={staffList}
              onUpdateStaff={setStaffList}
              branchHubs={branchHubs}
              onUpdateBranchHubs={setBranchHubs}
              onResetBranchHubs={handleResetBranchHubs}
              bookings={bookings}
              onUpdateBookings={setBookings}
              onLockAdmin={handleLockAdmin}
              language={language}
            />
          ) : (
            <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
              <div className="w-20 h-20 rounded-2xl bg-amber-500/10 border-2 border-[#d4af37] text-[#d4af37] flex items-center justify-center mx-auto shadow-2xl shadow-[#d4af37]/20">
                <ShieldAlert className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#142956] border border-[#2a4d96] text-[#f3e5ab]">
                  <Crown className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Administrator Control Center</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                  Admin Rates & Inventory Panel is Locked
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
                  Only <strong className="text-[#f3e5ab]">{RESERVATIONS_MANAGER_NAME}</strong> can modify
                  rates, vehicle variants, room categories, visa fees, tour tariffs, and Umrah package prices.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#091533] border border-[#1b3469] text-left max-w-md mx-auto space-y-3 text-xs text-slate-300">
                <div className="flex items-center gap-2 text-slate-400">
                  <KeyRound className="w-4 h-4 text-[#d4af37]" />
                  <span>Authorized Administrator ID:</span>
                </div>
                <div className="font-mono text-emerald-400 bg-[#060e22] p-2.5 rounded-xl border border-[#162a56]">
                  sheraz.ahmad.5241
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenAdminAuth('admin')}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38f28] text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg hover:brightness-110 transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Unlock Admin Panel (sheraz.ahmad.5241)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="px-5 py-3 rounded-xl bg-[#0d1d42] hover:bg-[#152e66] text-slate-200 font-semibold text-xs transition-colors border border-[#1e3e7e]"
                >
                  Return to Home
                </button>
              </div>
            </div>
          ))}
      </main>

      {/* Persistent Comprehensive Footer */}
      <Footer
        setActiveTab={setActiveTab}
        userMode={userMode}
        language={language}
        onOpenBranchDirectory={() => setBranchDirectoryOpen(true)}
      />

      {/* Designated Action Button on Every Screen for Direct WhatsApp Hotline */}
      <WhatsAppSupportBar
        userMode={userMode}
        currentScreenName={getScreenDisplayName()}
      />

      {/* Unified Sign In / Sign Up Modal (Customer, Travel Agent B2B & Admin) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthNoticeMessage('');
          setPendingAdminTargetTab(null);
        }}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        noticeMessage={authNoticeMessage}
        initialRole={authInitialRole}
        isAdminAuthenticated={isAdminAuthenticated}
        onAdminLoginSuccess={handleAdminAuthSuccess}
        onLockAdmin={handleLockAdmin}
        targetFeatureName={adminTargetFeature}
        language={language}
        onOpenAgentHub={() => {
          setAuthModalOpen(false);
          setAgentHubOpen(true);
        }}
        onNavigateToAdminTab={(tab) => {
          setAuthModalOpen(false);
          setActiveTab(tab);
        }}
      />

      {/* Comprehensive Checkout & Payment Modal (Credit Card / Bank Transfer / Tentative Hold) */}
      {paymentModalOpen && pendingBookingToPay && (
        <PaymentModal
          isOpen={paymentModalOpen}
          language={language}
          onClose={() => {
            setPaymentModalOpen(false);
            setPendingBookingToPay(null);
          }}
          bookingData={pendingBookingToPay.details}
          currentUser={currentUser}
          booking={pendingBookingToPay.booking}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* Makkah & Madinah Ground Operations Hub & Staff Directory Modal */}
      <BranchDirectoryModal
        isOpen={branchDirectoryOpen}
        onClose={() => setBranchDirectoryOpen(false)}
        staffList={staffList}
        branchHubs={branchHubs}
        language={language}
      />

      {/* Travel Agent Wholesale Hub (B2B Margin Calculator, CSV Rate Sheet Export & Group Quoting) */}
      <AgentWholesaleHubModal
        isOpen={agentHubOpen}
        onClose={() => setAgentHubOpen(false)}
        language={language}
        hotels={hotelsCatalog}
        transportPackages={transportPackages}
        visaPackages={visaPackages}
        tours={toursPackages}
        umrahPackages={umrahPackages}
      />

      {/* User-Facing Toast Notification (Accessible, Dismissible & Auto-clearing) */}
      {toast && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 sm:right-6 z-[100] max-w-sm w-full animate-in slide-in-from-top-3 fade-in duration-300"
          dir={language === 'ar' ? 'rtl' : 'ltr'}
        >
          <div
            className={`p-4 rounded-2xl shadow-2xl backdrop-blur-md border flex items-start gap-3 text-xs ${
              toast.type === 'error'
                ? 'bg-[#180a14]/95 border-rose-500/70 text-rose-100 shadow-rose-950/50'
                : toast.type === 'success'
                ? 'bg-[#061812]/95 border-emerald-500/70 text-emerald-100 shadow-emerald-950/50'
                : 'bg-[#1a1505]/95 border-amber-500/70 text-amber-100 shadow-amber-950/50'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {toast.type === 'error' && (
                <AlertCircle className="w-5 h-5 text-rose-400" />
              )}
              {toast.type === 'success' && (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              )}
              {toast.type === 'warning' && (
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              )}
            </div>

            <div className="flex-1 space-y-1">
              <h5 className="font-bold text-sm text-white flex items-center justify-between">
                <span>{toast.title}</span>
              </h5>
              <p className="text-xs opacity-90 leading-relaxed text-slate-200">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="shrink-0 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label={language === 'ar' ? 'إغلاق الإشعار' : 'Dismiss notification'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}



      {/* Connectivity & Offline Storage Status Indicator */}
      <OfflineIndicator language={language} />

      {/* Real-Time WhatsApp Group Broadcast Modal */}
      <WhatsAppBroadcastModal
        isOpen={whatsappBroadcastOpen}
        onClose={() => setWhatsappBroadcastOpen(false)}
        bookings={bookings}
      />


    </div>
  );
}
