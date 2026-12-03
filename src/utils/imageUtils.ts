import type { HotelData, HotelImageKind } from '../types/booking';

// High-reliability image helper with resilient fallbacks for cross-device compatibility
// Ensures every hotel and transport card renders distinct authentic visuals.

export const LOCAL_FLEET_IMAGES = {
  gmc_yukon: '/images/transport_gmc_yukon_1792440912509.jpg',
  vip_airport_yukon: '/images/vip_airport_fleet_exterior_1795890782543.jpg',
  staria_van: '/images/transport_staria_van_1793542337830.jpg',
  hiace_van: '/images/transport_hiace_fleet_1793619933516.jpg',
  coaster_bus: '/images/transport_coaster_vip_1793619996639.jpg',
  luxury_bus: '/images/transport_luxury_bus_1792440914113.jpg',
  bullet_train: '/images/transport_haramain_train_1792440912529.jpg',
  sedan_taxi: '/images/transport_sedan_chauffeur_1792440914624.jpg',
  airport_transfer: '/images/airport_sedan_transfer_1792437764284.jpg',
  fleet_lineup: '/images/hero_luxury_fleet_1792437763859.jpg',
  vip_executive: '/images/best_collection_vip_transport_1793872018905.jpg',
  haramain_vip: '/images/catalogue_haramain_vip_1794844352681.jpg',
};

export const LOCAL_HOTEL_VIEWS = {
  makkahKaabaPanorama: '/images/makkah_kaaba_panoramic_view_1795890779811.jpg',
  makkahHaramCourtyard: '/images/makkah_haram_courtyard_exterior_1795890779991.jpg',
  makkahKaabaSuite: '/images/hotel_makkah_kaaba_suite_1792499208994.jpg',
  makkahCataloguePanorama: '/images/catalogue_makkah_panorama_1794844352642.jpg',
  makkahGoldenHourBanner: '/images/makkah_hotels_banner_1796329756157.jpg',
  makkahSkylineSanctuary: '/images/hero_saudi_travel_1792439428238.jpg',
  makkahHotelFrontExterior: '/images/makkah_hotel_front_exterior_1795890780676.jpg',
  madinahNabawiDome: '/images/madinah_nabawi_dome_view_1795890780114.jpg',
  madinahCourtyardView: '/images/catalogue_madinah_courtyard_1794844352575.jpg',
  madinahTwilightBanner: '/images/madinah_hotels_banner_1796329758351.jpg',
  madinahProphetSuite: '/images/hotel_madinah_prophet_suite_1792499223053.jpg',
  madinahZiyaratCourtyard: '/images/tour_madinah_ziyarat_1792439429504.jpg',
  madinahHotelFrontExterior: '/images/madinah_hotel_front_exterior_1795890781641.jpg',
  hotelFacadeLuxurySuite: '/images/best_collection_luxury_suite_1793872019639.jpg',
  hotelGrandLobbyFront: '/images/hotel_luxury_reception_lobby_1792499236830.jpg',
  hotelArchitecturalTower: '/images/hotel_luxury_suite_1792440914461.jpg',
  makkahRoyalSuitePanorama: '/images/umrah_packages_banner_1796329758853.jpg',
  hijaziHeritageFacade: '/images/tour_jeddah_balad_1792439429049.jpg',
};

export const LOCAL_DEFAULT_IMAGES = {
  makkah: LOCAL_HOTEL_VIEWS.makkahKaabaPanorama,
  makkah_hotel: LOCAL_HOTEL_VIEWS.makkahHotelFrontExterior,
  madinah: LOCAL_HOTEL_VIEWS.madinahNabawiDome,
  madinah_hotel: LOCAL_HOTEL_VIEWS.madinahHotelFrontExterior,
  transport: LOCAL_FLEET_IMAGES.vip_airport_yukon,
  staria: LOCAL_FLEET_IMAGES.staria_van,
  hiace: LOCAL_FLEET_IMAGES.hiace_van,
  coaster: LOCAL_FLEET_IMAGES.coaster_bus,
  bus: LOCAL_FLEET_IMAGES.luxury_bus,
  train: LOCAL_FLEET_IMAGES.bullet_train,
  sedan: LOCAL_FLEET_IMAGES.sedan_taxi,
  taxi: LOCAL_FLEET_IMAGES.airport_transfer,
  tours: '/images/tour_alula_hegra_1792439429035.jpg',
  visa: '/images/visa_passport_documents_1792497930779.jpg',
  general: '/images/hero_saudi_travel_1792439428238.jpg',
};

