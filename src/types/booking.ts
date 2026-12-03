export type AppLanguage = 'en' | 'ar';

export type UserMode = 'customer' | 'agent';

export type AppLayer = 'customer' | 'agent' | 'admin';

export type VisaType =
  | 'Umrah Visa'
  | 'Hajj Visa'
  | 'Tourist E-Visa'
  | 'Family Visit Visa'
  | 'Business Visa';

export type HotelCity = 'Makkah' | 'Madinah';

export type HotelClass = 'Economy' | '3-Star' | '4-Star' | '5-Star';

export type TransportClass =
  | 'Private Taxi'
  | 'Family Van (Staria / HiAce)'
  | 'Private Luxury Car'
  | 'Shared Bus/Coaches'
  | 'Haramain Train Booking';

export type HeritageTourId =
  | 'makkah-ziyaraat'
  | 'madinah-holy-sites'
  | 'jeddah-red-sea'
  | 'alula-archeological'
  | 'abha-mountain'
  | 'albahah-heritage';

export type BookingCategory = 'visa' | 'hotel' | 'transport' | 'tour';

export type BookingStatus = 'Pending' | 'Under Review' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface FileAttachment {
  name: string;
  size: string;
  type: string;
  previewUrl?: string;
  dataUrl?: string;
}

export interface MasterBooking {
  id: string;
  createdAt: string;
  category: BookingCategory;
  portalType: UserMode;
  clientName: string;
  contactPhone: string;
  contactEmail?: string;
  clientEmail?: string;
  whatsappNumber: string;
  agentAgencyName?: string;
  agentCode?: string;
  status: BookingStatus;
  summary: string;
  estimatedPriceSar: number;
  // Category specific payloads
  visaDetails?: {
    visaType: VisaType;
    nationality: string;
    passportNumber: string;
    applicantsCount: number;
    expectedTravelDate: string;
    passportCopyUploaded: boolean;
    photoUploaded: boolean;
    passportFileName?: string;
    photoFileName?: string;
  };
  hotelDetails?: {
    city: HotelCity;
    hotelName?: string;
    checkInDate: string;
    checkOutDate: string;
    nightsCount: number;
    roomCount: number;
    classTier: HotelClass;
    mealPlan?: string;
    roomVariantLabel?: string;
    dayRateType?: DayRateType;
  };
  transportDetails?: {
    transportClass: TransportClass;
    pickupLocation: string;
    dropoffDestination: string;
    travelDate: string;
    travelTime: string;
    passengersCount: number;
    luggageCount?: number;
    flightNumber?: string;
  };
  tourDetails?: {
    tourTitle: string;
    tourDate: string;
    groupSize: number;
    guideLanguage: string;
    hotelPickupLocation: string;
  };
  specialNotes?: string;
  // Payment tracking
  paymentMethod?: 'Credit Card' | 'Bank Transfer' | 'Tentative / Pay on Arrival';
  paymentStatus?: 'Paid' | 'Pending Verification' | 'Tentative';
  paymentReference?: string;
  cardLast4?: string;
}

export interface RoomVariantRates {
  double: number;
  triple: number;
  quad: number;
  quint: number;
  hexa: number;
  sharing: number;
  suite: number;
}

export type HotelAvailability = 'Available' | 'Limited' | 'Sold Out' | 'On Request';

export type SeasonKey = 'low' | 'high';

export type DayRateType = 'weekday' | 'weekend';

export interface HotelSuiteOption {
  id: string;
  name: string;
  capacityLabel: string;
  retailSar: number;
  agentSar: number;
}

export interface SeasonalHotelRates {
  lowSeasonSar: number;
  highSeasonSar: number;
}

export type HotelImageKind = 'kaaba-view' | 'haram-view' | 'nabawi-view' | 'hotel-exterior';

export interface UserAccount {
  id: string;
  role: UserMode;
  fullName: string;
  email: string;
  whatsappNumber: string;
  country: string;
  city?: string;
  agencyName?: string;
  licenseOrIata?: string;
  yearlyVolume?: string;
  createdAt: string;
}

