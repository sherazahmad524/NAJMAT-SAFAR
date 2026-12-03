import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import {
  BookOpen,
  Hotel,
  FileText,
  Car,
  Compass,
  Package,
  Search,
  Printer,
  MessageCircle,
  CheckCircle2,
  Phone,
  Mail,
  ShieldCheck,
  Star,
  ExternalLink,
  SlidersHorizontal,
  Building2,
  Users,
  Download,
  Clock,
  Sparkles,
  MapPin,
  ArrowRight,
  Loader2,
  Image as ImageIcon,
  Crown,
} from 'lucide-react';
import {
  HotelData,
  TourPackage,
  TransportPackageData,
  VisaPackageData,
  UmrahPackageData,
  UserMode,
  AppLanguage,
  DayRateType,
} from '../types/booking';
import {
  COMPANY_NAME,
  COMPANY_NAME_AR,
  COMPANY_LOGO,
  RESERVATIONS_MANAGER_NAME,
  RESERVATIONS_MANAGER_ROLE,
  RESERVATIONS_MANAGER_PHONE,
  RESERVATIONS_MANAGER_EMAIL,
  OPERATIONS_PERSON,
  OPERATIONS_ROLE,
  OPERATIONS_PHONE,
  OPERATIONS_EMAIL,
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  OFFICE_LOCATION,
  createWhatsAppUrl,
  formatSar,
} from '../utils/whatsapp';
import { HERITAGE_TOURS } from '../data/travelData';
import {
  getCleanImageUrl,
  getHotelVisualPresentation,
  handleImageFallback,
  LOCAL_DEFAULT_IMAGES,
  CDN_FALLBACK_IMAGES,
  ImageCategory,
} from '../utils/imageUtils';
import {
  getHotelDayRates,
  getHotelSuiteOptions,
  hotelHasSuites,
} from '../utils/seasonalPricing';
import { saveJsPdfDocument, sanitizePdfText } from '../utils/fileDownload';

export type CatalogueCategory =
  | 'all'
  | 'best_collection'
  | 'hotels_all'
  | 'hotels_makkah'
  | 'hotels_madinah'
  | 'visas'
  | 'transport'
  | 'tours'
  | 'packages';

interface CatalogueModuleProps {
  userMode: UserMode;
  hotelsList: HotelData[];
  transportPackages?: TransportPackageData[];
  visaPackages?: VisaPackageData[];
  toursPackages?: TourPackage[];
  umrahPackages?: UmrahPackageData[];
  language?: AppLanguage;
  onNavigateToTab: (tab: string) => void;
  initialCategory?: CatalogueCategory;
  activeCategory?: CatalogueCategory;
  onCategoryChange?: (category: CatalogueCategory) => void;
}