// Secondary CDN Fallbacks in case local image is somehow missing or unreadable
export const CDN_FALLBACK_IMAGES = {
  makkah: 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=1200&q=80',
  makkah_hotel: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  madinah: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1200&q=80',
  madinah_hotel: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  transport: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  staria: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  hiace: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  coaster: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
  bus: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
  train: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80',
  sedan: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  taxi: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  tours: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
  visa: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
  general: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80',
};

export const FALLBACK_IMAGES = CDN_FALLBACK_IMAGES;

export type ImageCategory = keyof typeof LOCAL_DEFAULT_IMAGES;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const MAKKAH_KAABA_HARAM_IMAGES = [
  LOCAL_HOTEL_VIEWS.makkahKaabaPanorama,
  LOCAL_HOTEL_VIEWS.makkahHaramCourtyard,
  LOCAL_HOTEL_VIEWS.makkahKaabaSuite,
  LOCAL_HOTEL_VIEWS.makkahCataloguePanorama,
  LOCAL_HOTEL_VIEWS.makkahGoldenHourBanner,
  LOCAL_HOTEL_VIEWS.makkahRoyalSuitePanorama,
  LOCAL_HOTEL_VIEWS.makkahSkylineSanctuary,
];

const MAKKAH_EXTERIOR_FRONT_IMAGES = [
  LOCAL_HOTEL_VIEWS.makkahHotelFrontExterior,
  LOCAL_HOTEL_VIEWS.hotelArchitecturalTower,
  LOCAL_HOTEL_VIEWS.hotelFacadeLuxurySuite,
  LOCAL_HOTEL_VIEWS.hotelGrandLobbyFront,
  LOCAL_HOTEL_VIEWS.hijaziHeritageFacade,
];

const MADINAH_NABAWI_HARAM_IMAGES = [
  LOCAL_HOTEL_VIEWS.madinahNabawiDome,
  LOCAL_HOTEL_VIEWS.madinahCourtyardView,
  LOCAL_HOTEL_VIEWS.madinahTwilightBanner,
  LOCAL_HOTEL_VIEWS.madinahProphetSuite,
  LOCAL_HOTEL_VIEWS.madinahZiyaratCourtyard,
];

const MADINAH_EXTERIOR_FRONT_IMAGES = [
  LOCAL_HOTEL_VIEWS.madinahHotelFrontExterior,
  LOCAL_HOTEL_VIEWS.makkahHotelFrontExterior,
  LOCAL_HOTEL_VIEWS.hotelGrandLobbyFront,
  LOCAL_HOTEL_VIEWS.hotelFacadeLuxurySuite,
  LOCAL_HOTEL_VIEWS.hijaziHeritageFacade,
];

const DISTINCT_FOCAL_POSITIONS = [
  '50% 50%',
  '32% 38%',
  '68% 36%',
  '42% 62%',
  '62% 58%',
  '25% 50%',
  '75% 48%',
  '50% 30%',
  '50% 70%',
  '36% 46%',
  '64% 44%',
  '45% 35%',
];

const DISTINCT_TONE_FILTERS = [
  'contrast(1.03) saturate(1.05)',
  'brightness(1.03) contrast(1.05) saturate(1.08)',
  'contrast(1.06) saturate(0.96)',
  'brightness(0.97) contrast(1.08) saturate(1.1)',
  'sepia(0.08) contrast(1.04) saturate(1.06)',
  'brightness(1.02) saturate(1.12)',
];

/**
 * Classifies whether a hotel qualifies for Haram/Kaaba/Nabawi view photography
 * versus exterior hotel front-view photography.
 */