export interface HotelData {
  id: string;
  name: string;
  arabicName: string;
  city: HotelCity;
  classTier: HotelClass;
  distanceToHaramMeters: number;
  distanceLabel: string;
  viewType: string;
  pricePerNightSar: number;
  agentRateSar: number;
  seasonalRates?: SeasonalHotelRates;
  imageFocus?: string;
  imageKind?: HotelImageKind;
  roomVariants?: RoomVariantRates;
  agentRoomVariants?: RoomVariantRates;
  hasSuites?: boolean;
  suiteOptions?: HotelSuiteOption[];
  weekendUpliftPct?: number;
  availability?: HotelAvailability;
  amenities: string[];
  rating: number;
  reviewCount: number;
  image?: string;
  imageRemoved?: boolean;
  imageCustom?: boolean;
  additionalImages?: string[];
}

export interface TourPackage {
  id: HeritageTourId;
  title: string;
  arabicTitle: string;
  region: string;
  duration: string;
  image: string;
  imageRemoved?: boolean;
  imageCustom?: boolean;
  additionalImages?: string[];
  highlights: string[];
  inclusions: string[];
  priceSar: number;
  agentRateSar: number;
  description: string;
  vehicleVariants?: TourVehicleVariants;
}

export interface TourVehicleVariants {
  sedan: number;
  gmc: number;
  coaster: number;
  coach: number;
  agentSedan: number;
  agentGmc: number;
  agentCoaster: number;
  agentCoach: number;
}

export interface VisaPackageData {
  id: string;
  type: VisaType;
  description: string;
  validity: string;
  turnaround?: string;
  retailPriceSar: number;
  agentPriceSar: number;
  requirements: string[];
  image?: string;
  imageRemoved?: boolean;
  imageCustom?: boolean;
  additionalImages?: string[];
}

export interface TransportPackageData {
  id: TransportClass;
  title: string;
  vehicleExamples: string;
  capacity: string;
  luggage: string;
  baseFareSar: number;
  agentFareSar: number;
  features: string[];
  image: string;
  imageRemoved?: boolean;
  imageCustom?: boolean;
  additionalImages?: string[];
}

export interface UmrahPackageData {
  id: string;
  title: string;
  arabicTitle: string;
  duration: string;
  retailPriceSar: number;
  agentPriceSar: number;
  features: string[];
  image: string;
  imageRemoved?: boolean;
  imageCustom?: boolean;
  additionalImages?: string[];
}

export interface TransportRoutePricing {
  id: string;
  label: string;
  arabicLabel: string;
  fromCity: 'Makkah' | 'Madinah' | 'Jeddah';
  toCity: 'Makkah' | 'Madinah' | 'Jeddah';
  distanceKm: number;
  durationLabel: string;
  pickup: string;
  dropoff: string;
  fares: {
    'Private Taxi': { customer: number; agent: number };
    'Family Van (Staria / HiAce)': { customer: number; agent: number };
    'Private Luxury Car': { customer: number; agent: number };
    'Shared Bus/Coaches': { customer: number; agent: number };
    'Haramain Train Booking': { customer: number; agent: number };
  };
}

export interface CompanyStaff {
  id: string;
  name: string;
  arabicName?: string;
  role: string;
  arabicRole?: string;
  city: 'Makkah' | 'Madinah' | 'Head Office' | 'Jeddah' | string;
  phone: string;
  whatsapp: string;
  email: string;
  photo?: string;
  status: 'Active on Duty' | 'Standby' | 'On Leave' | string;
  department: 'Reservations' | 'Operations' | 'Fleet & Logistics' | 'Ziyarat Guide' | 'VIP Concierge' | 'Management' | string;
}

export interface BranchHub {
  id: string;
  city: string;
  titleEn: string;
  titleAr: string;
  locationEn: string;
  locationAr: string;
  leadName: string;
  leadRoleEn: string;
  leadRoleAr: string;
  phone: string;
  whatsapp: string;
  email: string;
  hoursEn: string;
  hoursAr: string;
  featuresEn: string[];
  featuresAr: string[];
}

export interface CustomerReview {
  id: string;
  authorName: string;
  authorRole: 'Direct Pilgrim' | 'B2B Travel Agent' | 'Family Leader' | 'Group Coordinator';
  authorLocation: string;
  avatar?: string;
  rating: number;
  date: string;
  serviceType: 'Umrah Package' | 'Hotel Booking' | 'VIP Transport' | 'Ziyarat Tour' | 'Visa Processing';
  serviceTitle: string;
  contentEn: string;
  contentAr: string;
  verified: boolean;
  b2bPartner?: boolean;
}