export const CatalogueModule: React.FC<CatalogueModuleProps> = ({
  userMode,
  hotelsList,
  transportPackages: propTransportPackages,
  visaPackages: propVisaPackages,
  toursPackages,
  umrahPackages: propUmrahPackages,
  language = 'en',
  onNavigateToTab,
  initialCategory = 'all',
  activeCategory: controlledCategory,
  onCategoryChange,
}) => {
  const isAr = language === 'ar';
  const [internalCategory, setInternalCategory] = useState<CatalogueCategory>(initialCategory);

  useEffect(() => {
    setInternalCategory(initialCategory);
  }, [initialCategory]);

  const activeCategory = controlledCategory ?? internalCategory;
  const setActiveCategory = (cat: CatalogueCategory) => {
    setInternalCategory(cat);
    onCategoryChange?.(cat);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [hotelSuitesOnly, setHotelSuitesOnly] = useState(false);
  const [catalogueDayType, setCatalogueDayType] = useState<DayRateType>('weekday');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfFeedback, setPdfFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const activeTours = toursPackages && toursPackages.length > 0 ? toursPackages : HERITAGE_TOURS;

  const defaultVisaProducts = [
    {
      id: 'v-umrah',
      title: 'Umrah Visa (90 Days Stay)',
      arabicTitle: 'تأشيرة العمرة الإلكترونية (90 يوماً)',
      category: 'visas',
      retailPriceSar: 550,
      agentPriceSar: 540,
      turnaround: '24 - 48 Hours',
      features: ['90 Days stay across all Saudi cities', 'Mandatory COVID & Health Insurance included', 'Direct Saudi MOFA portal verification', 'Single & Multiple entry options'],
      image: '/images/visa_passport_documents_1792497930779.jpg',
      imageRemoved: false,
    },
    {
      id: 'v-tourist',
      title: 'Saudi Tourist E-Visa (1 Year Multiple)',
      arabicTitle: 'التأشيرة السياحية الإلكترونية السنوية',
      category: 'visas',
      retailPriceSar: 535,
      agentPriceSar: 525,
      turnaround: '12 - 24 Hours',
      features: ['Valid for 365 days, multiple entries', 'Up to 90 days stay per visit', 'Eligible for GCC, UK, US, EU & Schengen visa holders', 'Covers Umrah, Tourism & Visiting'],
      image: '/images/saudi_visas_banner_1796329757129.jpg',
      imageRemoved: false,
    },
    {
      id: 'v-family',
      title: 'Family & Personal Visit Visa',
      arabicTitle: 'تأشيرة الزيارة العائلية والشخصية',
      category: 'visas',
      retailPriceSar: 480,
      agentPriceSar: 470,
      turnaround: '2 - 3 Days',
      features: ['Sponsorship assistance through KSA resident relative', 'Valid for single or multiple entry extensions', 'Document attestation and MOFA follow-up', 'Complete biometric guidance'],
      image: '/images/family_visa_hospitality_1796329758462.jpg',
      imageRemoved: false,
    },
    {
      id: 'v-business',
      title: 'Commercial Business & Investor Visa',
      arabicTitle: 'تأشيرة رجال الأعمال والاستثمار',
      category: 'visas',
      retailPriceSar: 850,
      agentPriceSar: 840,
      turnaround: '24 - 48 Hours',
      features: ['Ministry of Investment (MISA) expedited channel', 'Corporate invitation validation', 'Rapid embassy & MOFA clearance', 'VIP concierge document pick-up'],
      image: '/images/business_investor_visa_1796329758780.jpg',
      imageRemoved: false,
    },
    {
      id: 'v-hajj',
      title: 'Hajj Visa (Official Quota Authorization)',
      arabicTitle: 'تأشيرة الحج الرسمية',
      category: 'visas',
      retailPriceSar: 2200,
      agentPriceSar: 2190,
      turnaround: 'Seasonal Approval',
      features: ['Official Nusuk syndicate coordination', 'Mina, Arafat & Muzdalifah permit handling', 'Meningitis vaccination verification', '24/7 bilingual ground assistance'],
      image: '/images/makkah_haram_courtyard_exterior_1795890779991.jpg',
      imageRemoved: false,
    },
  ];

  // Sync Visa catalogue entries with Admin-edited visaPackages
  const visaProducts =
    propVisaPackages && propVisaPackages.length > 0
      ? propVisaPackages.map((vp, idx) => {
          const fallback =
            defaultVisaProducts.find((d) =>
              d.title.toLowerCase().includes(vp.type.split(' ')[0].toLowerCase())
            ) || defaultVisaProducts[idx % defaultVisaProducts.length];
          return {
            id: vp.id,
            title: `${vp.type} (${vp.validity})`,
            arabicTitle: fallback.arabicTitle,
            category: 'visas',
            retailPriceSar: vp.retailPriceSar,
            agentPriceSar: vp.agentPriceSar,
            turnaround: vp.turnaround || fallback.turnaround,
            features: vp.requirements?.length ? vp.requirements : fallback.features,
            image: vp.imageRemoved ? '' : vp.image || fallback.image,
            imageRemoved: Boolean(vp.imageRemoved && !vp.image),
          };
        })
      : defaultVisaProducts;

  // Transport products synced with Admin-edited transportPackages
  const defaultTransportProducts = [
    {
      id: 'Private Luxury Car',
      title: 'GMC Yukon XL / Suburban VIP SUV',
      arabicTitle: 'جي إم سي يوكن إكس إل دفع رباعي لكبار الشخصيات',
      category: 'transport',
      retailPriceSar: 450,
      agentPriceSar: 440,
      unit: 'Per Route Transfer',
      capacity: 'Up to 7 Passengers + 7 Large Bags',
      features: ['Airport & intercity meet & greet terminal service', 'Leather reclining interior & chilled water', 'Uniformed professional licensed Arabic/English chauffeur', 'Flight tracking & guaranteed zero delay'],
      image: '/images/vip_airport_fleet_exterior_1795890782543.jpg',
      imageRemoved: false,
    },
    {
      id: 'Haramain Train Booking',
      title: 'Haramain High-Speed Bullet Train (300 km/h)',
      arabicTitle: 'قطار الحرمين السريع 300 كم/س',
      category: 'transport',
      retailPriceSar: 250,
      agentPriceSar: 245,
      unit: 'Per Seat Reserved Ticket',
      capacity: 'Economy & Business Class Reserved Seats',
      features: ['Travel between Makkah and Madinah in only 2h 15m', '300 km/h smooth bullet rail through Desert Oasis', 'Spacious seats with power outlets & onboard cafe', 'VIP transfers between hotel and train stations'],
      image: '/images/transport_haramain_train_1792440912529.jpg',
      imageRemoved: false,
    },
    {
      id: 'Family Van (Staria / HiAce)',
      title: 'Family Van (Hyundai Staria VIP 7-9 Seats)',
      arabicTitle: 'حافلة عائلية فاخرة (هيونداي ستاريا VIP)',
      category: 'transport',
      retailPriceSar: 320,
      agentPriceSar: 310,
      unit: 'Per Route Transfer',
      capacity: 'Up to 7 - 9 Passengers + 6 Large Bags',
      features: ['Modern futuristic family MPV with spacious dual AC cabin', 'Captain chairs with extra legroom for elderly & kids', 'Rear luggage compartment & high-roof comfort', 'Experienced licensed driver with live GPS dispatch & zero delays'],
      image: '/images/transport_staria_van_1793542337830.jpg',
      imageRemoved: false,
    },
    {
      id: 't-hiace',
      title: 'Executive Family Van (Toyota HiAce High-Roof 11 Seats)',
      arabicTitle: 'فان عائلي تنفيذي (تويوتا هايس هاي روف 11 راكب)',
      category: 'transport',
      retailPriceSar: 340,
      agentPriceSar: 330,
      unit: 'Per Route Transfer',
      capacity: 'Up to 11 Passengers + 8 Large Bags',
      features: ['High-roof spacious cabin with individual passenger AC vents', 'Full family group luggage space & baby car seat ready', 'Direct Makkah, Madinah & Jeddah airport transfers', 'Licensed bilingual chauffeur with luggage assistance'],
      image: '/images/transport_hiace_fleet_1793619933516.jpg',
      imageRemoved: false,
    },
    {
      id: 'Shared Bus/Coaches',
      title: 'Mercedes VIP 49-Seater Luxury Coach Bus',
      arabicTitle: 'حافلات مرسيدس السياحية الفاخرة 49 راكب',
      category: 'transport',
      retailPriceSar: 1800,
      agentPriceSar: 1790,
      unit: 'Per Bus (Full Group Transfer)',
      capacity: '49 Passengers + Full Underfloor Luggage Compartment',
      features: ['Ideal for Umrah delegation groups and travel agent batches', 'High-capacity dual AC, PA microphone system', 'Dedicated bilingual group coordinator and driver', 'KSA Naqaba certified and insured fleet'],
      image: '/images/transport_luxury_bus_1792440914113.jpg',
      imageRemoved: false,
    },
    {
      id: 't-coaster',
      title: 'Toyota Coaster VIP 22-Seater Coach',
      arabicTitle: 'تويوتا كوستر 22 راكب للمجموعات العائلية',
      category: 'transport',
      retailPriceSar: 850,
      agentPriceSar: 840,
      unit: 'Per Transfer / Route',
      capacity: '22 Passengers + 15 Bags',
      features: ['Medium family groups & delegation transfers', 'Excellent agility for Makkah & Madinah Ziyaraat', 'Rear luggage compartment & high-roof comfort', 'Flexible itinerary with driver standby'],
      image: '/images/transport_coaster_vip_1793619996639.jpg',
      imageRemoved: false,
    },
    {
      id: 'Private Taxi',
      title: 'Toyota Camry / Hyundai Sonata Private Sedan',
      arabicTitle: 'سيارات سيدان خاصة مريحة للمعتمرين',
      category: 'transport',
      retailPriceSar: 250,
      agentPriceSar: 240,
      unit: 'Per City Transfer',
      capacity: '3 - 4 Passengers + 2 Bags',
      features: ['Point-to-point intercity and airport transfers', 'Clean recent-model air-conditioned sedans', '24/7 on-call dispatch across Makkah & Madinah', 'Toll charges and parking fees included'],
      image: '/images/transport_sedan_chauffeur_1792440914624.jpg',
      imageRemoved: false,
    },
  ];

  const transportProducts = defaultTransportProducts.map((tp) => {
    const adminMatch = propTransportPackages?.find((p) => p.id === tp.id);
    if (!adminMatch) return tp;
    return {
      ...tp,
      title: adminMatch.title || tp.title,
      retailPriceSar: adminMatch.baseFareSar,
      agentPriceSar: adminMatch.agentFareSar,
      capacity: adminMatch.capacity || tp.capacity,
      features: adminMatch.features?.length ? adminMatch.features : tp.features,
      image: adminMatch.imageRemoved ? '' : adminMatch.image || tp.image,
      imageRemoved: Boolean(adminMatch.imageRemoved && !adminMatch.image),
    };
  });

  // Ground packages synced with Admin-edited umrahPackages
  const defaultUmrahPackages = [
    {
      id: 'pkg-royal',
      title: 'Royal Kaaba Front VIP 5-Star Package (10 Days)',
      arabicTitle: 'الباقة الملكية الفاخرة إطلالة الكعبة المشرفة (10 أيام)',
      category: 'packages',
      retailPriceSar: 8900,
      agentPriceSar: 8890,
      duration: '5 Nights Makkah + 5 Nights Madinah',
      features: [
        'Makkah: Fairmont Clock Royal Tower / Swissôtel Kaaba View Suite',
        'Madinah: The Oberoi / Dar Al Taqwa Haram Piazza Front Suite',
        'Direct Private GMC Yukon XL VIP Chauffeur transfers throughout',
        'Fast-Track Umrah Visa + Comprehensive Health Insurance',
        'Guided Makkah & Madinah Ziyaraat with Islamic Scholar',
        'Haramain Bullet Train Business Class between Holy Cities',
      ],
      image: '/images/umrah_packages_banner_1796329758853.jpg',
      imageRemoved: false,
    },
    {
      id: 'pkg-executive',
      title: 'Executive 5-Star Family Umrah Package (7 Days)',
      arabicTitle: 'باقة العمرة العائلية التنفيذية 5 نجوم (7 أيام)',
      category: 'packages',
      retailPriceSar: 4950,
      agentPriceSar: 4940,
      duration: '4 Nights Makkah + 3 Nights Madinah',
      features: [
        'Makkah: Pullman ZamZam Makkah / Hyatt Regency Jabal Omar',
        'Madinah: Madinah Hilton / Anwar Al Madinah Mövenpick',
        'Toyota Coaster / GMC Yukon Airport & Intercity transfers',
        'Full Umrah E-Visa issuance for all family members',
        'Ziyaraat to Cave Hira, Mount Uhud, and Masjid Quba',
        'Daily luxury buffet breakfast included',
      ],
      image: '/images/hotel_luxury_reception_lobby_1792499236830.jpg',
      imageRemoved: false,
    },
    {
      id: 'pkg-economy',
      title: 'Smart Economy Umrah Group Package (14 Days)',
      arabicTitle: 'باقة العمرة الاقتصادية الذكية للوفود (14 يوماً)',
      category: 'packages',
      retailPriceSar: 2450,
      agentPriceSar: 2440,
      duration: '8 Nights Makkah + 6 Nights Madinah',
      features: [
        'Makkah: Al Kiswah Towers / Anwar Al Deafah (24/7 Free Haram Shuttle)',
        'Madinah: Taiba Front / Dallah Taibah Markaziyah hotel',
        'Sharing / Quad / Quint family rooms with air conditioning',
        'Group AC coach transportation and airport greeting',
        'Umrah Visa processing & on-ground group leader',
        'Zamzam 5L water packing and departure assistance',
      ],
      image: '/images/madinah_hotels_banner_1796329758351.jpg',
      imageRemoved: false,
    },
  ];

  const umrahPackages =
    propUmrahPackages && propUmrahPackages.length > 0
      ? propUmrahPackages.map((pkg, idx) => {
          const fallback = defaultUmrahPackages[idx % defaultUmrahPackages.length];
          return {
            id: pkg.id,
            title: pkg.title,
            arabicTitle: pkg.arabicTitle,
            category: 'packages',
            retailPriceSar: pkg.retailPriceSar,
            agentPriceSar: pkg.agentPriceSar,
            duration: pkg.duration,
            features: pkg.features?.length ? pkg.features : fallback.features,
            image: pkg.imageRemoved ? '' : pkg.image || fallback.image,
            imageRemoved: Boolean(pkg.imageRemoved && !pkg.image),
          };
        })
      : defaultUmrahPackages;

  const royalPkgLive = umrahPackages.find((p) => p.id === 'pkg-royal') || umrahPackages[0];
  const haramainLive = transportProducts.find((t) => t.id === 'Haramain Train Booking');
  const gmcLive = transportProducts.find((t) => t.id === 'Private Luxury Car');
  const fairmontLive = hotelsList.find((h) => h.id === 'mak-fairmont-clock-royal');
  const oberoiLive = hotelsList.find((h) => h.id === 'mad-oberoi');
  const swissotelLive = hotelsList.find((h) => h.id === 'mak-swissotel-makkah');

  const bestCollectionItems = [
    {
      id: 'bc-fairmont',
      badge: '#1 Best Collection',
      title: fairmontLive?.name || 'Makkah Clock Royal Tower, A Fairmont Hotel',
      arabicTitle: fairmontLive?.arabicName || 'فندق برج ساعة مكة الملكي فيرمونت',
      subtitle: 'Full Kaaba / Haram Panoramic View · 50m to Haram',
      retailPriceSar: fairmontLive?.pricePerNightSar ?? 1250,
      agentPriceSar: fairmontLive?.agentRateSar ?? Math.max(1, (fairmontLive?.pricePerNightSar ?? 1250) - 10),
      unitLabel: '/ night',
      rateCaption: 'Starting From:',
      categoryName: 'Best Collection Hotel',
      imgCategory: 'makkah' as ImageCategory,
      image: fairmontLive?.imageRemoved ? '' : fairmontLive?.imageCustom ? fairmontLive.image : '/images/best_collection_luxury_suite_1793872019639.jpg',
      imageRemoved: Boolean(fairmontLive?.imageRemoved && !fairmontLive?.image),
    },
    {
      id: 'bc-oberoi',
      badge: 'Madinah #1 Luxury',
      title: oberoiLive?.name || 'The Oberoi, Madina',
      arabicTitle: oberoiLive?.arabicName || 'فندق أوبروي المدينة المنورة',
      subtitle: "Green Dome & Haram Courtyard View · 30m to Prophet's Mosque",
      retailPriceSar: oberoiLive?.pricePerNightSar ?? 1450,
      agentPriceSar: oberoiLive?.agentRateSar ?? Math.max(1, (oberoiLive?.pricePerNightSar ?? 1450) - 10),
      unitLabel: '/ night',
      rateCaption: 'Starting From:',
      categoryName: 'Best Collection Hotel',
      imgCategory: 'madinah' as ImageCategory,
      image: oberoiLive?.imageRemoved ? '' : oberoiLive?.imageCustom ? oberoiLive.image : '/images/catalogue_madinah_courtyard_1794844352575.jpg',
      imageRemoved: Boolean(oberoiLive?.imageRemoved && !oberoiLive?.image),
    },
    {
      id: 'bc-haramain',
      badge: 'High-Speed Rail + VIP',
      title: haramainLive?.title || 'Haramain Bullet Train & VIP Chauffeur Transfer',
      arabicTitle: 'قطار الحرمين السريع مع استقبال وتوصيل خاص',
      subtitle: '300 km/h Business & Economy + Private Station Chauffeur',
      retailPriceSar: haramainLive?.retailPriceSar ?? 250,
      agentPriceSar: haramainLive?.agentPriceSar ?? 245,
      unitLabel: '/ seat',
      rateCaption: 'Reserved Seat:',
      categoryName: 'Best Collection Transport',
      imgCategory: 'train' as ImageCategory,
      image: haramainLive?.imageRemoved ? '' : haramainLive?.image || '/images/catalogue_haramain_vip_1794844352681.jpg',
      imageRemoved: Boolean(haramainLive?.imageRemoved),
    },
    {
      id: 'bc-gmc',
      badge: 'VIP Fleet Choice',
      title: gmcLive?.title || 'GMC Yukon XL / Suburban VIP SUV',
      arabicTitle: 'جي إم سي يوكن إكس إل دفع رباعي لكبار الشخصيات',
      subtitle: 'Up to 7 Passengers + 7 Large Bags · Airport & Intercity Meet',
      retailPriceSar: gmcLive?.retailPriceSar ?? 450,
      agentPriceSar: gmcLive?.agentPriceSar ?? 440,
      unitLabel: '/ route',
      rateCaption: 'Transfer Route:',
      categoryName: 'Best Collection Transport',
      imgCategory: 'transport' as ImageCategory,
      image: gmcLive?.imageRemoved ? '' : gmcLive?.image || '/images/best_collection_vip_transport_1793872018905.jpg',
      imageRemoved: Boolean(gmcLive?.imageRemoved),
    },
    {
      id: 'bc-makkah-twilight',
      badge: 'Haram Panorama Suite',
      title: swissotelLive?.name || 'Swissotel Makkah & Abraj Twilight Sanctuary Suite',
      arabicTitle: swissotelLive?.arabicName || 'أجنحة سويس أوتيل مكة بإطلالة بانورامية على الحرم',
      subtitle: 'Direct Haram Esplanade Access · Twilight Sanctuary Terrace',
      retailPriceSar: swissotelLive?.pricePerNightSar ?? 1180,
      agentPriceSar: swissotelLive?.agentRateSar ?? Math.max(1, (swissotelLive?.pricePerNightSar ?? 1180) - 10),
      unitLabel: '/ night',
      rateCaption: 'Starting From:',
      categoryName: 'Best Collection Hotel',
      imgCategory: 'makkah' as ImageCategory,
      image: swissotelLive?.imageRemoved ? '' : swissotelLive?.imageCustom ? swissotelLive.image : '/images/catalogue_makkah_panorama_1794844352642.jpg',
      imageRemoved: Boolean(swissotelLive?.imageRemoved && !swissotelLive?.image),
    },
    {
      id: 'bc-royal-pkg',
      badge: 'Signature Package',
      title: royalPkgLive?.title || 'Royal Kaaba Front VIP 5-Star Package (10 Days)',
      arabicTitle: royalPkgLive?.arabicTitle || 'الباقة الملكية الفاخرة إطلالة الكعبة المشرفة',
      subtitle: royalPkgLive?.duration || '5 Nights Makkah + 5 Nights Madinah · Private GMC Yukon Chauffeur',
      retailPriceSar: royalPkgLive?.retailPriceSar ?? 8900,
      agentPriceSar: royalPkgLive?.agentPriceSar ?? 8890,
      unitLabel: '/ pilgrim',
      rateCaption: 'Package Rate:',
      categoryName: 'Best Collection Package',
      imgCategory: 'makkah' as ImageCategory,
      image: royalPkgLive?.imageRemoved ? '' : royalPkgLive?.image || '/images/umrah_packages_banner_1796329758853.jpg',
      imageRemoved: Boolean(royalPkgLive?.imageRemoved),
    },
  ];

  // Filter items based on active category and search
  const makkahHotels = hotelsList.filter((h) => h.city === 'Makkah');
  const madinahHotels = hotelsList.filter((h) => h.city === 'Madinah');

  const matchesSearch = (text: string) => {
    if (!searchQuery.trim()) return true;
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  const handlePrintCatalog = () => {
    window.print();
  };

  const loadImageAsJpegDataUrl = async (
    srcPath: string | undefined,
    category: ImageCategory,
    cache: Map<string, string | null>,
    targetW = 480,
    targetH = 300,
    fit: 'cover' | 'contain' = 'cover',
    bgHex = '#071026'
  ): Promise<string | null> => {
    const resolved = getCleanImageUrl(srcPath, category);
    const cacheKey = `${resolved}|${targetW}x${targetH}|${fit}|${bgHex}`;
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey) || null;
    }

    const isSameOriginUrl = (url: string) => {
      if (url.startsWith('data:') || url.startsWith('blob:')) return true;
      try {
        const parsed = new URL(url, window.location.href);
        return parsed.origin === window.location.origin;
      } catch {
        return url.startsWith('/');
      }
    };

    const drawToJpegDataUrl = (source: HTMLImageElement | ImageBitmap, natW: number, natH: number): string | null => {
      if (!natW || !natH) return null;
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, targetW, targetH);

      const scale =
        fit === 'contain'
          ? Math.min(targetW / natW, targetH / natH)
          : Math.max(targetW / natW, targetH / natH);
      const drawW = natW * scale;
      const drawH = natH * scale;
      const dx = (targetW - drawW) / 2;
      const dy = (targetH - drawH) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source, dx, dy, drawW, drawH);
      return canvas.toDataURL('image/jpeg', 0.95);
    };

    const tryFromDom = (url: string): string | null => {
      if (!isSameOriginUrl(url)) return null;
      try {
        const targetPath = new URL(url, window.location.href).pathname;
        const domImgs = Array.from(document.querySelectorAll('img'));
        for (const el of domImgs) {
          if (!el.complete || el.naturalWidth === 0) continue;
          const elSrc = el.currentSrc || el.src;
          if (!elSrc || !isSameOriginUrl(elSrc)) continue;
          const elPath = new URL(elSrc, window.location.href).pathname;
          if (elPath === targetPath) {
            const dataUrl = drawToJpegDataUrl(el, el.naturalWidth, el.naturalHeight);
            if (dataUrl) return dataUrl;
          }
        }
      } catch {
        // Ignore DOM fallback errors and continue to fetch
      }
      return null;
    };

    const tryViaFetchBlob = async (url: string): Promise<string | null> => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 5000);
      try {
        const sameOrigin = isSameOriginUrl(url);
        const res = await fetch(url, {
          credentials: sameOrigin ? 'include' : 'omit',
          mode: sameOrigin ? 'same-origin' : 'cors',
          signal: controller.signal,
        });
        if (!res.ok) return null;
        const blob = await res.blob();
        if ((blob.type && !blob.type.startsWith('image/')) || blob.size < 100) return null;

        if (typeof createImageBitmap === 'function') {
          try {
            const bitmap = await createImageBitmap(blob);
            const dataUrl = drawToJpegDataUrl(bitmap, bitmap.width, bitmap.height);
            bitmap.close?.();
            if (dataUrl) return dataUrl;
          } catch {
            // Fall through to ObjectURL Image decoding
          }
        }

        const objUrl = URL.createObjectURL(blob);
        try {
          const img = await new Promise<HTMLImageElement | null>((resolve) => {
            const i = new Image();
            i.onload = () => resolve(i.naturalWidth > 0 ? i : null);
            i.onerror = () => resolve(null);
            i.src = objUrl;
          });
          if (img) {
            return drawToJpegDataUrl(img, img.naturalWidth, img.naturalHeight);
          }
        } finally {
          URL.revokeObjectURL(objUrl);
        }
      } catch {
        return null;
      } finally {
        window.clearTimeout(timer);
      }
      return null;
    };

    const tryViaImageElement = async (url: string): Promise<string | null> => {
      const sameOrigin = isSameOriginUrl(url);
      const imgEl = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        if (!sameOrigin) {
          img.crossOrigin = 'anonymous';
          img.referrerPolicy = 'no-referrer';
        }
        let settled = false;
        const timer = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            resolve(null);
          }
        }, 4500);

        img.onload = () => {
          if (!settled) {
            settled = true;
            window.clearTimeout(timer);
            resolve(img.naturalWidth > 0 && img.naturalHeight > 0 ? img : null);
          }
        };
        img.onerror = () => {
          if (!settled) {
            settled = true;
            window.clearTimeout(timer);
            resolve(null);
          }
        };
        img.src = url;
      });
      if (!imgEl) return null;
      try {
        return drawToJpegDataUrl(imgEl, imgEl.naturalWidth, imgEl.naturalHeight);
      } catch {
        return null;
      }
    };

    const loadCandidate = async (url: string): Promise<string | null> => {
      const domHit = tryFromDom(url);
      if (domHit) return domHit;
      const fetchHit = await tryViaFetchBlob(url);
      if (fetchHit) return fetchHit;
      return tryViaImageElement(url);
    };

    const candidates = Array.from(
      new Set([
        resolved,
        LOCAL_DEFAULT_IMAGES[category] || LOCAL_DEFAULT_IMAGES.general,
        LOCAL_DEFAULT_IMAGES.general,
        CDN_FALLBACK_IMAGES[category] || CDN_FALLBACK_IMAGES.general,
      ])
    );

    for (const candidate of candidates) {
      const dataUrl = await loadCandidate(candidate);
      if (dataUrl) {
        cache.set(cacheKey, dataUrl);
        return dataUrl;
      }
    }

    cache.set(cacheKey, null);
    return null;
  };

  const handleDownloadPdf = async () => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setPdfFeedback(null);

    try {
      const isAgent = false;
      const imgCache = new Map<string, string | null>();
      // 6 top curated properties per Holy City for balanced single-page magazine spreads
      const featuredMakkah = makkahHotels.slice(0, 6);
      const featuredMadinah = madinahHotels.slice(0, 6);

      // Native HD pixel ratios matching exact PDF frame aspect ratios (300-DPI crispness on zoom & print)
      const [
        logoDataUrl,
        coverBannerDataUrl,
        makkahHotelsBannerDataUrl,
        madinahHotelsBannerDataUrl,
        visasBannerDataUrl,
        haramainBannerDataUrl,
        toursBannerDataUrl,
        packagesBannerDataUrl,
        makkahExtraImgs,
        madinahExtraImgs,
        bestCollectionImgs,
        makkahHotelImgs,
        madinahHotelImgs,
        visaImgs,
        transportImgs,
        tourImgs,
        packageImgs,
      ] = await Promise.all([
        // Logo box on PDF: 43mm x 24mm (ratio 1.79)
        loadImageAsJpegDataUrl(COMPANY_LOGO, 'general', imgCache, 900, 502, 'contain', '#071026'),
        // Cover Panorama Banner: 186mm x 50mm (ratio 3.72)
        loadImageAsJpegDataUrl('/images/catalogue_makkah_panorama_1794844352642.jpg', 'makkah', imgCache, 1376, 370),
        // Makkah Hotels Hero Banner: 186mm x 40mm (ratio 4.65)
        loadImageAsJpegDataUrl('/images/makkah_hotels_banner_1796329756157.jpg', 'makkah', imgCache, 1376, 296),
        // Madinah Hotels Hero Banner: 186mm x 40mm (ratio 4.65)
        loadImageAsJpegDataUrl('/images/madinah_hotels_banner_1796329758351.jpg', 'madinah', imgCache, 1376, 296),
        // Saudi Visas Hero Banner: 186mm x 36mm (ratio 5.17)
        loadImageAsJpegDataUrl('/images/saudi_visas_banner_1796329757129.jpg', 'visa', imgCache, 1376, 266),
        // VIP Transport & Haramain Hero Banner: 186mm x 34mm (ratio 5.47)
        loadImageAsJpegDataUrl('/images/catalogue_haramain_vip_1794844352681.jpg', 'transport', imgCache, 1376, 251),
        // Ziyaraat & Heritage Tours Hero Banner: 186mm x 35mm (ratio 5.31)
        loadImageAsJpegDataUrl('/images/ziyaraat_tours_banner_1796329757853.jpg', 'tours', imgCache, 1376, 259),
        // All-Inclusive Umrah Packages Hero Banner: 186mm x 36mm (ratio 5.17)
        loadImageAsJpegDataUrl('/images/umrah_packages_banner_1796329758853.jpg', 'makkah', imgCache, 1376, 266),
        // Extra HD Gallery Strip Photos for Makkah & Madinah Directory pages (90mm x 38mm, ratio 2.37)
        Promise.all([
          loadImageAsJpegDataUrl('/images/makkah_kaaba_panoramic_view_1795890779811.jpg', 'makkah', imgCache, 960, 405),
          loadImageAsJpegDataUrl('/images/hotel_makkah_kaaba_suite_1792499208994.jpg', 'makkah', imgCache, 960, 405),
        ]),
        Promise.all([
          loadImageAsJpegDataUrl('/images/madinah_nabawi_dome_view_1795890780114.jpg', 'madinah', imgCache, 960, 405),
          loadImageAsJpegDataUrl('/images/hotel_madinah_prophet_suite_1792499223053.jpg', 'madinah', imgCache, 960, 405),
        ]),
        // Best Collection cards: photo frame 86mm x 26mm (ratio 3.31)
        Promise.all(
          bestCollectionItems.map((item) =>
            item.imageRemoved
              ? Promise.resolve(null)
              : loadImageAsJpegDataUrl(item.image, item.imgCategory, imgCache, 1140, 345)
          )
        ),
        // Featured Makkah Hotel cards: photo frame 86mm x 34mm (ratio 2.53)
        Promise.all(
          featuredMakkah.map((h, idx) => {
            const visual = getHotelVisualPresentation(h, idx);
            return visual.isRemoved
              ? Promise.resolve(null)
              : loadImageAsJpegDataUrl(visual.src, 'makkah', imgCache, 1140, 451);
          })
        ),
        // Featured Madinah Hotel cards: photo frame 86mm x 34mm (ratio 2.53)
        Promise.all(
          featuredMadinah.map((h, idx) => {
            const visual = getHotelVisualPresentation(h, idx + 60);
            return visual.isRemoved
              ? Promise.resolve(null)
              : loadImageAsJpegDataUrl(visual.src, 'madinah', imgCache, 1140, 451);
          })
        ),
        // Service horizontal cards (Visas, Transport, Tours, Packages): HD 920 x 520 (ratio 1.77)
        Promise.all(
          visaProducts.map((v) =>
            v.imageRemoved
              ? Promise.resolve(null)
              : loadImageAsJpegDataUrl(v.image, 'visa', imgCache, 920, 520)
          )
        ),
        Promise.all(
          transportProducts.map((t) =>
            t.imageRemoved
              ? Promise.resolve(null)
              : loadImageAsJpegDataUrl(t.image, 'transport', imgCache, 920, 520)
          )
        ),
        Promise.all(
          activeTours.map((tour) =>
            tour.imageRemoved && !tour.image
              ? Promise.resolve(null)
              : loadImageAsJpegDataUrl(tour.image, 'tours', imgCache, 920, 520)
          )
        ),
        Promise.all(
          umrahPackages.map((pkg) =>
            pkg.imageRemoved
              ? Promise.resolve(null)
              : loadImageAsJpegDataUrl(pkg.image, 'makkah', imgCache, 920, 520)
          )
        ),
      ]);

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageW = 210;
      const pageH = 297;
      const margin = 12;
      const contentW = pageW - margin * 2;
      const contentTopY = 17; // leaves room for consistent running mini-header on pages >= 2
      const maxY = 278; // leaves 6mm clear margin above footer bar at y=284

      // Luxury Palette: Royal Makkah Navy, Sacred Gold, Sanctuary Emerald, Warm Alabaster Paper
      const C_NAVY: [number, number, number] = [7, 16, 38];
      const C_NAVY_MID: [number, number, number] = [15, 34, 74];
      const C_GOLD: [number, number, number] = [212, 175, 55];
      const C_CHAMPAGNE: [number, number, number] = [246, 231, 180];
      const C_IVORY_BG: [number, number, number] = [250, 248, 243];
      const C_CREAM_CARD: [number, number, number] = [255, 255, 255];
      const C_CREAM_TINT: [number, number, number] = [247, 242, 229];
      const C_BORDER_GOLD: [number, number, number] = [224, 211, 176];
      const C_EMERALD: [number, number, number] = [15, 118, 110];
      const C_AMBER_TEXT: [number, number, number] = [146, 64, 14];
      const C_INK: [number, number, number] = [15, 23, 42];
      const C_MUTED: [number, number, number] = [71, 85, 105];

      const paintWarmPageBackground = () => {
        doc.setFillColor(...C_IVORY_BG);
        doc.rect(0, 0, pageW, pageH, 'F');
      };

      const startCleanPage = () => {
        doc.addPage();
        paintWarmPageBackground();
        return contentTopY;
      };

      const trunc = (str: string, maxLen: number) => {
        const clean = sanitizePdfText(str);
        return clean.length > maxLen ? `${clean.slice(0, maxLen - 2)}..` : clean;
      };

      const addImgToDoc = (dataUrl: string | null, x: number, yPos: number, w: number, h: number) => {
        if (!dataUrl) return false;
        try {
          const fmt = dataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
          doc.addImage(dataUrl, fmt, x, yPos, w, h, undefined, 'MEDIUM');
          return true;
        } catch {
          return false;
        }
      };

      const drawSectionHeading = (title: string, subtitle: string, startY: number): number => {
        let curY = startY;
        if (curY > 250) {
          curY = startCleanPage();
        }
        doc.setFillColor(...C_NAVY);
        doc.roundedRect(margin, curY, contentW, 12, 2, 2, 'F');
        doc.setFillColor(...C_GOLD);
        doc.rect(margin, curY, 3, 12, 'F');
        doc.setTextColor(...C_CHAMPAGNE);
        doc.setFontSize(10.5);
        doc.setFont('helvetica', 'bold');
        doc.text(sanitizePdfText(title), margin + 6, curY + 5.2);
        doc.setTextColor(203, 213, 225);
        doc.setFontSize(7.4);
        doc.setFont('helvetica', 'normal');
        doc.text(sanitizePdfText(subtitle), margin + 6, curY + 9.8);
        return curY + 15;
      };

      // =========================================================================
      // PAGE 1: EXECUTIVE BROCHURE COVER + NAJMAT SAFAR LOGO + MOBILE HOTLINES
      // =========================================================================
      paintWarmPageBackground();

      // Deep Navy Masthead with Gold Accent Line
      doc.setFillColor(...C_NAVY);
      doc.rect(0, 0, pageW, 41, 'F');
      doc.setFillColor(...C_GOLD);
      doc.rect(0, 41, pageW, 1.4, 'F');

      // Settled Najmat Safar Official Logo Frame (43mm x 24mm exact 1.79 ratio)
      doc.setDrawColor(...C_GOLD);
      doc.setLineWidth(0.4);
      doc.roundedRect(margin, 5, 43, 24, 1.5, 1.5, 'D');
      const hasLogo = addImgToDoc(logoDataUrl, margin + 0.4, 5.4, 42.2, 23.2);

      const headerTextX = hasLogo ? margin + 47 : margin;
      doc.setTextColor(...C_GOLD);
      doc.setFontSize(16.5);
      doc.setFont('helvetica', 'bold');
      doc.text('NAJMAT SAFAR SERVICE COMPANY', headerTextX, 12);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9.2);
      doc.setFont('helvetica', 'bold');
      doc.text('Executive Illustrated Hospitality & Pilgrimage Catalogue (2026 / 1448H)', headerTextX, 18);

      doc.setTextColor(203, 213, 225);
      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.text(
        'Head Office: Makkah Al-Mukarramah, KSA  |  Licensed Umrah & Luxury Ground Operations',
        headerTextX,
        23.5
      );
      doc.text(
        `Email: ${RESERVATIONS_MANAGER_EMAIL}  |  Operations Email: ${OPERATIONS_EMAIL}`,
        headerTextX,
        28
      );

      // Direct Mobile & WhatsApp Strip inside Masthead
      doc.setFillColor(...C_NAVY_MID);
      doc.roundedRect(margin, 31.2, contentW, 7.6, 1.2, 1.2, 'F');
      doc.setTextColor(...C_CHAMPAGNE);
      doc.setFontSize(7.4);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `KSA Mob: ${RESERVATIONS_MANAGER_PHONE} (${RESERVATIONS_MANAGER_NAME})   |   WhatsApp 24/7: ${CONTACT_WHATSAPP}   |   Ops Mob: ${OPERATIONS_PHONE}`,
        margin + 3,
        36.2
      );
      doc.setTextColor(...C_GOLD);
      doc.setFontSize(7.2);
      doc.text(
        isAgent ? 'B2B AGENT NET TARIFF' : 'PILGRIM RETAIL TARIFF',
        pageW - margin - 3,
        36.2,
        { align: 'right' }
      );

      // Cover Makkah Sanctuary Panorama Banner (186mm x 50mm settled ratio)
      let y = 45;
      if (coverBannerDataUrl) {
        doc.setDrawColor(...C_BORDER_GOLD);
        doc.setLineWidth(0.35);
        doc.roundedRect(margin, y, contentW, 50, 2, 2, 'D');
        addImgToDoc(coverBannerDataUrl, margin + 0.5, y + 0.5, contentW - 1, 49);
        doc.setFillColor(...C_NAVY);
        doc.rect(margin + 0.5, y + 37.5, contentW - 1, 12, 'F');
        doc.setTextColor(...C_GOLD);
        doc.setFontSize(9.5);
        doc.setFont('helvetica', 'bold');
        doc.text(
          'OFFICIAL SAUDI PILGRIMAGE, LUXURY HOSPITALITY & VIP GROUND OPERATIONS',
          margin + 4.5,
          y + 42.5
        );
        doc.setTextColor(226, 232, 240);
        doc.setFontSize(7.4);
        doc.setFont('helvetica', 'normal');
        doc.text(
          'Makkah & Madinah Haram-Front Hotels  |  Saudi E-Visas  |  GMC Yukon & Haramain Bullet Train  |  Guided Ziyaraat',
          margin + 4.5,
          y + 47
        );
        y += 53.5;
      }

      y = drawSectionHeading(
        'Najmat Safar "Best Collection" VIP Showcase',
        'Top-rated Kaaba & Prophet Mosque suites, Haramain Bullet Train & Royal Packages',
        y
      );

      // 2-column x 3-row Photo Showcase Grid on Cover Page (Fits cleanly above footer)
      const bcCardW = (contentW - 6) / 2;
      const bcCardH = 45.5;
      bestCollectionItems.forEach((item, idx) => {
        const col = idx % 2;
        if (col === 0 && y + bcCardH > maxY) {
          y = startCleanPage();
        }
        const cardX = margin + col * (bcCardW + 6);
        const price = isAgent ? item.agentPriceSar : item.retailPriceSar;

        doc.setFillColor(...C_CREAM_CARD);
        doc.setDrawColor(...C_BORDER_GOLD);
        doc.setLineWidth(0.35);
        doc.roundedRect(cardX, y, bcCardW, bcCardH, 2, 2, 'FD');

        // Photo frame 86mm x 26mm (matching 688x208 exact aspect)
        doc.setFillColor(...C_NAVY);
        doc.rect(cardX + 2, y + 2, bcCardW - 4, 26, 'F');
        addImgToDoc(bestCollectionImgs[idx], cardX + 2, y + 2, bcCardW - 4, 26);

        // Gold badge ribbon at top-left of card
        doc.setFillColor(...C_GOLD);
        doc.rect(cardX + 2, y + 2, 36, 4.8, 'F');
        doc.setTextColor(...C_NAVY);
        doc.setFontSize(6.4);
        doc.setFont('helvetica', 'bold');
        doc.text(trunc(item.badge, 24), cardX + 3.5, y + 5.3);

        doc.setTextColor(...C_INK);
        doc.setFontSize(8.2);
        doc.setFont('helvetica', 'bold');
        doc.text(trunc(item.title, 44), cardX + 3, y + 32.2);

        doc.setTextColor(...C_MUTED);
        doc.setFontSize(6.8);
        doc.setFont('helvetica', 'normal');
        doc.text(trunc(item.subtitle, 52), cardX + 3, y + 36.6);

        // Gold-tinted bottom price bar inside card
        doc.setFillColor(...C_CREAM_TINT);
        doc.roundedRect(cardX + 2, y + 38.6, bcCardW - 4, 5.2, 1, 1, 'F');
        doc.setTextColor(...C_AMBER_TEXT);
        doc.setFontSize(8.4);
        doc.setFont('helvetica', 'bold');
        doc.text(
          `SAR ${price.toLocaleString()} ${sanitizePdfText(item.unitLabel)}`,
          cardX + 3.5,
          y + 42.3
        );

        if (col === 1 || idx === bestCollectionItems.length - 1) {
          y += bcCardH + 3.2;
        }
      });

      // =========================================================================
      // HELPER FOR 2-COLUMN ILLUSTRATED HOTEL SHOWCASE SPREADS (1 FULL PAGE EACH)
      // =========================================================================
      const renderHotelPhotoGrid = (
        hotels: HotelData[],
        imgs: (string | null)[],
        cityLabel: string,
        heroBanner: string | null,
        accentColor: [number, number, number]
      ) => {
        let curY = startCleanPage();
        if (heroBanner) {
          doc.setDrawColor(...C_BORDER_GOLD);
          doc.roundedRect(margin, curY, contentW, 40, 2, 2, 'D');
          addImgToDoc(heroBanner, margin + 0.5, curY + 0.5, contentW - 1, 39);
          doc.setFillColor(...C_NAVY);
          doc.rect(margin + 0.5, curY + 29, contentW - 1, 10.5, 'F');
          doc.setFillColor(...accentColor);
          doc.rect(margin + 0.5, curY + 29, 3, 10.5, 'F');
          doc.setTextColor(...C_CHAMPAGNE);
          doc.setFontSize(10.8);
          doc.setFont('helvetica', 'bold');
          doc.text(`${sanitizePdfText(cityLabel)} - Featured Sanctuary Properties`, margin + 5.5, curY + 35.8);
          curY += 44;
        }

        const cardW = (contentW - 6) / 2;
        const cardH = 62;
        hotels.forEach((hotel, idx) => {
          const col = idx % 2;
          if (col === 0 && curY + cardH > maxY) {
            curY = startCleanPage();
          }
          const cardX = margin + col * (cardW + 6);
          const basePrice = isAgent
            ? (hotel.agentRateSar ?? Math.max(1, hotel.pricePerNightSar - 10))
            : hotel.pricePerNightSar;
          const v = hotel.roomVariants || {
            double: hotel.pricePerNightSar,
            triple: Math.round(hotel.pricePerNightSar * 1.2),
            quad: Math.round(hotel.pricePerNightSar * 1.4),
            quint: Math.round(hotel.pricePerNightSar * 1.6),
            hexa: Math.round(hotel.pricePerNightSar * 1.8),
            sharing: Math.round(hotel.pricePerNightSar * 0.35),
            suite: Math.round(hotel.pricePerNightSar * 2),
          };
          const rateAdj = (key: keyof typeof v) =>
            isAgent ? (hotel.agentRoomVariants?.[key] ?? Math.max(1, v[key] - 10)) : v[key];

          doc.setFillColor(...C_CREAM_CARD);
          doc.setDrawColor(...C_BORDER_GOLD);
          doc.setLineWidth(0.35);
          doc.roundedRect(cardX, curY, cardW, cardH, 2, 2, 'FD');

          // Settled Photo Frame: 86mm x 34mm (matches 688x272 exact 2.53 ratio)
          doc.setFillColor(...C_NAVY);
          doc.rect(cardX + 2, curY + 2, cardW - 4, 34, 'F');
          addImgToDoc(imgs[idx], cardX + 2, curY + 2, cardW - 4, 34);

          // Class & Distance Pill Badge
          doc.setFillColor(...C_NAVY);
          doc.rect(cardX + 2, curY + 2, 42, 5, 'F');
          doc.setTextColor(...C_CHAMPAGNE);
          doc.setFontSize(6.5);
          doc.setFont('helvetica', 'bold');
          doc.text(`${sanitizePdfText(hotel.classTier)} - ${hotel.distanceToHaramMeters}m`, cardX + 3.5, curY + 5.5);

          doc.setTextColor(...C_INK);
          doc.setFontSize(8.5);
          doc.setFont('helvetica', 'bold');
          doc.text(trunc(hotel.name, 42), cardX + 3, curY + 40.5);

          doc.setTextColor(...C_MUTED);
          doc.setFontSize(6.9);
          doc.setFont('helvetica', 'normal');
          doc.text(trunc(hotel.viewType, 52), cardX + 3, curY + 44.8);

          doc.setTextColor(30, 41, 59);
          doc.setFontSize(6.8);
          doc.text(
            `Dbl: ${rateAdj('double')} | Trpl: ${rateAdj('triple')} | Quad: ${rateAdj('quad')} | Suite: ${rateAdj('suite')} SAR`,
            cardX + 3,
            curY + 49.4
          );

          // Gold price banner strip at bottom of hotel card
          doc.setFillColor(...C_CREAM_TINT);
          doc.roundedRect(cardX + 2, curY + 52.2, cardW - 4, 7.6, 1.2, 1.2, 'F');
          doc.setTextColor(...C_AMBER_TEXT);
          doc.setFontSize(8.4);
          doc.setFont('helvetica', 'bold');
          doc.text(`From SAR ${basePrice.toLocaleString()} / night`, cardX + 4, curY + 57.3);

          doc.setTextColor(...accentColor);
          doc.setFontSize(6.6);
          doc.text(isAgent ? 'B2B Net' : 'Direct Rate', cardX + cardW - 4, curY + 57.1, { align: 'right' });

          if (col === 1 || idx === hotels.length - 1) {
            curY += cardH + 4;
          }
        });

        return curY;
      };

      // =========================================================================
      // SEPARATE MAKKAH & MADINAH HOTEL CHAPTERS (BANNERS + SHOWCASE + TABLES)
      // =========================================================================
      const drawHeroBannerWithCaption = (
        bannerUrl: string | null,
        bannerH: number,
        chapterBadge: string,
        titleText: string,
        subtitleText: string,
        accentColor: [number, number, number],
        curY: number
      ) => {
        if (!bannerUrl) return curY;
        doc.setDrawColor(...C_BORDER_GOLD);
        doc.setLineWidth(0.35);
        doc.roundedRect(margin, curY, contentW, bannerH, 2, 2, 'D');
        addImgToDoc(bannerUrl, margin + 0.5, curY + 0.5, contentW - 1, bannerH - 1);

        // Dark Navy Editorial Ribbon along bottom of HD hero photograph
        const ribbonH = 12;
        const ribbonY = curY + bannerH - ribbonH - 0.5;
        doc.setFillColor(...C_NAVY);
        doc.rect(margin + 0.5, ribbonY, contentW - 1, ribbonH, 'F');
        doc.setFillColor(...accentColor);
        doc.rect(margin + 0.5, ribbonY, 3, ribbonH, 'F');

        doc.setTextColor(...accentColor);
        doc.setFontSize(6.8);
        doc.setFont('helvetica', 'bold');
        doc.text(sanitizePdfText(chapterBadge), margin + 5.5, ribbonY + 4.3);

        doc.setTextColor(...C_CHAMPAGNE);
        doc.setFontSize(10.2);
        doc.setFont('helvetica', 'bold');
        doc.text(sanitizePdfText(titleText), margin + 5.5, ribbonY + 9.2);

        doc.setTextColor(203, 213, 225);
        doc.setFontSize(6.9);
        doc.setFont('helvetica', 'normal');
        doc.text(sanitizePdfText(subtitleText), pageW - margin - 4, ribbonY + 9, { align: 'right' });

        return curY + bannerH + 3.5;
      };

      const drawCityGalleryFiller = (
        curY: number,
        photos: (string | null)[],
        captions: string[],
        accentColor: [number, number, number],
        summaryTitle: string,
        summaryLine1: string,
        summaryLine2: string
      ) => {
        const remaining = maxY - curY;
        if (remaining < 54) return curY;

        let gY = curY + 5;
        const photoW = (contentW - 6) / 2;
        const photoH = Math.min(42, Math.max(32, remaining - 30));

        photos.slice(0, 2).forEach((photo, pIdx) => {
          const px = margin + pIdx * (photoW + 6);
          doc.setFillColor(...C_CREAM_CARD);
          doc.setDrawColor(...C_BORDER_GOLD);
          doc.setLineWidth(0.35);
          doc.roundedRect(px, gY, photoW, photoH + 7, 2, 2, 'FD');
          doc.setFillColor(...C_NAVY);
          doc.rect(px + 1.5, gY + 1.5, photoW - 3, photoH - 1.5, 'F');
          addImgToDoc(photo, px + 1.5, gY + 1.5, photoW - 3, photoH - 1.5);

          doc.setTextColor(...C_NAVY_MID);
          doc.setFontSize(7);
          doc.setFont('helvetica', 'bold');
          doc.text(sanitizePdfText(captions[pIdx] || ''), px + 3, gY + photoH + 4.5);
        });

        gY += photoH + 10;
        if (gY + 18 <= maxY) {
          doc.setFillColor(...C_CREAM_TINT);
          doc.setDrawColor(...accentColor);
          doc.setLineWidth(0.4);
          doc.roundedRect(margin, gY, contentW, 17, 1.8, 1.8, 'FD');
          doc.setFillColor(...accentColor);
          doc.rect(margin, gY, 3, 17, 'F');

          doc.setTextColor(...C_INK);
          doc.setFontSize(8.2);
          doc.setFont('helvetica', 'bold');
          doc.text(sanitizePdfText(summaryTitle), margin + 5.5, gY + 5.8);

          doc.setTextColor(...C_MUTED);
          doc.setFontSize(7.1);
          doc.setFont('helvetica', 'normal');
          doc.text(sanitizePdfText(summaryLine1), margin + 5.5, gY + 10.4);
          doc.text(sanitizePdfText(summaryLine2), margin + 5.5, gY + 14.5);
          gY += 19;
        }
        return gY;
      };

      const renderCityHotelDirectory = (
        cityHotels: HotelData[],
        cityTitle: string,
        chapterBadge: string,
        accentColor: [number, number, number],
        extraPhotos: (string | null)[],
        extraCaptions: string[],
        summaryTitle: string,
        summaryLine1: string,
        summaryLine2: string
      ) => {
        y = startCleanPage();
        y = drawSectionHeading(
          `${cityTitle} (${cityHotels.length} Verified Properties)`,
          isAgent
            ? `${chapterBadge} - SAR / Night B2B Agent Net Tariff (Thu/Fri Weekend & High Season Uplifts Apply)`
            : `${chapterBadge} - SAR / Night Official Pilgrim Tariff (Thu/Fri Weekend & High Season Uplifts Apply)`,
          y
        );

        const drawHotelTableHeader = (tableY: number) => {
          doc.setFillColor(...C_NAVY_MID);
          doc.rect(margin, tableY, contentW, 7, 'F');
          doc.setFillColor(...accentColor);
          doc.rect(margin, tableY, 2.5, 7, 'F');
          doc.setTextColor(...C_CHAMPAGNE);
          doc.setFontSize(7.1);
          doc.setFont('helvetica', 'bold');
          doc.text('#', margin + 4, tableY + 4.8);
          doc.text('Property Name', margin + 11, tableY + 4.8);
          doc.text('Tier & Haram Dist.', margin + 92, tableY + 4.8);
          doc.text('Dbl', margin + 129, tableY + 4.8);
          doc.text('Trpl', margin + 142, tableY + 4.8);
          doc.text('Quad', margin + 155, tableY + 4.8);
          doc.text('Hexa', margin + 168, tableY + 4.8);
          doc.text('Suite', margin + 181, tableY + 4.8);
          return tableY + 7;
        };

        y = drawHotelTableHeader(y);
        cityHotels.forEach((h, idx) => {
          if (y + 6 > maxY) {
            y = startCleanPage();
            y = drawHotelTableHeader(y);
          }
          const v = h.roomVariants || {
            double: h.pricePerNightSar,
            triple: Math.round(h.pricePerNightSar * 1.2),
            quad: Math.round(h.pricePerNightSar * 1.4),
            quint: Math.round(h.pricePerNightSar * 1.6),
            hexa: Math.round(h.pricePerNightSar * 1.8),
            sharing: Math.round(h.pricePerNightSar * 0.35),
            suite: Math.round(h.pricePerNightSar * 2),
          };
          const adj = (key: keyof typeof v) =>
            isAgent ? (h.agentRoomVariants?.[key] ?? Math.max(1, v[key] - 10)) : v[key];

          if (idx % 2 === 0) {
            doc.setFillColor(...C_CREAM_CARD);
          } else {
            doc.setFillColor(...C_CREAM_TINT);
          }
          doc.rect(margin, y, contentW, 5.8, 'F');
          doc.setDrawColor(229, 224, 210);
          doc.setLineWidth(0.15);
          doc.line(margin, y + 5.8, margin + contentW, y + 5.8);

          doc.setTextColor(...C_MUTED);
          doc.setFontSize(6.8);
          doc.setFont('helvetica', 'normal');
          doc.text(String(idx + 1), margin + 4, y + 4.1);

          doc.setTextColor(...C_INK);
          doc.setFont('helvetica', 'bold');
          doc.text(trunc(h.name, 44), margin + 11, y + 4.1);

          doc.setTextColor(...(h.city === 'Madinah' ? C_EMERALD : C_NAVY_MID));
          doc.setFont('helvetica', 'bold');
          doc.text(trunc(`${h.classTier} - ${h.distanceToHaramMeters}m`, 19), margin + 92, y + 4.1);

          doc.setTextColor(...C_INK);
          doc.setFont('helvetica', 'normal');
          doc.text(String(adj('double')), margin + 129, y + 4.1);
          doc.text(String(adj('triple')), margin + 142, y + 4.1);
          doc.text(String(adj('quad')), margin + 155, y + 4.1);
          doc.text(String(adj('hexa')), margin + 168, y + 4.1);

          doc.setTextColor(...C_AMBER_TEXT);
          doc.setFont('helvetica', 'bold');
          doc.text(h.hasSuites === false ? '-' : String(adj('suite')), margin + 181, y + 4.1);
          y += 5.8;
        });

        y = drawCityGalleryFiller(
          y,
          extraPhotos,
          extraCaptions,
          accentColor,
          summaryTitle,
          summaryLine1,
          summaryLine2
        );
      };

      // CHAPTER 01: MAKKAH HOTELS BANNER + FEATURED PHOTO GRID + SEPARATE MAKKAH TARIFF DIRECTORY
      renderHotelPhotoGrid(
        featuredMakkah,
        makkahHotelImgs,
        '01 / MAKKAH AL-MUKARRAMAH HOTELS',
        makkahHotelsBannerDataUrl,
        C_GOLD
      );
      renderCityHotelDirectory(
        makkahHotels,
        'Makkah Al-Mukarramah Complete Hotel Tariff Directory',
        '01B · HOLY CITY OF MAKKAH HOTELS',
        C_GOLD,
        makkahExtraImgs,
        [
          'Masjid Al-Haram Sanctuary Courtyard & Abraj Horizon',
          'Executive Kaaba View Suites · Clock Royal Tower & Jabal Omar',
        ],
        'Makkah Seasonal Tariff & Suite Allocation Policy',
        '• High Season Dates (Dec 15 - Jan 15 & Feb 02 - Mar 16 Pre/Post Ramadan): +28% to +35% dynamic seasonal uplift.',
        '• Saudi Weekends (Thu & Fri nights): +12% Budget to +20% 5-Star uplift. Group allotments confirmed 24/7 via WhatsApp Desk.'
      );

      // CHAPTER 02: MADINAH HOTELS BANNER + FEATURED PHOTO GRID + SEPARATE MADINAH TARIFF DIRECTORY
      renderHotelPhotoGrid(
        featuredMadinah,
        madinahHotelImgs,
        '02 / MADINAH AL-MUNAWWARAH HOTELS',
        madinahHotelsBannerDataUrl,
        C_EMERALD
      );
      renderCityHotelDirectory(
        madinahHotels,
        'Madinah Al-Munawwarah Complete Hotel Tariff Directory',
        '02B · PROPHET CITY MARKAZIYAH HOTELS',
        C_EMERALD,
        madinahExtraImgs,
        [
          "Al-Masjid An-Nabawi Shaded Courtyard & Green Dome Vista",
          'Markaziyah Northern Piazza Suites · Steps to Rawdah Gates',
        ],
        'Madinah Markaziyah Hospitality & Family Group Advantage',
        '• Central Markaziyah 4-Star & 5-Star towers are positioned 30m to 350m from Ladies & Men Haram Courtyard entrances.',
        '• Connecting family rooms, wheelchair access, and VIP Half-Board dining plans available across all B2B & Retail bookings.'
      );

      // =========================================================================
      // SMART ZERO-ORPHAN HELPER FOR ILLUSTRATED SERVICE CHAPTERS
      // =========================================================================
      const renderIllustratedRows = (
        chapterBadge: string,
        sectionTitle: string,
        sectionSub: string,
        rows: {
          title: string;
          meta: string;
          bullets: string[];
          priceSar: number;
          unit: string;
          photo: string | null;
        }[],
        heroBanner: string | null,
        bannerCaptionTitle: string,
        bannerCaptionSub: string,
        accentColor: [number, number, number],
        bannerHeight = 35
      ) => {
        y = startCleanPage();

        if (heroBanner) {
          y = drawHeroBannerWithCaption(
            heroBanner,
            bannerHeight,
            chapterBadge,
            bannerCaptionTitle,
            bannerCaptionSub,
            accentColor,
            y
          );
        }

        y = drawSectionHeading(sectionTitle, sectionSub, y);

        // Smart pagination math: prevent 1-row orphan overflow onto a nearly empty trailing page
        const availFirstPage = maxY - y;
        let rowGap = 2.8;
        let rowH = 29.5;
        const neededStandard = rows.length * (rowH + rowGap) - rowGap;

        if (neededStandard > availFirstPage) {
          // Check if slightly tightening spacing cleanly fits all rows onto this single page (e.g., all 7 transport fleet rows)
          const tightGap = 2.3;
          const exactFitH = Math.floor(((availFirstPage - (rows.length - 1) * tightGap) / rows.length) * 10) / 10;
          if (exactFitH >= 25.5) {
            rowH = Math.min(29.5, exactFitH);
            rowGap = tightGap;
          } else {
            // If multi-page is genuinely needed (8+ rows), balance counts across pages to avoid a lone 1-row page
            const perStandardPage = Math.max(2, Math.floor((availFirstPage + tightGap) / (27 + tightGap)));
            const remainder = rows.length - perStandardPage;
            if (remainder === 1) {
              // Force break earlier so trailing page receives at least 2 full cards
              rowH = 30;
              rowGap = 3;
            }
          }
        }

        rows.forEach((row, rIdx) => {
          const remainingAfterThis = rows.length - rIdx;
          // Anti-orphan check: if 2 rows remain and page fits 1 but not 2, move both together cleanly
          if (remainingAfterThis === 2 && y + rowH <= maxY && y + rowH * 2 + rowGap > maxY && rIdx > 0) {
            y = startCleanPage();
          } else if (y + rowH > maxY) {
            y = startCleanPage();
          }

          doc.setFillColor(...C_CREAM_CARD);
          doc.setDrawColor(...C_BORDER_GOLD);
          doc.setLineWidth(0.35);
          doc.roundedRect(margin, y, contentW, rowH, 2, 2, 'FD');

          // HD Photo Frame (aspect ~1.77 matching 920x520 source canvas)
          const imgH = rowH - 3.6;
          const imgW = Math.round(imgH * 1.76 * 10) / 10;
          doc.setFillColor(...C_NAVY);
          doc.rect(margin + 1.8, y + 1.8, imgW, imgH, 'F');
          addImgToDoc(row.photo, margin + 1.8, y + 1.8, imgW, imgH);

          // Left Text Zone strictly bounded before right price box
          const txtX = margin + imgW + 4.5;
          const textMaxW = pageW - margin - 42 - txtX;
          doc.setTextColor(...C_INK);
          doc.setFontSize(8.7);
          doc.setFont('helvetica', 'bold');
          const titleLine = doc.splitTextToSize(sanitizePdfText(row.title), textMaxW)[0] || '';
          doc.text(titleLine, txtX, y + 5.8);

          doc.setTextColor(...C_EMERALD);
          doc.setFontSize(7.1);
          doc.setFont('helvetica', 'bold');
          const metaLine = doc.splitTextToSize(sanitizePdfText(row.meta), textMaxW)[0] || '';
          doc.text(metaLine, txtX, y + 10.2);

          doc.setTextColor(...C_MUTED);
          doc.setFontSize(6.7);
          doc.setFont('helvetica', 'normal');
          const maxBullets = rowH >= 29 ? 3 : 2;
          const bulletGap = rowH >= 29 ? 4.1 : 4.3;
          row.bullets.slice(0, maxBullets).forEach((b, bIdx) => {
            const bulletText = doc.splitTextToSize(`- ${sanitizePdfText(b)}`, textMaxW)[0] || '';
            doc.text(bulletText, txtX, y + 14.8 + bIdx * bulletGap);
          });

          // Right Dedicated Gold-Tinted Rate Box (38mm wide)
          const priceBoxX = pageW - margin - 40;
          const boxH = rowH - 5;
          doc.setFillColor(...C_CREAM_TINT);
          doc.setDrawColor(...C_BORDER_GOLD);
          doc.roundedRect(priceBoxX, y + 2.5, 38, boxH, 1.5, 1.5, 'FD');

          doc.setTextColor(...C_NAVY_MID);
          doc.setFontSize(6.2);
          doc.setFont('helvetica', 'bold');
          doc.text(isAgent ? 'B2B AGENT RATE' : 'OFFICIAL RATE', priceBoxX + 19, y + 7.4, {
            align: 'center',
          });

          doc.setTextColor(...C_AMBER_TEXT);
          doc.setFontSize(10.2);
          doc.setFont('helvetica', 'bold');
          doc.text(`SAR ${row.priceSar.toLocaleString()}`, priceBoxX + 19, y + boxH / 2 + 2.6, {
            align: 'center',
          });

          doc.setTextColor(...C_MUTED);
          doc.setFontSize(6.5);
          doc.setFont('helvetica', 'normal');
          doc.text(trunc(row.unit, 20), priceBoxX + 19, y + boxH - 1.2, { align: 'center' });

          y += rowH + rowGap;
        });
      };

      // CHAPTER 03: SAUDI VISAS & E-VISA CONSULAR DESK (PAGE 8)
      renderIllustratedRows(
        '03 / SAUDI VISAS & CONSULAR DESK',
        'Saudi Visas & Digital MOFA E-Visa Services',
        '24-48 Hour Turnaround with Mandatory Health Insurance & Nusuk Synchronization',
        visaProducts.map((v, idx) => ({
          title: v.title,
          meta: `Turnaround: ${v.turnaround}`,
          bullets: v.features,
          priceSar: isAgent ? v.agentPriceSar : v.retailPriceSar,
          unit: 'Per Applicant',
          photo: visaImgs[idx],
        })),
        visasBannerDataUrl,
        'Saudi Arabia MOFA & Nusuk Visa Authorizations',
        'Umrah · Tourist Multiple · Family Visit · Business & Hajj Quotas',
        C_GOLD,
        35
      );

      // Balanced Consular Checklist Block at bottom of Visas page if space remains cleanly
      if (y + 38 <= maxY) {
        y += 2;
        doc.setFillColor(...C_CREAM_TINT);
        doc.setDrawColor(...C_BORDER_GOLD);
        doc.setLineWidth(0.4);
        doc.roundedRect(margin, y, contentW, 34, 2, 2, 'FD');
        doc.setFillColor(...C_NAVY);
        doc.rect(margin, y, 3, 34, 'F');

        doc.setTextColor(...C_NAVY);
        doc.setFontSize(8.8);
        doc.setFont('helvetica', 'bold');
        doc.text('FAST-TRACK DIGITAL E-VISA SUBMISSION CHECKLIST & GUARANTEE', margin + 6, y + 6.8);

        doc.setTextColor(...C_MUTED);
        doc.setFontSize(7.1);
        doc.setFont('helvetica', 'normal');
        doc.text('1. Color Passport Bio Page Scan (minimum 6 months validity from entry date) + White Background Portrait Photo.', margin + 6, y + 13);
        doc.text('2. Mandatory Saudi Comprehensive Medical & COVID Insurance bundled automatically into every Umrah & Tourist E-Visa.', margin + 6, y + 18.2);
        doc.text('3. Direct WhatsApp Document Submission available 24/7 for Instant B2B Batch Upload or Individual Pilgrim Clearance.', margin + 6, y + 23.4);
        doc.setTextColor(...C_AMBER_TEXT);
        doc.setFont('helvetica', 'bold');
        doc.text(`Express Consular Desk: WhatsApp ${CONTACT_WHATSAPP}  |  KSA Mobile ${RESERVATIONS_MANAGER_PHONE}`, margin + 6, y + 29.4);
        y += 36;
      }

      // CHAPTER 04: VIP CHAUFFEUR FLEET & HARAMAIN BULLET TRAIN (PAGE 9 — ALL 7 ITEMS CLEANLY ON ONE PAGE)
      renderIllustratedRows(
        '04 / VIP FLEET & HARAMAIN RAIL',
        'VIP Chauffeur Fleet & Haramain High-Speed Train',
        '24/7 Kingdom-Wide Ground Logistics - Jeddah Airport, Makkah, Madinah & Intercity',
        transportProducts.map((t, idx) => ({
          title: t.title,
          meta: t.capacity,
          bullets: t.features,
          priceSar: isAgent ? t.agentPriceSar : t.retailPriceSar,
          unit: t.unit,
          photo: transportImgs[idx],
        })),
        haramainBannerDataUrl,
        'Haramain 300 km/h Bullet Rail & Chauffeur SUV Fleet',
        'GMC Yukon XL · Staria VIP · HiAce · Coaster · 49-Seat Mercedes Coaches',
        C_GOLD,
        34
      );

      // CHAPTER 05: GUIDED ZIYARAAT & SAUDI HERITAGE TOURS (PAGE 10)
      renderIllustratedRows(
        '05 / ZIYARAAT & HERITAGE TOURS',
        'Guided Ziyaraat & Saudi UNESCO Heritage Tours',
        'Spiritual Landmarks & UNESCO World Heritage Expeditions with Scholar Guides',
        activeTours.map((tour, idx) => ({
          title: tour.title,
          meta: `${tour.duration} | ${tour.region}`,
          bullets: tour.highlights,
          priceSar: isAgent ? tour.agentRateSar : tour.priceSar,
          unit: 'Per Vehicle / Tour',
          photo: tourImgs[idx],
        })),
        toursBannerDataUrl,
        'Sacred Makkah & Madinah Ziyaraat & AlUla Heritage',
        'Jabal Al-Nour · Mount Uhud · Al-Balad · Hegra UNESCO · Abha & Al Bahah',
        C_EMERALD,
        35
      );

      // CHAPTER 06: ALL-INCLUSIVE UMRAH PACKAGES + 24/7 RESERVATIONS DESK (PAGE 11)
      renderIllustratedRows(
        '06 / ALL-INCLUSIVE UMRAH PACKAGES',
        'Complete Full-Ground Umrah Pilgrim Packages',
        'Haram-Front 5-Star Suites, Express E-Visa, VIP Transfers & Guided Ziyaraat',
        umrahPackages.map((pkg, idx) => ({
          title: pkg.title,
          meta: pkg.duration,
          bullets: pkg.features,
          priceSar: isAgent ? pkg.agentPriceSar : pkg.retailPriceSar,
          unit: 'Per Pilgrim',
          photo: packageImgs[idx],
        })),
        packagesBannerDataUrl,
        'Turnkey 7, 10 & 14-Day Royal, Executive & Group Umrah',
        'End-to-End Makkah & Madinah Hospitality · Zero Hidden Ground Fees',
        C_GOLD,
        36
      );

      // Final Reservations Desk & Mobile Contacts Closing Box (settles cleanly at bottom of Packages Page)
      if (y + 42 > maxY) {
        y = startCleanPage();
      } else {
        y += 3;
      }
      doc.setFillColor(...C_NAVY);
      doc.setDrawColor(...C_GOLD);
      doc.setLineWidth(0.5);
      doc.roundedRect(margin, y, contentW, 40, 2.5, 2.5, 'FD');

      doc.setDrawColor(...C_GOLD);
      doc.roundedRect(margin + 4, y + 8, 43, 24, 1.2, 1.2, 'D');
      addImgToDoc(logoDataUrl, margin + 4.4, y + 8.4, 42.2, 23.2);

      const deskX = margin + 52;
      doc.setTextColor(...C_GOLD);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('24/7 RESERVATIONS & B2B CONTRACT DESK', deskX, y + 10);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8.2);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `Reservations Manager: ${sanitizePdfText(RESERVATIONS_MANAGER_NAME)}  |  KSA Mobile: ${RESERVATIONS_MANAGER_PHONE}`,
        deskX,
        y + 16.5
      );
      doc.setTextColor(...C_CHAMPAGNE);
      doc.text(
        `WhatsApp Hotline: ${CONTACT_WHATSAPP}  |  Operations (${sanitizePdfText(OPERATIONS_PERSON)}): ${OPERATIONS_PHONE}`,
        deskX,
        y + 22
      );
      doc.setTextColor(203, 213, 225);
      doc.setFontSize(7.4);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Email: ${RESERVATIONS_MANAGER_EMAIL} / ${OPERATIONS_EMAIL}`,
        deskX,
        y + 27.5
      );
      doc.text(
        `Head Office: ${sanitizePdfText(OFFICE_LOCATION)}`,
        deskX,
        y + 32.8
      );

      if (y + 62 <= maxY) {
        const noteY = y + 43;
        doc.setFillColor(...C_CREAM_TINT);
        doc.setDrawColor(...C_BORDER_GOLD);
        doc.roundedRect(margin, noteY, contentW, 18, 1.8, 1.8, 'FD');
        doc.setTextColor(...C_NAVY_MID);
        doc.setFontSize(7.6);
        doc.setFont('helvetica', 'bold');
        doc.text('OFFICIAL CORPORATE GUARANTEE & B2B GROUP BOOKING TERMS', margin + 4, noteY + 6.2);
        doc.setTextColor(...C_MUTED);
        doc.setFontSize(6.9);
        doc.setFont('helvetica', 'normal');
        doc.text(
          'All SAR tariffs are licensed under Najmat Safar Service Company (Makkah Al-Mukarramah). Group delegations (20+ pilgrims), Ramadan',
          margin + 4,
          noteY + 11
        );
        doc.text(
          'allotments, and bespoke VIP Royal Suites receive instant voucher confirmation directly from our 24/7 Reservations Desk.',
          margin + 4,
          noteY + 15
        );
      }

      // =========================================================================
      // CONSISTENT RUNNING MINI-HEADER (PAGES 2+) & LUXURY FOOTER ON ALL PAGES
      // =========================================================================
      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);

        if (p >= 2) {
          doc.setFillColor(...C_NAVY);
          doc.rect(0, 0, pageW, 12, 'F');
          doc.setFillColor(...C_GOLD);
          doc.rect(0, 12, pageW, 0.7, 'F');

          addImgToDoc(logoDataUrl, margin, 2, 14.3, 8);
          doc.setTextColor(...C_GOLD);
          doc.setFontSize(7.8);
          doc.setFont('helvetica', 'bold');
          doc.text('NAJMAT SAFAR SERVICE COMPANY  -  2026 CATALOGUE', margin + 17, 7.3);

          doc.setTextColor(...C_CHAMPAGNE);
          doc.setFontSize(7);
          doc.setFont('helvetica', 'normal');
          doc.text(
            `KSA Mob: ${RESERVATIONS_MANAGER_PHONE}  |  WhatsApp: ${CONTACT_WHATSAPP}`,
            pageW - margin,
            7.3,
            { align: 'right' }
          );
        }

        // Consistent Luxury Footer Bar
        doc.setFillColor(...C_GOLD);
        doc.rect(0, 283.2, pageW, 0.8, 'F');
        doc.setFillColor(...C_NAVY);
        doc.rect(0, 284, pageW, 13, 'F');

        doc.setTextColor(...C_CHAMPAGNE);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.text(
          `Najmat Safar | KSA Mob: ${RESERVATIONS_MANAGER_PHONE} | WhatsApp: ${CONTACT_WHATSAPP} | Ops: ${OPERATIONS_PHONE}`,
          margin,
          291.5
        );
        doc.setTextColor(...C_GOLD);
        doc.setFont('helvetica', 'bold');
        doc.text(`Page ${p} of ${totalPages}`, pageW - margin, 291.5, { align: 'right' });
      }

      const saveResult = saveJsPdfDocument(doc, 'Najmat_Safar_Executive_Corporate_Catalogue_2026.pdf');
      if (saveResult.ok) {
        setPdfFeedback({
          type: 'success',
          message: isAr
            ? 'تم تحميل كتالوج الخدمات (PDF) بنجاح.'
            : 'Official PDF Catalogue downloaded to your device.',
        });
      } else {
        setPdfFeedback({
          type: 'error',
          message:
            saveResult.error ||
            (isAr
              ? 'تعذر بدء تحميل الملف تلقائياً. استخدم زر الطباعة كملف PDF.'
              : 'Automatic file download was blocked by your browser. Please use Print Catalog -> Save as PDF.'),
        });
      }
    } catch (err) {
      console.error('PDF download error:', err);
      setPdfFeedback({
        type: 'error',
        message: isAr
          ? 'حدث خطأ أثناء إنشاء ملف الكتالوج. يرجى المحاولة مرة أخرى أو استخدام زر الطباعة.'
          : 'Could not generate the PDF file. Please try again or use Print Catalog.',
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const createItemWhatsAppUrl = (title: string, categoryName: string, price: number) => {
    const rateType = userMode === 'agent' ? 'B2B Wholesale Agent Rate' : 'Customer Retail Rate';
    const message =
      `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar Service Company - شركة نجمة سفر للخدمات)* 🌟\n` +
      `I am inquiring about the following item from your *Official Catalogue*:\n\n` +
      `• *Category:* ${categoryName}\n` +
      `• *Service / Property:* ${title}\n` +
      `• *Quoted Price:* ${formatSar(price)} (${rateType})\n` +
      `• *Inquirer:* ${userMode === 'agent' ? 'B2B Travel Agency Partner' : 'Direct Pilgrim'}\n\n` +
      `Please confirm real-time availability, dates, and booking vouchers.\n` +
      `Contact Desk: Saad Saddique (Saad@najmatsafar.com)\n` +
      `Thank you!`;
    return createWhatsAppUrl(message, CONTACT_WHATSAPP_DIGITS);
  };

  const createFullCatalogWhatsAppRequest = () => {
    const message =
      `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar Service Company)* 🌟\n` +
      `Please share the latest *Complete PDF Service Catalogue & Rate Sheet* for:\n` +
      `• Makkah & Madinah Hotels (All Room Variants: Double to Hexa & Suites)\n` +
      `• Umrah & Saudi Visas (All Categories)\n` +
      `• VIP GMC Yukon, Coaster & Haramain Bullet Train Transfers\n` +
      `• Guided Ziyaraat & Heritage Expeditions\n\n` +
      `Requested by: [Enter Your Name / Agency Name]\n` +
      `Mode: ${userMode === 'agent' ? 'B2B Travel Agent' : 'Direct Pilgrim'}\n\n` +
      `Head Office: Makkah Al-Mukarramah, KSA. Barakallahu Feekum!`;
    return createWhatsAppUrl(message, CONTACT_WHATSAPP_DIGITS);
  };

  return (
    <div className="space-y-8 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      {/* 1. Executive Brochure Cover Page & Hero Header */}
      <div className="relative rounded-2xl overflow-hidden border border-[#203a73] p-6 sm:p-10 shadow-2xl">
        <div className="absolute inset-0 bg-slate-950">
          <img
            src={getCleanImageUrl('/images/catalogue_makkah_panorama_1794844352642.jpg', 'makkah')}
            alt="Executive Brochure Cover"
            referrerPolicy="no-referrer"
            onError={(e) => handleImageFallback(e, 'makkah')}
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060e22]/95 via-[#070e22]/85 to-[#091533]/80" />
        </div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={COMPANY_LOGO}
                alt={COMPANY_NAME}
                className="h-12 w-auto rounded-lg shadow-md border border-[#d4af37]/60 bg-[#0c1a3b] p-0.5 object-contain"
              />
              <div className="flex flex-col">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white font-display tracking-tight leading-tight">
                  {COMPANY_NAME}
                </h1>
                <span className="text-sm sm:text-base text-[#d4af37] font-bold font-arabic tracking-wide leading-tight mt-0.5">
                  {COMPANY_NAME_AR}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Official Services & Tariffs Catalogue for Saudi Pilgrimage, Luxury Accommodations, VIP Chauffeur Transit, and Guided Historic Expeditions.
            </p>

            {/* Quick Contact & Management Desk Coordinates */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300">
              <span className="px-2.5 py-1 rounded-md bg-[#0a1532] border border-[#1d376c] text-[#f3e5ab] font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                Reservations Desk: {RESERVATIONS_MANAGER_NAME} ({RESERVATIONS_MANAGER_PHONE})
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#0a1532] border border-[#1d376c] text-emerald-400 font-bold flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                Hotline: {CONTACT_WHATSAPP}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-[#0a1532] border border-[#1d376c] text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#d4af37]" />
                Operations: {OPERATIONS_PERSON} ({OPERATIONS_EMAIL})
              </span>
            </div>
          </div>

          {/* Action CTAs: Download PDF & WhatsApp Catalogue */}
          <div className="no-print flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all hover:brightness-110 disabled:opacity-70 cursor-pointer"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isAr ? 'جاري تجهيز PDF المصور...' : 'Preparing Illustrated PDF...'}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>{isAr ? 'تحميل الكتالوج PDF' : 'Download Catalog as PDF'}</span>
                </>
              )}
            </button>

            <a
              href={createFullCatalogWhatsAppRequest()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all hover:scale-[1.02]"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>{isAr ? 'استلام PDF عبر واتساب' : 'Get PDF on WhatsApp'}</span>
            </a>

            <button
              type="button"
              onClick={handlePrintCatalog}
              className="px-4 py-2 rounded-xl bg-[#142854] hover:bg-[#1a346e] text-slate-200 font-bold text-xs border border-[#2b4c91] flex items-center justify-center gap-1.5 shadow transition-all"
            >
              <Printer className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{isAr ? 'طباعة الكتالوج' : 'Print Catalog'}</span>
            </button>

            {pdfFeedback && (
              <div
                role="status"
                className={`px-3 py-2 rounded-xl text-[11px] font-semibold border max-w-xs ${
                  pdfFeedback.type === 'success'
                    ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                    : 'bg-rose-950/80 border-rose-500/50 text-rose-200'
                }`}
              >
                {pdfFeedback.message}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Interactive Category Filter Bar */}
      <div className="no-print space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'ابحث في الفنادق، التأشيرات، الأسطول، الجولات...' : 'Search hotels, visas, fleet, tours, variants...'}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#08122a] border border-[#1b3469] text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          {/* Direct Customer Rate Badge */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">{isAr ? 'الأسعار المعروضة:' : 'Showing Rates:'}</span>
            <span className="px-2.5 py-1 rounded-lg font-bold border bg-blue-600/20 text-blue-300 border-blue-500/50">
              {isAr ? 'أسعار العملاء المباشرة' : 'Direct Customer Rates'}
            </span>
          </div>
        </div>

        {/* Category Tabs Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'all', label: isAr ? 'جميع الخدمات والمنتجات' : 'All Services & Products', icon: BookOpen, count: hotelsList.length + visaProducts.length + transportProducts.length + activeTours.length + umrahPackages.length },
            { id: 'best_collection', label: isAr ? '★ أفضل الاختيارات (VIP)' : '★ Best Collection (Featured VIP)', icon: Sparkles, count: bestCollectionItems.length },
            { id: 'hotels_all', label: `${isAr ? 'جميع الفنادق (مكة والمدينة)' : 'All Hotels'} (${makkahHotels.length + madinahHotels.length})`, icon: Hotel, count: makkahHotels.length + madinahHotels.length },
            { id: 'hotels_makkah', label: `${isAr ? 'فنادق مكة' : 'Makkah Hotels'} (${makkahHotels.length})`, icon: Hotel, count: makkahHotels.length },
            { id: 'hotels_madinah', label: `${isAr ? 'فنادق المدينة' : 'Madinah Hotels'} (${madinahHotels.length})`, icon: Hotel, count: madinahHotels.length },
            { id: 'visas', label: `${isAr ? 'التأشيرات السعودية' : 'Saudi Visas & E-Visas'} (${visaProducts.length})`, icon: FileText, count: visaProducts.length },
            { id: 'transport', label: `${isAr ? 'النقل وقطار الحرمين' : 'VIP Transport & Train'} (${transportProducts.length})`, icon: Car, count: transportProducts.length },
            { id: 'tours', label: `${isAr ? 'المزارات والتراث' : 'Heritage & Ziyaraat'} (${activeTours.length})`, icon: Compass, count: activeTours.length },
            { id: 'packages', label: `${isAr ? 'باقات العمرة الشاملة' : 'Complete Umrah Packages'} (${umrahPackages.length})`, icon: Package, count: umrahPackages.length },
          ].map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id as CatalogueCategory)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-gradient-to-r from-[#b8860b] to-[#d4af37] text-[#070e22] border-[#d4af37] shadow-lg shadow-[#d4af37]/20'
                    : 'bg-[#08122a] text-slate-300 hover:text-white hover:bg-[#0c1a3b] border-[#182d5a]'
                }`}
              >
                <cat.icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Suites Only Filter + Weekday / Saudi Weekend Day-Type Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHotelSuitesOnly((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                hotelSuitesOnly
                  ? 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-[#070e22] border-[#f3e5ab] shadow'
                  : 'bg-[#0c1a3b] text-[#f3e5ab] border-[#d4af37]/50 hover:border-[#d4af37]'
              }`}
            >
              <Crown className={`w-3.5 h-3.5 ${hotelSuitesOnly ? 'text-[#070e22]' : 'text-[#d4af37]'}`} />
              <span>
                Suites Only (3–5★ · {hotelsList.filter((h) => hotelHasSuites(h)).length})
              </span>
            </button>

            <div className="inline-flex items-center p-0.5 rounded-xl bg-[#071128] border border-[#1b3469]">
              <button
                type="button"
                onClick={() => setCatalogueDayType('weekday')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                  catalogueDayType === 'weekday'
                    ? 'bg-[#d4af37] text-[#070e22]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Weekday (Sat–Wed)
              </button>
              <button
                type="button"
                onClick={() => setCatalogueDayType('weekend')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                  catalogueDayType === 'weekend'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Weekend (Thu–Fri)
              </button>
            </div>
          </div>

          <span className="text-[11px] text-slate-400">
            High Season Auto-Applied: <strong className="text-[#f3e5ab]">Dec 15–Jan 15 & Feb 02–Mar 16</strong>
          </span>
        </div>
      </div>

      {/* 3. Section: Best Collection (Featured VIP Executive Showcase) */}
      {(activeCategory === 'all' || activeCategory === 'best_collection') && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between pb-2 border-b border-[#1b3469]">
            <div>
              <p className="text-[11px] font-bold text-[#d4af37] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>Executive Curated Selection · Official Tariff 2026/1448H</span>
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                Najmat Safar "Best Collection" Corporate Showcase
              </h3>
            </div>
            <span className="text-xs font-bold text-[#f3e5ab] bg-[#112349] px-3 py-1 rounded-xl border border-[#d4af37]/40">
              Top Rated by B2B Travel Agents & VIP Pilgrims
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {bestCollectionItems
              .filter((item) => matchesSearch(item.title + item.arabicTitle + item.subtitle))
              .map((item) => {
                const currentPrice = userMode === 'agent' ? item.agentPriceSar : item.retailPriceSar;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#091533] border-2 border-[#d4af37] overflow-hidden flex flex-col justify-between shadow-xl group"
                  >
                    <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                      {!item.imageRemoved && item.image ? (
                        <img
                          src={getCleanImageUrl(item.image, item.imgCategory)}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, item.imgCategory)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1">
                          <ImageIcon className="w-6 h-6 text-[#d4af37]/60" />
                          <span className="text-[11px] font-semibold">Photo Removed by Admin</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent" />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-extrabold text-slate-950 bg-[#d4af37] px-2 py-0.5 rounded shadow">
                        ★ {item.badge}
                      </span>
                    </div>
                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-base font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-tight">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#d4af37] font-semibold mt-0.5">{item.arabicTitle}</p>
                        <p className="text-[11px] text-slate-300 mt-1">{item.subtitle}</p>
                      </div>
                      <div className="pt-2 border-t border-[#152a55] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block">{item.rateCaption}</span>
                          <span className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                            {formatSar(currentPrice)}
                          </span>
                          <span className="text-[10px] text-slate-400"> {item.unitLabel}</span>
                        </div>
                        <a
                          href={createItemWhatsAppUrl(item.title, item.categoryName, currentPrice)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-current" />
                          <span>Inquire</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* 3. Section: Makkah Hotels */}
      {(activeCategory === 'all' || activeCategory === 'hotels_all' || activeCategory === 'hotels_makkah') && (
        <section className="space-y-4 pt-2">
          {/* Dedicated HD Makkah Hotels Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden border border-[#d4af37]/50 h-44 sm:h-56 shadow-xl">
            <img
              src={getCleanImageUrl('/images/makkah_hotels_banner_1796329756157.jpg', 'makkah')}
              alt="Makkah Al-Mukarramah Sanctuary Hotels"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'makkah')}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#d4af37] text-[#070e22] mb-1.5">
                  Chapter 01 · {makkahHotels.length} Makkah Properties
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                  Makkah Al-Mukarramah Hotels & Kaaba-View Suites
                </h3>
                <p className="text-xs text-[#f3e5ab]">
                  Clock Tower, Jabal Omar & Ajyad · 50m to 800m Haram Courtyard Access
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('hotels')}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#091533]/90 hover:bg-[#112452] border border-[#d4af37]/50 text-xs font-bold text-[#f3e5ab] flex items-center gap-1.5 shrink-0"
              >
                <span>Open Makkah Hotel Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {makkahHotels
              .filter((h) => (!hotelSuitesOnly || hotelHasSuites(h)))
              .filter((h) => matchesSearch(h.name + h.arabicName + h.viewType))
              .map((hotel, idx) => {
                const isAgent = userMode === 'agent';
                const hasSuites = hotelHasSuites(hotel);
                const lowDayRates = getHotelDayRates(hotel, 'double', 'low', isAgent);
                const highDayRates = getHotelDayRates(hotel, 'double', 'high', isAgent);
                const activeLowPrice =
                  catalogueDayType === 'weekend' ? lowDayRates.weekendSar : lowDayRates.weekdaySar;
                const activeHighPrice =
                  catalogueDayType === 'weekend' ? highDayRates.weekendSar : highDayRates.weekdaySar;
                const suiteOpts = hasSuites
                  ? getHotelSuiteOptions(hotel, 'low', catalogueDayType, isAgent)
                  : [];
                const visual = getHotelVisualPresentation(hotel, idx);
                const fallbackVariants = {
                  double: hotel.pricePerNightSar,
                  triple: Math.round(hotel.pricePerNightSar * 1.2),
                  quad: Math.round(hotel.pricePerNightSar * 1.4),
                  quint: Math.round(hotel.pricePerNightSar * 1.6),
                  hexa: Math.round(hotel.pricePerNightSar * 1.8),
                  sharing: Math.round(hotel.pricePerNightSar * 0.35),
                  suite: Math.round(hotel.pricePerNightSar * 2),
                };
                const baseVariants = hotel.roomVariants || fallbackVariants;
                const getDisplayVariant = (key: keyof typeof fallbackVariants) =>
                  isAgent
                    ? (hotel.agentRoomVariants?.[key] ?? Math.max(1, baseVariants[key] - 10))
                    : baseVariants[key];
                return (
                  <div
                    key={hotel.id}
                    className="rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37] overflow-hidden flex flex-col justify-between shadow-lg transition-all group"
                  >
                    <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                      {!visual.isRemoved && visual.src ? (
                        <img
                          src={visual.src}
                          alt={`${hotel.name} — ${visual.viewPerspectiveLabel}`}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'makkah_hotel')}
                          style={{
                            objectPosition: visual.objectPosition,
                            filter: visual.filterStyle,
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1">
                          <ImageIcon className="w-6 h-6 text-[#d4af37]/60" />
                          <span className="text-[11px] font-semibold">Photo Removed by Admin</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent" />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-bold bg-[#070e22]/90 backdrop-blur-sm px-2 py-0.5 rounded border border-[#d4af37]/40 text-[#f3e5ab]">
                        {hotel.classTier} · {hotel.distanceToHaramMeters}m to Haram
                        {hasSuites ? ' · Suites' : ''}
                      </span>
                      <span className="absolute bottom-2.5 left-2.5 text-[10px] font-bold px-2 py-0.5 rounded bg-[#070e22]/85 text-[#f3e5ab] border border-[#d4af37]/30">
                        {visual.viewPerspectiveLabel}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-600/90 text-white">
                        {hotel.availability}
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-base font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-tight">
                            {hotel.name}
                          </h4>
                        </div>
                        <p className="text-xs text-[#d4af37] font-semibold">{hotel.arabicName}</p>
                        <p className="text-[11px] text-slate-300">{hotel.viewType}</p>
                      </div>

                      {/* Seasonal Rates Strip (Low vs High Season · Weekday/Weekend) */}
                      <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1 border-t border-[#152a55]">
                        <div className="bg-[#0b1838] px-2.5 py-1.5 rounded flex items-center justify-between border border-emerald-500/20">
                          <span className="text-emerald-300 font-semibold">Low ({catalogueDayType === 'weekend' ? 'Thu–Fri' : 'Wkday'})</span>
                          <span className="font-mono font-bold text-white tabular-nums">{formatSar(activeLowPrice)}</span>
                        </div>
                        <div className="bg-[#0b1838] px-2.5 py-1.5 rounded flex items-center justify-between border border-sky-500/20">
                          <span className="text-sky-300 font-semibold">High ({catalogueDayType === 'weekend' ? 'Thu–Fri' : 'Wkday'})</span>
                          <span className="font-mono font-bold text-white tabular-nums">{formatSar(activeHighPrice)}</span>
                        </div>
                      </div>

                      {hasSuites && suiteOpts.length > 0 && (
                        <div className="px-2.5 py-1.5 rounded-lg bg-[#0c1b3e] border border-[#d4af37]/40 flex items-center justify-between text-[10px]">
                          <span className="text-[#f3e5ab] font-bold flex items-center gap-1">
                            <Crown className="w-3 h-3 text-[#d4af37]" />
                            <span>{suiteOpts.length} Suite Tiers</span>
                          </span>
                          <span className="font-mono font-bold text-white tabular-nums">
                            From {formatSar(suiteOpts[0].activeNightlySar)}/N
                          </span>
                        </div>
                      )}

                      {/* Room Variants Matrix */}
                      <div className="space-y-1 pt-1 border-t border-[#152a55]">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] uppercase font-bold text-slate-400">Room Variants per Night (SAR):</p>
                          {isAgent && (
                            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40">
                              B2B Net Rate
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-4 gap-1 text-[11px]">
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Dbl</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('double')}</span>
                          </div>
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Trpl</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('triple')}</span>
                          </div>
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Quad</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('quad')}</span>
                          </div>
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Hexa</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('hexa')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#152a55] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block">
                            {catalogueDayType === 'weekend' ? 'Thu–Fri Weekend Starting:' : 'Sat–Wed Weekday Starting:'}
                          </span>
                          <span className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                            {formatSar(activeLowPrice)}
                          </span>
                          <span className="text-[10px] text-slate-400"> / night</span>
                        </div>

                        <a
                          href={createItemWhatsAppUrl(hotel.name, 'Makkah Hotel', activeLowPrice)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-current" />
                          <span>Book</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* 4. Section: Madinah Hotels */}
      {(activeCategory === 'all' || activeCategory === 'hotels_all' || activeCategory === 'hotels_madinah') && (
        <section className="space-y-4 pt-4">
          {/* Dedicated HD Madinah Hotels Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden border border-emerald-500/50 h-44 sm:h-56 shadow-xl">
            <img
              src={getCleanImageUrl('/images/madinah_hotels_banner_1796329758351.jpg', 'madinah')}
              alt="Madinah Al-Munawwarah Markaziyah Hotels"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'madinah')}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-emerald-500 text-slate-950 mb-1.5">
                  Chapter 02 · {madinahHotels.length} Madinah Properties
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                  Madinah Markaziyah Hotels & Prophet's Mosque Suites
                </h3>
                <p className="text-xs text-emerald-200">
                  Northern & Central Piazza · Green Dome Horizon & Steps to Rawdah Gates
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('hotels')}
                className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#091533]/90 hover:bg-[#112452] border border-emerald-400/50 text-xs font-bold text-emerald-300 flex items-center gap-1.5 shrink-0"
              >
                <span>Open Madinah Hotel Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {madinahHotels
              .filter((h) => (!hotelSuitesOnly || hotelHasSuites(h)))
              .filter((h) => matchesSearch(h.name + h.arabicName + h.viewType))
              .map((hotel, idx) => {
                const isAgent = userMode === 'agent';
                const hasSuites = hotelHasSuites(hotel);
                const lowDayRates = getHotelDayRates(hotel, 'double', 'low', isAgent);
                const highDayRates = getHotelDayRates(hotel, 'double', 'high', isAgent);
                const activeLowPrice =
                  catalogueDayType === 'weekend' ? lowDayRates.weekendSar : lowDayRates.weekdaySar;
                const activeHighPrice =
                  catalogueDayType === 'weekend' ? highDayRates.weekendSar : highDayRates.weekdaySar;
                const suiteOpts = hasSuites
                  ? getHotelSuiteOptions(hotel, 'low', catalogueDayType, isAgent)
                  : [];
                const visual = getHotelVisualPresentation(hotel, idx + 60);
                const fallbackVariants = {
                  double: hotel.pricePerNightSar,
                  triple: Math.round(hotel.pricePerNightSar * 1.2),
                  quad: Math.round(hotel.pricePerNightSar * 1.4),
                  quint: Math.round(hotel.pricePerNightSar * 1.6),
                  hexa: Math.round(hotel.pricePerNightSar * 1.8),
                  sharing: Math.round(hotel.pricePerNightSar * 0.35),
                  suite: Math.round(hotel.pricePerNightSar * 2),
                };
                const baseVariants = hotel.roomVariants || fallbackVariants;
                const getDisplayVariant = (key: keyof typeof fallbackVariants) =>
                  isAgent
                    ? (hotel.agentRoomVariants?.[key] ?? Math.max(1, baseVariants[key] - 10))
                    : baseVariants[key];
                return (
                  <div
                    key={hotel.id}
                    className="rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37] overflow-hidden flex flex-col justify-between shadow-lg transition-all group"
                  >
                    <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                      {!visual.isRemoved && visual.src ? (
                        <img
                          src={visual.src}
                          alt={`${hotel.name} — ${visual.viewPerspectiveLabel}`}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'madinah_hotel')}
                          style={{
                            objectPosition: visual.objectPosition,
                            filter: visual.filterStyle,
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1">
                          <ImageIcon className="w-6 h-6 text-[#d4af37]/60" />
                          <span className="text-[11px] font-semibold">Photo Removed by Admin</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent" />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-bold bg-[#070e22]/90 backdrop-blur-sm px-2 py-0.5 rounded border border-[#d4af37]/40 text-[#f3e5ab]">
                        {hotel.classTier} · {hotel.distanceToHaramMeters}m to Prophet's Mosque
                        {hasSuites ? ' · Suites' : ''}
                      </span>
                      <span className="absolute bottom-2.5 left-2.5 text-[10px] font-bold px-2 py-0.5 rounded bg-[#070e22]/85 text-[#f3e5ab] border border-[#d4af37]/30">
                        {visual.viewPerspectiveLabel}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-600/90 text-white">
                        {hotel.availability}
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-base font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-tight">
                            {hotel.name}
                          </h4>
                        </div>
                        <p className="text-xs text-[#d4af37] font-semibold">{hotel.arabicName}</p>
                        <p className="text-[11px] text-slate-300">{hotel.viewType}</p>
                      </div>

                      {/* Seasonal Rates Strip (Low vs High Season · Weekday/Weekend) */}
                      <div className="grid grid-cols-2 gap-1.5 text-[10px] pt-1 border-t border-[#152a55]">
                        <div className="bg-[#0b1838] px-2.5 py-1.5 rounded flex items-center justify-between border border-emerald-500/20">
                          <span className="text-emerald-300 font-semibold">Low ({catalogueDayType === 'weekend' ? 'Thu–Fri' : 'Wkday'})</span>
                          <span className="font-mono font-bold text-white tabular-nums">{formatSar(activeLowPrice)}</span>
                        </div>
                        <div className="bg-[#0b1838] px-2.5 py-1.5 rounded flex items-center justify-between border border-sky-500/20">
                          <span className="text-sky-300 font-semibold">High ({catalogueDayType === 'weekend' ? 'Thu–Fri' : 'Wkday'})</span>
                          <span className="font-mono font-bold text-white tabular-nums">{formatSar(activeHighPrice)}</span>
                        </div>
                      </div>

                      {hasSuites && suiteOpts.length > 0 && (
                        <div className="px-2.5 py-1.5 rounded-lg bg-[#0c1b3e] border border-[#d4af37]/40 flex items-center justify-between text-[10px]">
                          <span className="text-[#f3e5ab] font-bold flex items-center gap-1">
                            <Crown className="w-3 h-3 text-[#d4af37]" />
                            <span>{suiteOpts.length} Suite Tiers</span>
                          </span>
                          <span className="font-mono font-bold text-white tabular-nums">
                            From {formatSar(suiteOpts[0].activeNightlySar)}/N
                          </span>
                        </div>
                      )}

                      {/* Room Variants Matrix */}
                      <div className="space-y-1 pt-1 border-t border-[#152a55]">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] uppercase font-bold text-slate-400">Room Variants per Night (SAR):</p>
                          {isAgent && (
                            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40">
                              B2B Net Rate
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-4 gap-1 text-[11px]">
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Dbl</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('double')}</span>
                          </div>
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Trpl</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('triple')}</span>
                          </div>
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Quad</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('quad')}</span>
                          </div>
                          <div className="bg-[#0c1836] p-1 rounded text-center">
                            <span className="block text-[9px] text-slate-400">Hexa</span>
                            <span className="font-bold text-white tabular-nums">{getDisplayVariant('hexa')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#152a55] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block">
                            {catalogueDayType === 'weekend' ? 'Thu–Fri Weekend Starting:' : 'Sat–Wed Weekday Starting:'}
                          </span>
                          <span className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                            {formatSar(activeLowPrice)}
                          </span>
                          <span className="text-[10px] text-slate-400"> / night</span>
                        </div>

                        <a
                          href={createItemWhatsAppUrl(hotel.name, 'Madinah Hotel', activeLowPrice)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-current" />
                          <span>Book</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* 5. Section: Visa Processing */}
      {(activeCategory === 'all' || activeCategory === 'visas') && (
        <section className="space-y-4 pt-4">
          <div className="relative rounded-2xl overflow-hidden border border-[#d4af37]/40 h-40 sm:h-48 shadow-xl">
            <img
              src={getCleanImageUrl('/images/saudi_visas_banner_1796329757129.jpg', 'visa')}
              alt="Saudi Visas & Consular E-Visa Desk"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'visa')}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold text-[#d4af37] uppercase tracking-wider">
                  Chapter 03 · Digital MOFA & Nusuk Authorizations
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                  Saudi Visa & E-Visa Processing Services
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('visa')}
                className="self-start sm:self-auto text-xs font-bold text-[#f3e5ab] bg-[#091533]/90 px-3 py-1.5 rounded-xl border border-[#d4af37]/40 hover:bg-[#112452] flex items-center gap-1"
              >
                <span>View in Visa Portal</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visaProducts
              .filter((v) => matchesSearch(v.title + v.arabicTitle))
              .map((visa) => {
                const currentPrice = userMode === 'agent' ? visa.agentPriceSar : visa.retailPriceSar;
                return (
                  <div
                    key={visa.id}
                    className="rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37] overflow-hidden flex flex-col justify-between shadow-lg transition-all group"
                  >
                    <div className="relative h-40 w-full bg-slate-900 overflow-hidden">
                      {!visa.imageRemoved && visa.image ? (
                        <img
                          src={getCleanImageUrl(visa.image, 'visa')}
                          alt={visa.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'visa')}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1">
                          <ImageIcon className="w-6 h-6 text-[#d4af37]/60" />
                          <span className="text-[11px] font-semibold">Photo Removed by Admin</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent" />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-bold text-white bg-[#070e22]/90 backdrop-blur-sm px-2.5 py-0.5 rounded border border-[#d4af37]/40 text-[#f3e5ab]">
                        {visa.turnaround}
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-tight">
                          {visa.title}
                        </h4>
                        <p className="text-xs text-[#d4af37] font-semibold">{visa.arabicTitle}</p>
                      </div>

                      <ul className="space-y-1 text-[11px] text-slate-300">
                        {visa.features.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-3 border-t border-[#152a55] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Fee per Applicant:</span>
                          <span className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                            {formatSar(currentPrice)}
                          </span>
                        </div>

                        <a
                          href={createItemWhatsAppUrl(visa.title, 'Visa Processing', currentPrice)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-current" />
                          <span>Apply</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* 6. Section: VIP Transport & Train Fleet */}
      {(activeCategory === 'all' || activeCategory === 'transport') && (
        <section className="space-y-4 pt-4">
          <div className="relative rounded-2xl overflow-hidden border border-[#d4af37]/40 h-40 sm:h-48 shadow-xl">
            <img
              src={getCleanImageUrl('/images/catalogue_haramain_vip_1794844352681.jpg', 'transport')}
              alt="VIP Chauffeur Fleet and Haramain Train"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'transport')}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold text-[#d4af37] uppercase tracking-wider">
                  Chapter 04 · Ground Logistics & High-Speed Rail
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                  VIP Chauffeur Fleet & Haramain Bullet Train
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('transport')}
                className="self-start sm:self-auto text-xs font-bold text-[#f3e5ab] bg-[#091533]/90 px-3 py-1.5 rounded-xl border border-[#d4af37]/40 hover:bg-[#112452] flex items-center gap-1"
              >
                <span>View in Transport Portal</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {transportProducts
              .filter((t) => matchesSearch(t.title + t.arabicTitle))
              .map((trans) => {
                const currentPrice = userMode === 'agent' ? trans.agentPriceSar : trans.retailPriceSar;
                return (
                  <div
                    key={trans.id}
                    className="rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37] overflow-hidden flex flex-col justify-between shadow-lg transition-all group"
                  >
                    <div className="relative h-40 w-full bg-slate-900 overflow-hidden">
                      {!trans.imageRemoved && trans.image ? (
                        <img
                          src={getCleanImageUrl(trans.image, 'transport')}
                          alt={trans.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'transport')}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1">
                          <ImageIcon className="w-6 h-6 text-[#d4af37]/60" />
                          <span className="text-[11px] font-semibold">Photo Removed by Admin</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent" />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-bold text-white bg-[#070e22]/90 backdrop-blur-sm px-2.5 py-0.5 rounded border border-[#d4af37]/40 text-[#f3e5ab]">
                        {trans.capacity}
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-tight">
                          {trans.title}
                        </h4>
                        <p className="text-xs text-[#d4af37] font-semibold">{trans.arabicTitle}</p>
                      </div>

                      <ul className="space-y-1 text-[11px] text-slate-300">
                        {trans.features.map((feat, idx) => (
                          <li key={idx} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-3 border-t border-[#152a55] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block">{trans.unit}:</span>
                          <span className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                            {formatSar(currentPrice)}
                          </span>
                        </div>

                        <a
                          href={createItemWhatsAppUrl(trans.title, 'VIP Transport', currentPrice)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-current" />
                          <span>Reserve</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* 7. Section: Heritage & Ziyaraat Tours */}
      {(activeCategory === 'all' || activeCategory === 'tours') && (
        <section className="space-y-4 pt-4">
          <div className="relative rounded-2xl overflow-hidden border border-emerald-500/40 h-40 sm:h-48 shadow-xl">
            <img
              src={getCleanImageUrl('/images/ziyaraat_tours_banner_1796329757853.jpg', 'tours')}
              alt="Guided Ziyaraat & Saudi Heritage Tours"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'tours')}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">
                  Chapter 05 · Sacred Landmarks & UNESCO World Heritage
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                  Guided Ziyaraat & Saudi Heritage Tours
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab('tours')}
                className="self-start sm:self-auto text-xs font-bold text-emerald-300 bg-[#091533]/90 px-3 py-1.5 rounded-xl border border-emerald-400/40 hover:bg-[#112452] flex items-center gap-1"
              >
                <span>View in Tours Portal</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeTours.filter((tour) => matchesSearch(tour.title + tour.arabicTitle + tour.region)).map((tour) => {
              const currentPrice = userMode === 'agent' ? tour.agentRateSar : tour.priceSar;
              return (
                <div
                  key={tour.id}
                  className="rounded-2xl bg-[#091533] border border-[#1b3469] hover:border-[#d4af37] overflow-hidden flex flex-col justify-between shadow-lg transition-all group"
                >
                  <div className="relative h-40 w-full bg-slate-900 overflow-hidden">
                    {!(tour.imageRemoved && !tour.image) ? (
                      <img
                        src={getCleanImageUrl(tour.image, 'tours')}
                        alt={tour.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleImageFallback(e, 'tours')}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1">
                        <ImageIcon className="w-6 h-6 text-[#d4af37]/60" />
                        <span className="text-[11px] font-semibold">Photo Removed by Admin</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent" />
                    <span className="absolute top-2.5 left-2.5 text-[10px] font-bold text-white bg-[#070e22]/90 backdrop-blur-sm px-2.5 py-0.5 rounded border border-[#d4af37]/40 text-[#f3e5ab]">
                      {tour.duration} · {tour.region}
                    </span>
                  </div>

                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-tight">
                        {tour.title}
                      </h4>
                      <p className="text-xs text-[#d4af37] font-semibold">{tour.arabicTitle}</p>
                      <p className="text-[11px] text-slate-300 line-clamp-2">{tour.description}</p>
                    </div>

                    <ul className="space-y-1 text-[11px] text-slate-300">
                      {tour.highlights.slice(0, 3).map((high, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-[#d4af37] shrink-0" />
                          <span className="truncate">{high}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-3 border-t border-[#152a55] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Rate per Vehicle / Tour:</span>
                        <span className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                          {formatSar(currentPrice)}
                        </span>
                      </div>

                      <a
                        href={createItemWhatsAppUrl(tour.title, 'Heritage Tour', currentPrice)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-current" />
                        <span>Book</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 8. Section: Full Ground Umrah Packages */}
      {(activeCategory === 'all' || activeCategory === 'packages') && (
        <section className="space-y-4 pt-4">
          <div className="relative rounded-2xl overflow-hidden border border-[#d4af37]/50 h-40 sm:h-48 shadow-xl">
            <img
              src={getCleanImageUrl('/images/umrah_packages_banner_1796329758853.jpg', 'makkah')}
              alt="All-Inclusive Umrah Pilgrim Packages"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'makkah')}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-extrabold text-[#d4af37] uppercase tracking-wider">
                  Chapter 06 · Full Ground Handling, Visas & 5-Star Suites
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                  All-Inclusive Umrah Pilgrim Packages
                </h3>
              </div>
              <a
                href={createFullCatalogWhatsAppRequest()}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start sm:self-auto text-xs font-bold text-emerald-300 bg-[#091533]/90 px-3 py-1.5 rounded-xl border border-emerald-400/40 hover:bg-[#112452] flex items-center gap-1"
              >
                <span>Custom Package Quote</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {umrahPackages
              .filter((pkg) => matchesSearch(pkg.title + pkg.arabicTitle))
              .map((pkg) => {
                const currentPrice = userMode === 'agent' ? pkg.agentPriceSar : pkg.retailPriceSar;
                return (
                  <div
                    key={pkg.id}
                    className="rounded-2xl bg-[#091533] border border-[#234283] hover:border-[#d4af37] overflow-hidden flex flex-col justify-between shadow-xl transition-all group"
                  >
                    <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                      {!pkg.imageRemoved && pkg.image ? (
                        <img
                          src={getCleanImageUrl(pkg.image, 'makkah')}
                          alt={pkg.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => handleImageFallback(e, 'makkah')}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1">
                          <ImageIcon className="w-6 h-6 text-[#d4af37]/60" />
                          <span className="text-[11px] font-semibold">Photo Removed by Admin</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent" />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-bold text-white bg-[#070e22]/90 backdrop-blur-sm px-2.5 py-0.5 rounded border border-[#d4af37]/40 text-[#f3e5ab]">
                        {pkg.duration}
                      </span>
                    </div>

                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h4 className="text-lg font-bold text-white group-hover:text-[#f3e5ab] transition-colors leading-snug">
                          {pkg.title}
                        </h4>
                        <p className="text-xs text-[#d4af37] font-semibold">{pkg.arabicTitle}</p>
                      </div>

                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {pkg.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-4 border-t border-[#152a55] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Package Rate per Pilgrim:</span>
                          <span className="text-xl font-extrabold text-[#d4af37] font-mono tabular-nums">
                            {formatSar(currentPrice)}
                          </span>
                        </div>

                        <a
                          href={createItemWhatsAppUrl(pkg.title, 'Umrah Package', currentPrice)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow"
                        >
                          <MessageCircle className="w-4 h-4 fill-current" />
                          <span>Book</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* 9. Printable Catalog Letterhead & Coordinates (Visible on Screen and Paper) */}
      <div className="rounded-2xl bg-[#08122c] border border-[#1e3b78] p-6 text-xs text-slate-300 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#1b3469]">
          <div className="flex items-center gap-3">
            <img
              src={COMPANY_LOGO}
              alt={COMPANY_NAME}
              className="h-10 w-auto rounded shadow bg-[#0c1a3b] p-0.5 border border-[#d4af37]/50"
            />
            <div>
              <p className="text-sm font-bold text-white">{COMPANY_NAME}</p>
              <p className="text-xs text-[#d4af37] font-arabic font-bold">{COMPANY_NAME_AR}</p>
            </div>
          </div>
          <div className="text-right text-[11px] text-slate-400">
            <p>Official Tariff Revision: 2026/1448H</p>
            <p>Head Office: {OFFICE_LOCATION}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#d4af37]">Reservations Desk</span>
            <p className="text-white font-bold">{RESERVATIONS_MANAGER_NAME} ({RESERVATIONS_MANAGER_ROLE})</p>
            <p className="text-slate-300 font-mono">Direct Mobile: {RESERVATIONS_MANAGER_PHONE}</p>
            <p className="text-emerald-400 font-mono font-bold">WhatsApp Hotline: {CONTACT_WHATSAPP}</p>
            <p className="text-slate-400">{RESERVATIONS_MANAGER_EMAIL}</p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#d4af37]">Operations & B2B Channel</span>
            <p className="text-white font-bold">{OPERATIONS_PERSON} ({OPERATIONS_ROLE})</p>
            <p className="text-slate-300 font-mono">Mobile: +966 59 707 6775</p>
            <p className="text-slate-400 font-mono">Email: {OPERATIONS_EMAIL}</p>
            <p className="text-slate-400">Licensed under KSA Ministry of Hajj & Umrah</p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-[#d4af37]">Direct Inquiries</span>
            <p className="text-slate-300">
              For group bookings over 20 pax, custom VIP charters, or long-stay rates, please connect with our reservations hotline.
            </p>
            <a
              href={createFullCatalogWhatsAppRequest()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-bold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Connect via WhatsApp Hotline</span>
            </a>
          </div>
        </div>
      </div>

      {/* Print-Only Categorized Catalog View with Real Images */}
      <div className="hidden print:block bg-white text-slate-900 p-6 space-y-8 font-sans">
        <div className="border-b-2 border-[#d4af37] pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={COMPANY_LOGO} alt={COMPANY_NAME} className="h-12 w-auto object-contain" />
            <div>
              <h1 className="text-2xl font-bold text-[#070e22]">{COMPANY_NAME}</h1>
              <p className="text-sm font-arabic text-[#b8860b] font-bold">{COMPANY_NAME_AR}</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-bold">Official Service & Tariff Catalogue (2026 / 1448H)</p>
            <p>Reservations: {RESERVATIONS_MANAGER_NAME} ({RESERVATIONS_MANAGER_PHONE})</p>
          </div>
        </div>

        {/* 1. Best Collection */}
        <div className="space-y-4 print-page-break">
          <h2 className="text-xl font-bold text-[#070e22] border-b border-[#d4af37] pb-2">★ Best Collection (Featured VIP Showcase)</h2>
          <div className="grid grid-cols-2 gap-4">
            {bestCollectionItems.map((item) => (
              <div key={item.id} className="border border-slate-300 rounded-lg p-3 space-y-2 bg-slate-50">
                <img src={item.image} alt={item.title} className="w-full h-32 object-cover rounded" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{item.title}</h3>
                  <p className="text-xs text-[#b8860b] font-bold">{item.arabicTitle}</p>
                  <p className="text-xs font-bold text-amber-800 mt-1">{item.rateCaption} SAR {item.retailPriceSar} {item.unitLabel}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Makkah Hotels */}
        <div className="space-y-4 print-page-break">
          <img
            src="/images/makkah_hotels_banner_1796329756157.jpg"
            alt="Makkah Hotels Banner"
            className="w-full h-36 object-cover rounded-lg border border-[#d4af37]"
          />
          <h2 className="text-xl font-bold text-[#070e22] border-b border-[#d4af37] pb-2">Chapter 01 · Makkah Al-Mukarramah Hotels ({makkahHotels.length} Properties)</h2>
          <div className="grid grid-cols-2 gap-4">
            {makkahHotels.slice(0, 6).map((hotel, idx) => (
              <div key={hotel.id} className="border border-slate-300 rounded-lg p-3 space-y-2 bg-slate-50">
                <img src={getHotelVisualPresentation(hotel, idx).src} alt={hotel.name} className="w-full h-28 object-cover rounded" />
                <div>
                  <h3 className="font-bold text-xs text-slate-900">{hotel.name} ({hotel.classTier})</h3>
                  <p className="text-[11px] text-[#b8860b]">{hotel.arabicName} · {hotel.distanceToHaramMeters}m to Haram</p>
                  <p className="text-xs font-bold text-amber-800 mt-1">From SAR {hotel.pricePerNightSar} / night</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Madinah Hotels */}
        <div className="space-y-4 print-page-break">
          <img
            src="/images/madinah_hotels_banner_1796329758351.jpg"
            alt="Madinah Hotels Banner"
            className="w-full h-36 object-cover rounded-lg border border-emerald-600"
          />
          <h2 className="text-xl font-bold text-[#070e22] border-b border-emerald-600 pb-2">Chapter 02 · Madinah Markaziyah Hotels ({madinahHotels.length} Properties)</h2>
          <div className="grid grid-cols-2 gap-4">
            {madinahHotels.slice(0, 6).map((hotel, idx) => (
              <div key={hotel.id} className="border border-slate-300 rounded-lg p-3 space-y-2 bg-slate-50">
                <img src={getHotelVisualPresentation(hotel, idx + 60).src} alt={hotel.name} className="w-full h-28 object-cover rounded" />
                <div>
                  <h3 className="font-bold text-xs text-slate-900">{hotel.name} ({hotel.classTier})</h3>
                  <p className="text-[11px] text-[#b8860b]">{hotel.arabicName} · {hotel.distanceToHaramMeters}m to Prophet's Mosque</p>
                  <p className="text-xs font-bold text-amber-800 mt-1">From SAR {hotel.pricePerNightSar} / night</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Visas, Transport, Tours & Packages */}
        <div className="space-y-4 print-page-break">
          <h2 className="text-xl font-bold text-[#070e22] border-b border-[#d4af37] pb-2">Saudi Visas, VIP Transport & Umrah Packages</h2>
          <div className="grid grid-cols-2 gap-4">
            {visaProducts.map((v) => (
              <div key={v.id} className="border border-slate-300 rounded-lg p-3 space-y-1 bg-slate-50">
                <img src={v.image} alt={v.title} className="w-full h-24 object-cover rounded" />
                <h3 className="font-bold text-xs text-slate-900">{v.title}</h3>
                <p className="text-[11px] text-amber-800 font-bold">SAR {v.retailPriceSar} ({v.turnaround})</p>
              </div>
            ))}
            {transportProducts.slice(0, 4).map((t) => (
              <div key={t.id} className="border border-slate-300 rounded-lg p-3 space-y-1 bg-slate-50">
                <img src={t.image} alt={t.title} className="w-full h-24 object-cover rounded" />
                <h3 className="font-bold text-xs text-slate-900">{t.title}</h3>
                <p className="text-[11px] text-amber-800 font-bold">SAR {t.retailPriceSar} ({t.capacity})</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