export function resolveHotelImageKind(hotel: Pick<HotelData, 'city' | 'classTier' | 'distanceToHaramMeters' | 'viewType' | 'imageKind'>): HotelImageKind {
  if (hotel.imageKind) return hotel.imageKind;

  const viewLower = (hotel.viewType || '').toLowerCase();
  const hasKaabaMention = viewLower.includes('kaaba') || viewLower.includes('sanctuary');
  const hasHaramMention =
    viewLower.includes('haram') ||
    viewLower.includes('grand mosque') ||
    viewLower.includes('clock tower') ||
    viewLower.includes('courtyard');
  const hasNabawiMention =
    viewLower.includes('prophet') ||
    viewLower.includes('nabawi') ||
    viewLower.includes('piazza') ||
    viewLower.includes('green dome') ||
    viewLower.includes('courtyard');

  if (hotel.city === 'Makkah') {
    if (hotel.classTier === '5-Star' && (hasKaabaMention || hotel.distanceToHaramMeters <= 200)) {
      return 'kaaba-view';
    }
    if (
      (hotel.classTier === '5-Star' || hotel.classTier === '4-Star') &&
      (hasHaramMention || hotel.distanceToHaramMeters <= 380)
    ) {
      return 'haram-view';
    }
    return 'hotel-exterior';
  }

  // Madinah
  if (
    (hotel.classTier === '5-Star' || hotel.classTier === '4-Star') &&
    (hasNabawiMention || hotel.distanceToHaramMeters <= 350)
  ) {
    return 'nabawi-view';
  }
  return 'hotel-exterior';
}

/**
 * Picks a deterministic primary local image path for a hotel based on its category & view.
 */
export function getHotelDistinctImagePath(
  hotel: Pick<HotelData, 'id' | 'city' | 'classTier' | 'distanceToHaramMeters' | 'viewType' | 'imageKind'>,
  index = 0
): string {
  const kind = resolveHotelImageKind(hotel);
  const hash = hashString(hotel.id || `hotel-${index}`) + index;

  if (kind === 'kaaba-view') {
    // Prioritize panoramic Kaaba & Haram courtyard views
    const kaabaPool = [
      LOCAL_HOTEL_VIEWS.makkahKaabaPanorama,
      LOCAL_HOTEL_VIEWS.makkahKaabaSuite,
      LOCAL_HOTEL_VIEWS.makkahHaramCourtyard,
      LOCAL_HOTEL_VIEWS.makkahCataloguePanorama,
    ];
    return kaabaPool[hash % kaabaPool.length];
  }

  if (kind === 'haram-view') {
    return MAKKAH_KAABA_HARAM_IMAGES[hash % MAKKAH_KAABA_HARAM_IMAGES.length];
  }

  if (kind === 'nabawi-view') {
    return MADINAH_NABAWI_HARAM_IMAGES[hash % MADINAH_NABAWI_HARAM_IMAGES.length];
  }

  if (hotel.city === 'Madinah') {
    return MADINAH_EXTERIOR_FRONT_IMAGES[hash % MADINAH_EXTERIOR_FRONT_IMAGES.length];
  }

  return MAKKAH_EXTERIOR_FRONT_IMAGES[hash % MAKKAH_EXTERIOR_FRONT_IMAGES.length];
}

export interface HotelVisualPresentation {
  src: string;
  objectPosition: string;
  filterStyle: string;
  viewPerspectiveLabel: string;
  imageKind: HotelImageKind;
  isSanctuaryView: boolean;
  isRemoved: boolean;
}

/**
 * Produces a unique visual presentation per hotel so every hotel card looks distinct,
 * displaying Kaaba/Haram/Nabawi views for star Haram-front properties and exterior
 * hotel front-view facades for off-Haram properties. Respects explicit Admin image removal
 * and custom Admin image replacements.
 */
export function getHotelVisualPresentation(
  hotel: HotelData,
  index = 0
): HotelVisualPresentation {
  const imageKind = resolveHotelImageKind(hotel);
  const hash = hashString(`${hotel.id}-${hotel.name}`) + index * 7;

  const viewPerspectiveLabel =
    imageKind === 'kaaba-view'
      ? 'Kaaba & Haram Front View'
      : imageKind === 'haram-view'
      ? 'Haram Courtyard View'
      : imageKind === 'nabawi-view'
      ? "Prophet's Mosque Front View"
      : `${hotel.city} Exterior Front View`;

  if (hotel.imageRemoved && !hotel.image) {
    return {
      src: '',
      objectPosition: '50% 50%',
      filterStyle: 'none',
      viewPerspectiveLabel,
      imageKind,
      isSanctuaryView: imageKind !== 'hotel-exterior',
      isRemoved: true,
    };
  }

  // Use custom admin-uploaded/picked image directly; rotate legacy seed defaults for variety
  const legacyOverused = new Set([
    '/images/hotel_makkah_kaaba_suite_1792499208994.jpg',
    '/images/hotel_luxury_suite_1792440914461.jpg',
    '/images/hotel_madinah_prophet_suite_1792499223053.jpg',
  ]);

  const useDirectImage =
    Boolean(hotel.image) && (Boolean(hotel.imageCustom) || !legacyOverused.has(hotel.image!));

  const preferredSrc = useDirectImage
    ? getCleanImageUrl(hotel.image, hotel.city === 'Makkah' ? 'makkah_hotel' : 'madinah_hotel')
    : getHotelDistinctImagePath(hotel, index);

  const objectPosition = hotel.imageCustom
    ? '50% 50%'
    : hotel.imageFocus || DISTINCT_FOCAL_POSITIONS[hash % DISTINCT_FOCAL_POSITIONS.length];
  const filterStyle = hotel.imageCustom
    ? 'none'
    : DISTINCT_TONE_FILTERS[(hash >> 2) % DISTINCT_TONE_FILTERS.length];

  return {
    src: preferredSrc,
    objectPosition,
    filterStyle,
    viewPerspectiveLabel,
    imageKind,
    isSanctuaryView: imageKind !== 'hotel-exterior',
    isRemoved: false,
  };
}

