import { AppLanguage } from '../types/booking';

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    ar: string;
  };
}

export const translations: TranslationDictionary = {
  // Brand & Slogan
  appName: {
    en: 'Najmat Safar Travel & Tourism',
    ar: 'شركة نجمة سفر للسياحة والخدمات اللوجستية',
  },
  companySlogan: {
    en: 'Your Trusted Gateway to the Two Holy Mosques',
    ar: 'بوابتكم الموثوقة لخدمة ضيوف الرحمن بالحرمين الشريفين',
  },
  reservationsManager: {
    en: 'Reservations Manager',
    ar: 'مدير الحجوزات',
  },
  hotline: {
    en: 'Official Hotline',
    ar: 'الخط الساخن المباشر',
  },
  customerMode: {
    en: 'Direct Pilgrim',
    ar: 'المعتمر المباشر',
  },
  agentMode: {
    en: 'Travel Agent B2B',
    ar: 'وكيل السفر المعتمد (B2B)',
  },

  // Navigation Items
  navHome: {
    en: 'Home & Portal',
    ar: 'الرئيسية والبوابة',
  },
  navCatalogue: {
    en: 'Tariffs & Catalogue',
    ar: 'دليل الأسعار والخدمات',
  },
  navHotels: {
    en: 'Makkah & Madinah Hotels',
    ar: 'فنادق مكة والمدينة',
  },
  navVisa: {
    en: 'Visa Processing',
    ar: 'خدمات التأشيرات',
  },
  navTransport: {
    en: 'VIP Logistics & Fleet',
    ar: 'النقل والقطار السريع',
  },
  navTours: {
    en: 'Heritage Tours',
    ar: 'المزارات التاريخية',
  },
  navMasterLog: {
    en: 'Master Log DB',
    ar: 'سجل الحجوزات المركزي',
  },
  navAdminPanel: {
    en: 'Admin Panel',
    ar: 'لوحة التحكم والأسعار',
  },
  navBranchSupport: {
    en: 'Makkah & Madinah Hubs',
    ar: 'مكاتب مكة والمدينة الميدانية',
  },

  // Common UI actions
  bookNow: {
    en: 'Book Now',
    ar: 'احجز الآن',
  },
  confirmBooking: {
    en: 'Confirm Booking',
    ar: 'تأكيد الحجز',
  },
  sendWhatsApp: {
    en: 'Confirm on WhatsApp',
    ar: 'إرسال وتأكيد عبر واتساب',
  },
  viewVoucher: {
    en: 'Download Voucher',
    ar: 'تحميل سند الحجز (PDF)',
  },
  cancel: {
    en: 'Cancel',
    ar: 'إلغاء',
  },
  close: {
    en: 'Close',
    ar: 'إغلاق',
  },
  applyFilters: {
    en: 'Filter',
    ar: 'تصفية',
  },
  reset: {
    en: 'Reset',
    ar: 'إعادة ضبط',
  },
  saveChanges: {
    en: 'Save Changes',
    ar: 'حفظ التعديلات',
  },
  searchPlaceholder: {
    en: 'Search hotels, vehicles, tours...',
    ar: 'ابحث عن فندق، مركبة، جولة تاريخية...',
  },

  // Currency & Pricing
  currencySar: {
    en: 'SAR',
    ar: 'ريال سعودي',
  },
  perNight: {
    en: 'per night',
    ar: 'لكل ليلة',
  },
  perPax: {
    en: 'per person',
    ar: 'لكل شخص',
  },
  perVehicle: {
    en: 'per vehicle',
    ar: 'لكل مركبة',
  },
  retailPrice: {
    en: 'Pilgrim Rate',
    ar: 'سعر المعتمر المباشر',
  },
  agentWholesalePrice: {
    en: 'Agent Wholesale (-10 SAR)',
    ar: 'سعر الوكلاء المخفض (-10 ريال)',
  },

  // Distance & Proximity
  distanceToHaram: {
    en: 'Distance to Haram',
    ar: 'المسافة إلى ساحة الحرم',
  },
  walkingDistance: {
    en: 'Walking Distance',
    ar: 'مسافة سير على الأقدام',
  },
  shuttleAvailable: {
    en: '24/7 Free Haram Shuttle',
    ar: 'حافلات ترددية للحرم على مدار الساعة',
  },

  // Hotel Room Variants
  doubleRoom: {
    en: 'Double Room (2 Pax)',
    ar: 'غرفة ثنائية (شخصين)',
  },
  tripleRoom: {
    en: 'Triple Room (3 Pax)',
    ar: 'غرفة ثلاثية (3 أشخاص)',
  },
  quadRoom: {
    en: 'Quad Room (4 Pax)',
    ar: 'غرفة رباعية (4 أشخاص)',
  },
  quintRoom: {
    en: 'Quint Room (5 Pax)',
    ar: 'غرفة خماسية (5 أشخاص)',
  },
  hexaRoom: {
    en: 'Hexa Room (6 Pax)',
    ar: 'غرفة سداسية (6 أشخاص)',
  },
  sharingBed: {
    en: 'Sharing Bed in Room',
    ar: 'سرير مشترك بالغرفة',
  },
  luxurySuite: {
    en: 'Kaaba / Haram View Suite',
    ar: 'جناح مطل على الكعبة / الحرم',
  },

  // Form Fields
  fullName: {
    en: 'Full Name (Lead Pilgrim)',
    ar: 'الاسم الكامل (المعتمر الرئيسي)',
  },
  whatsappNumber: {
    en: 'WhatsApp / Mobile Number',
    ar: 'رقم الواتساب / الجوال مع رمز الدولة',
  },
  checkInDate: {
    en: 'Check-In Date',
    ar: 'تاريخ الوصول',
  },
  checkOutDate: {
    en: 'Check-Out Date',
    ar: 'تاريخ المغادرة',
  },
  travelDate: {
    en: 'Travel Date',
    ar: 'تاريخ الرحلة',
  },
  roomCount: {
    en: 'Number of Rooms',
    ar: 'عدد الغرف',
  },
  passengerCount: {
    en: 'Number of Passengers',
    ar: 'عدد الركاب',
  },
  flightNumber: {
    en: 'Flight Number (Optional)',
    ar: 'رقم الرحلة الجوية (اختياري)',
  },
  specialRequests: {
    en: 'Special Requests / Notes',
    ar: 'ملاحظات أو طلبات خاصة',
  },

  // Verification & Statuses
  instantConfirmation: {
    en: 'Instant WhatsApp Booking Confirmation',
    ar: 'تأكيد حجز فوري ومباشر عبر واتساب',
  },
  verifiedPartner: {
    en: 'Verified Kingdom Ground Operator',
    ar: 'مشغل خدمات معتمد داخل المملكة',
  },
  activeOnDuty: {
    en: 'Active on Duty',
    ar: 'على رأس العمل الآن',
  },
  standby: {
    en: 'On Standby Dispatch',
    ar: 'في وضع الجاهزية',
  },
  emergencySupport: {
    en: '24/7 Ground Assistance',
    ar: 'دعم ميداني 24/7',
  },
};

/**
 * Helper to retrieve localized text with reliable fallback
 */
export function t(key: string, lang: AppLanguage = 'en'): string {
  if (translations[key]) {
    return translations[key][lang] || translations[key].en;
  }
  return key;
}