export interface LibraryImageOption {
  label: string;
  category: 'Makkah Haram' | 'Madinah Nabawi' | 'Hotel Exterior' | 'Transport Fleet' | 'Tours & Visas';
  path: string;
}

export const LIBRARY_IMAGE_OPTIONS: LibraryImageOption[] = [
  { label: 'Makkah Kaaba Panorama', category: 'Makkah Haram', path: LOCAL_HOTEL_VIEWS.makkahKaabaPanorama },
  { label: 'Makkah Haram Courtyard', category: 'Makkah Haram', path: LOCAL_HOTEL_VIEWS.makkahHaramCourtyard },
  { label: 'Makkah Kaaba Suite View', category: 'Makkah Haram', path: LOCAL_HOTEL_VIEWS.makkahKaabaSuite },
  { label: 'Makkah Catalogue Panorama', category: 'Makkah Haram', path: LOCAL_HOTEL_VIEWS.makkahCataloguePanorama },
  { label: 'Makkah Sanctuary Skyline', category: 'Makkah Haram', path: LOCAL_HOTEL_VIEWS.makkahSkylineSanctuary },
  { label: 'Madinah Green Dome View', category: 'Madinah Nabawi', path: LOCAL_HOTEL_VIEWS.madinahNabawiDome },
  { label: 'Madinah Courtyard Piazza', category: 'Madinah Nabawi', path: LOCAL_HOTEL_VIEWS.madinahCourtyardView },
  { label: 'Madinah Prophet Suite View', category: 'Madinah Nabawi', path: LOCAL_HOTEL_VIEWS.madinahProphetSuite },
  { label: 'Madinah Mosque Courtyard', category: 'Madinah Nabawi', path: LOCAL_HOTEL_VIEWS.madinahZiyaratCourtyard },
  { label: 'Makkah Hotel Front Exterior', category: 'Hotel Exterior', path: LOCAL_HOTEL_VIEWS.makkahHotelFrontExterior },
  { label: 'Madinah Hotel Front Exterior', category: 'Hotel Exterior', path: LOCAL_HOTEL_VIEWS.madinahHotelFrontExterior },
  { label: 'Luxury Architectural Tower', category: 'Hotel Exterior', path: LOCAL_HOTEL_VIEWS.hotelArchitecturalTower },
  { label: 'Royal Luxury Suite Facade', category: 'Hotel Exterior', path: LOCAL_HOTEL_VIEWS.hotelFacadeLuxurySuite },
  { label: 'Grand Hotel Reception Lobby', category: 'Hotel Exterior', path: LOCAL_HOTEL_VIEWS.hotelGrandLobbyFront },
  { label: 'VIP GMC Yukon Airport', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.vip_airport_yukon },
  { label: 'GMC Yukon XL Chauffeur', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.gmc_yukon },
  { label: 'Hyundai Staria VIP Van', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.staria_van },
  { label: 'Toyota HiAce 11-Seater', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.hiace_van },
  { label: 'Toyota Coaster 22-Seater', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.coaster_bus },
  { label: 'Mercedes 49-Seater Coach', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.luxury_bus },
  { label: 'Haramain Bullet Train', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.bullet_train },
  { label: 'Private Sedan Chauffeur', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.sedan_taxi },
  { label: 'Airport Express Sedan', category: 'Transport Fleet', path: LOCAL_FLEET_IMAGES.airport_transfer },
  { label: 'Makkah Golden Hour Haram Banner', category: 'Makkah Haram', path: LOCAL_HOTEL_VIEWS.makkahGoldenHourBanner },
  { label: 'Makkah Royal Suite Overlooking Haram', category: 'Makkah Haram', path: LOCAL_HOTEL_VIEWS.makkahRoyalSuitePanorama },
  { label: 'Madinah Twilight Courtyard Panorama', category: 'Madinah Nabawi', path: LOCAL_HOTEL_VIEWS.madinahTwilightBanner },
  { label: 'Jabal Al-Nour Ziyaraat Vista', category: 'Tours & Visas', path: '/images/ziyaraat_tours_banner_1796329757853.jpg' },
  { label: 'AlUla Hegra UNESCO Site', category: 'Tours & Visas', path: '/images/tour_alula_hegra_1792439429035.jpg' },
  { label: 'Jeddah Historic Al-Balad', category: 'Tours & Visas', path: '/images/tour_jeddah_balad_1792439429049.jpg' },
  { label: 'Abha Asir Mountains', category: 'Tours & Visas', path: '/images/tour_abha_asir_mountains_1792497950591.jpg' },
  { label: 'Al Bahah Thee Ain Village', category: 'Tours & Visas', path: '/images/tour_albaha_marble_village_1792497930013.jpg' },
  { label: 'Saudi Visa & Passport Desk', category: 'Tours & Visas', path: '/images/visa_passport_documents_1792497930779.jpg' },
  { label: 'Consular VIP Travel Lounge', category: 'Tours & Visas', path: '/images/saudi_visas_banner_1796329757129.jpg' },
  { label: 'Family Arrival VIP Hospitality', category: 'Tours & Visas', path: '/images/family_visa_hospitality_1796329758462.jpg' },
  { label: 'Riyadh Financial District Skyline', category: 'Tours & Visas', path: '/images/business_investor_visa_1796329758780.jpg' },
];

/**
 * Normalizes any image path:
 * If it points to `/src/assets/images/something.jpg`, converts to `/images/something.jpg`
 * so Vite serves it statically in both dev and production.
 */
export function getCleanImageUrl(path?: string, category: ImageCategory = 'general'): string {
  if (!path || path.trim() === '') {
    return LOCAL_DEFAULT_IMAGES[category] || LOCAL_DEFAULT_IMAGES.general;
  }

  // Already base64 or absolute external URL
  if (path.startsWith('data:') || path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  // Convert legacy /src/assets/images/ or src/assets/images/ to /images/
  if (path.startsWith('/src/assets/images/')) {
    const filename = path.replace('/src/assets/images/', '');
    return `/images/${filename}`;
  }

  if (path.startsWith('src/assets/images/')) {
    const filename = path.replace('src/assets/images/', '');
    return `/images/${filename}`;
  }

  // Ensure absolute leading slash for Vite public dir
  if (!path.startsWith('/') && !path.startsWith('http')) {
    return `/${path}`;
  }

  return path;
}

/**
 * Image error handler callback: multi-stage resilient fallback
 * 1. Tries the verified local fallback for that category
 * 2. Tries the CDN fallback
 * 3. Falls back to an inline SVG placeholder to guarantee no broken browser icon
 */
export function handleImageFallback(
  event: React.SyntheticEvent<HTMLImageElement, Event>,
  category: ImageCategory = 'general'
) {
  const target = event.currentTarget;
  const localFallback = LOCAL_DEFAULT_IMAGES[category] || LOCAL_DEFAULT_IMAGES.general;
  const cdnFallback = CDN_FALLBACK_IMAGES[category] || CDN_FALLBACK_IMAGES.general;

  // First fallback attempt: local verified image
  if (target.src && !target.src.endsWith(localFallback)) {
    target.src = localFallback;
    return;
  }

  // Second fallback attempt: high-speed CDN image
  if (target.src !== cdnFallback) {
    target.src = cdnFallback;
    return;
  }

  // Final fallback: Inline luxury gold placeholder SVG (guaranteed never to fail)
  target.onerror = null;
  target.src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450" fill="%23091533"><rect width="800" height="450" fill="%23091533"/><circle cx="400" cy="225" r="70" fill="%23142956" stroke="%23d4af37" stroke-width="2"/><text x="400" y="235" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23f3e5ab" text-anchor="middle">Najmat Safar</text></svg>`;
}
