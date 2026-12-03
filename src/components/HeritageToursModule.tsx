import React, { useState } from 'react';
import {
  Compass,
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  Calendar,
  Send,
  MessageCircle,
  X,
  Languages,
  Sparkles,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { HERITAGE_TOURS } from '../data/travelData';
import { MasterBooking, TourPackage, UserMode, UserAccount, AppLanguage } from '../types/booking';
import {
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  RESERVATIONS_MANAGER_NAME,
  createWhatsAppUrl,
  formatSar,
} from '../utils/whatsapp';
import { getCleanImageUrl, handleImageFallback } from '../utils/imageUtils';

interface HeritageToursModuleProps {
  userMode: UserMode;
  onAddBooking: (booking: MasterBooking) => void;
  onOpenMasterLog: () => void;
  toursPackages?: TourPackage[];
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

export const HeritageToursModule: React.FC<HeritageToursModuleProps> = ({
  userMode,
  onAddBooking,
  onOpenMasterLog,
  toursPackages,
  currentUser,
  language = 'en',
  onRequestPayment,
}) => {
  const isAr = language === 'ar';
  const [selectedTourForQuote, setSelectedTourForQuote] = useState<TourPackage | null>(null);
  const [activeTourIndex, setActiveTourIndex] = useState(0);
  const [galleryIdx, setGalleryIdx] = useState(0);

  // Quotation Form State
  const [tourDate, setTourDate] = useState('2026-11-18');
  const [groupSize, setGroupSize] = useState<number>(4);
  const [guideLanguage, setGuideLanguage] = useState('English & Urdu');
  const [pickupHotel, setPickupHotel] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState('');

  const [submittedBooking, setSubmittedBooking] = useState<MasterBooking | null>(null);

  const tourList = (toursPackages && toursPackages.length > 0) ? toursPackages : HERITAGE_TOURS;
  const currentTour = tourList[activeTourIndex] || tourList[0];
  const isCurrentTourPhotoRemoved = Boolean(currentTour.imageRemoved && !currentTour.image);
  const currentTourGallery = isCurrentTourPhotoRemoved
    ? []
    : Array.from(new Set([currentTour.image, ...(currentTour.additionalImages || [])].filter(Boolean)));
  const safeGalleryIdx = currentTourGallery.length > 0 ? galleryIdx % currentTourGallery.length : 0;
  const activeShowcaseImage = currentTourGallery[safeGalleryIdx] || '';

  const handleOpenQuoteForm = (tour: TourPackage) => {
    setValidationError('');
    setSelectedTourForQuote(tour);
    setPickupHotel(
      tour.region.includes('Madinah')
        ? 'Dar Al Taqwa Madinah Lobby'
        : tour.region.includes('Makkah')
        ? 'Makkah Clock Tower Hotel Lobby'
        : 'Hotel Concierge Desk'
    );
    if (currentUser) {
      setClientName(currentUser.fullName);
      setClientWhatsapp(currentUser.whatsappNumber);
    } else if (!clientName) {
      setClientName('Family Pilgrimage Delegation');
      setClientWhatsapp('+966597076775');
    }
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTourForQuote) return;

    const resolvedName = (currentUser?.fullName || clientName || '').trim();
    const resolvedPhone = (currentUser?.whatsappNumber || clientWhatsapp || '').trim();
    const cleanPhoneDigits = resolvedPhone.replace(/\D/g, '');

    if (!tourDate.trim()) {
      setValidationError(isAr ? 'يرجى تحديد تاريخ الجولة.' : 'Please select a tour departure date.');
      return;
    }
    if (!groupSize || groupSize < 1) {
      setValidationError(isAr ? 'يجب تحديد شخص واحد على الأقل.' : 'Group size must be at least 1 passenger.');
      return;
    }
    if (pickupHotel.trim().length < 2) {
      setValidationError(isAr ? 'يرجى تحديد موقع الفندق للاستلام.' : 'Please enter your hotel pickup location.');
      return;
    }
    if (resolvedName.length < 2) {
      setValidationError(isAr ? 'يرجى إدخال اسم المسافر أو الوكالة (حرفين على الأقل).' : 'Please enter a valid traveler or agency name (at least 2 characters).');
      return;
    }
    if (cleanPhoneDigits.length < 7) {
      setValidationError(isAr ? 'يرجى إدخال رقم واتساب صحيح (7 أرقام على الأقل).' : 'Please enter a valid WhatsApp number (at least 7 digits).');
      return;
    }

    setValidationError('');

    const unitPrice =
      userMode === 'agent'
        ? (selectedTourForQuote.agentRateSar ?? Math.max(1, selectedTourForQuote.priceSar - 10))
        : selectedTourForQuote.priceSar;
    const totalEst = unitPrice * groupSize;
    const newBookingId = `NS-${Math.floor(1000 + Math.random() * 9000)}`;

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newBooking: MasterBooking = {
      id: newBookingId,
      createdAt: formattedDate,
      category: 'tour',
      portalType: userMode,
      clientName: resolvedName,
      contactPhone: resolvedPhone,
      whatsappNumber: resolvedPhone,
      clientEmail: currentUser?.email,
      agentAgencyName: userMode === 'agent' ? (currentUser?.agencyName || 'B2B Partner Agent') : undefined,
      status: 'Pending',
      summary: `${selectedTourForQuote.title} (${groupSize} Pax, ${guideLanguage} Guide)`,
      estimatedPriceSar: totalEst,
      tourDetails: {
        tourTitle: selectedTourForQuote.title,
        tourDate,
        groupSize,
        guideLanguage,
        hotelPickupLocation: pickupHotel || 'Hotel Lobby',
      },
      specialNotes: notes || 'Private vehicle with air conditioning and bottled Zamzam water.',
    };

    if (onRequestPayment) {
      onRequestPayment(newBooking, {
        title: selectedTourForQuote.title,
        category: 'Heritage Tour / Ziyarat',
        summary: `${selectedTourForQuote.title} (${groupSize} Pax · ${guideLanguage})`,
        totalAmountSar: totalEst,
      });
      setSelectedTourForQuote(null);
      return;
    }

    onAddBooking(newBooking);
    setSelectedTourForQuote(null);
    setSubmittedBooking(newBooking);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Module Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-wider">
            <Compass className="w-4 h-4" />
            <span>Islamic Heritage & Saudi Cultural Expeditions</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1">
            Saudi Heritage & Ziyaraat Tours
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Explore 6 predefined curated itineraries covering sacred pilgrimage landmarks, Nabataean
            UNESCO monuments, coastal Red Sea heritage, and scenic mountain highlands.
          </p>
        </div>
      </div>

      {/* Featured Interactive Itinerary Showcase */}
      <div className="rounded-2xl overflow-hidden bg-[#091533] border border-[#1b3469] grid grid-cols-1 lg:grid-cols-12 shadow-2xl">
        {/* Left Column: Image with Gradient Scrim (6 cols) */}
        <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[460px] bg-slate-900">
          {!isCurrentTourPhotoRemoved && activeShowcaseImage ? (
            <img
              src={getCleanImageUrl(activeShowcaseImage, 'tours')}
              alt={currentTour.title}
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e, 'tours')}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[300px] lg:min-h-[460px] bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-2">
              <ImageIcon className="w-10 h-10 text-[#d4af37]/60" />
              <span className="text-xs font-semibold">Tour Photo Removed by Admin</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#091533] pointer-events-none" />
          {currentTourGallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setGalleryIdx((prev) => (prev - 1 + currentTourGallery.length) % currentTourGallery.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                aria-label="Previous tour image"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setGalleryIdx((prev) => (prev + 1) % currentTourGallery.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                aria-label="Next tour image"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="absolute top-4 right-4 text-[10px] font-mono font-bold text-white bg-black/70 px-2 py-0.5 rounded border border-white/20">
                {safeGalleryIdx + 1}/{currentTourGallery.length}
              </span>
            </>
          )}
          <div className="absolute top-4 left-4 p-2 rounded-lg bg-[#070e22]/90 backdrop-blur-md border border-[#223e78] text-xs">
            <span className="text-[#d4af37] font-bold">{currentTour.region}</span>
            <span className="mx-2 text-slate-400">·</span>
            <span className="text-slate-200">{currentTour.duration}</span>
          </div>
        </div>

        {/* Right Column: In-depth Itinerary Breakdown (6 cols) */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                Featured Itinerary
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white font-display">
                {currentTour.title}
              </h2>
              <p className="text-sm font-semibold text-[#f3e5ab] mt-0.5">{currentTour.arabicTitle}</p>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {currentTour.description}
            </p>

            {/* Itinerary Highlights */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Itinerary Highlights Included:
              </span>
              <ul className="grid grid-cols-1 gap-1.5 text-xs text-slate-200">
                {currentTour.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Pricing & CTA */}
          <div className="pt-4 border-t border-[#152a55] flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] text-slate-400">
                Rate ({userMode === 'agent' ? 'B2B Wholesale' : 'Standard'}):
              </span>
              <p className="text-2xl font-extrabold text-[#d4af37] font-mono tabular-nums">
                {formatSar(userMode === 'agent' ? currentTour.agentRateSar : currentTour.priceSar)}
                <span className="text-xs font-normal text-slate-400 font-sans"> / person</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenQuoteForm(currentTour)}
                className="py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-lg shadow-blue-900/30"
              >
                Request Tour Quotation
              </button>
              <a
                href={createWhatsAppUrl(
                  `*Assalam-o-Alaikum Brother ${RESERVATIONS_MANAGER_NAME} (Reservations Manager - Najmat Safar)* 🌟\n` +
                  `I am inquiring about the *${currentTour.title}* (${currentTour.region}):\n` +
                  `• Duration: ${currentTour.duration}\n` +
                  `Please share itinerary schedule and guide availability.`,
                  CONTACT_WHATSAPP_DIGITS
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 text-white font-bold text-xs border border-emerald-500/30 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* List View Fields Mapping All 6 Predefined Itineraries */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
              Complete Itineraries Mapping
            </span>
            <h3 className="text-xl font-bold text-white font-display">
              All 6 Predefined Guided Tour Itineraries
            </h3>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            Click on any itinerary to preview or request a quote
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tourList.map((tour, idx) => {
            const isSelected = activeTourIndex === idx;
            const price = userMode === 'agent'
              ? (tour.agentRateSar ?? Math.max(1, tour.priceSar - 10))
              : tour.priceSar;

            return (
              <div
                key={tour.id}
                onClick={() => {
                  setActiveTourIndex(idx);
                  setGalleryIdx(0);
                }}
                className={`cursor-pointer rounded-2xl bg-[#091533] border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                  isSelected
                    ? 'border-[#d4af37] shadow-xl shadow-[#d4af37]/10 ring-1 ring-[#d4af37]/50'
                    : 'border-[#1b3469] hover:border-[#2b4c94]'
                }`}
              >
                <div className="relative h-36 w-full overflow-hidden bg-slate-900">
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
                  <div className="absolute top-2.5 left-2.5">
                    <span className="text-[10px] font-bold text-white bg-[#070e22]/90 backdrop-blur-sm px-2 py-0.5 rounded border border-[#d4af37]/40 text-[#f3e5ab]">
                      {tour.region}
                    </span>
                  </div>
                  <div className="absolute bottom-1.5 right-2 text-[10px] font-mono text-slate-300 bg-black/60 px-2 py-0.5 rounded">
                    {tour.duration}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <h4 className="text-base font-bold text-white leading-snug">
                      {tour.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">{tour.arabicTitle}</p>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {tour.description}
                  </p>

                  <div className="p-2.5 rounded-lg bg-[#0c1836] border border-[#172e5c] space-y-1 text-[11px] text-slate-300">
                    <span className="font-semibold text-slate-200">Key Stops:</span>
                    <p className="truncate text-slate-400">
                      {tour.highlights.slice(0, 2).join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#152a55] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400">Price / Person:</span>
                    <p className="text-sm font-bold text-[#f3e5ab] font-mono tabular-nums">
                      {formatSar(price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenQuoteForm(tour);
                    }}
                    className="py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors"
                  >
                    Request Quote
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quotation Request Dialog Form */}
      {selectedTourForQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#091533] border border-[#274889] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedTourForQuote(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                Tour Quotation & Reservation Request
              </span>
              <h3 className="text-xl font-bold text-white font-display">
                {selectedTourForQuote.title}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {selectedTourForQuote.region} · {selectedTourForQuote.duration}
              </p>
            </div>

            <form onSubmit={handleQuoteSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Tour Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={tourDate}
                    onChange={(e) => setTourDate(e.target.value)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Group Size (Pax) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={groupSize}
                    onChange={(e) => setGroupSize(parseInt(e.target.value) || 1)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Preferred Guide Language
                  </label>
                  <select
                    value={guideLanguage}
                    onChange={(e) => setGuideLanguage(e.target.value)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white"
                  >
                    <option value="English & Urdu">English & Urdu (Multilingual Scholar)</option>
                    <option value="Arabic">Arabic (Local Saudi Historian / Rawi)</option>
                    <option value="English Only">English Only</option>
                    <option value="Urdu / Hindi">Urdu / Hindi</option>
                    <option value="Indonesian / Malay">Indonesian / Malay</option>
                    <option value="Turkish">Turkish</option>
                    <option value="French">French</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Hotel Pickup Location *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Makkah Clock Tower Hotel Lobby"
                    value={pickupHotel}
                    onChange={(e) => setPickupHotel(e.target.value)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Lead Traveler / Agency Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tariq Mehmood"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +966597076775"
                    value={clientWhatsapp}
                    onChange={(e) => setClientWhatsapp(e.target.value)}
                    className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Special Notes / Accessibility Requests
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Senior citizens in group, wheelchair accessible van, specific historical stops..."
                  className="w-full bg-[#0d1e44] border border-[#223e78] rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>

              {/* Price Calculation */}
              <div className="p-3 rounded-xl bg-[#0c1836] border border-[#1b3469] flex items-center justify-between text-xs">
                <span className="text-slate-300">Total Quotation Estimate:</span>
                <span className="text-base font-extrabold text-[#d4af37] font-mono tabular-nums">
                  {formatSar(
                    (userMode === 'agent' ? selectedTourForQuote.agentRateSar : selectedTourForQuote.priceSar) *
                      groupSize
                  )}
                </span>
              </div>

              {validationError && (
                <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200">
                  {validationError}
                </div>
              )}

              <div className="space-y-2 pt-2">
                <a
                  href={createWhatsAppUrl(
                    `*NAJMAT SAFAR Services Company - Tour Reservation Inquiry*\n` +
                    `*Attention: Brother M Sheraz Ahmad (Reservations Manager)* 🕌\n\n` +
                    `Assalam-o-Alaikum,\nI would like to reserve the guided tour:\n` +
                    `• *Itinerary:* ${selectedTourForQuote.title} (${selectedTourForQuote.region})\n` +
                    `• *Date:* ${tourDate}\n` +
                    `• *Group Size:* ${groupSize} Pax (${guideLanguage} Guide)\n` +
                    `• *Hotel Pickup:* ${pickupHotel || 'Hotel Lobby'}\n` +
                    `• *Client Name:* ${clientName || 'Valued Guest'}\n` +
                    `• *Est. Total:* SAR ${((userMode === 'agent' ? selectedTourForQuote.agentRateSar : selectedTourForQuote.priceSar) * groupSize).toLocaleString()}\n\n` +
                    `Please check guide & vehicle availability. Barakallahu Feekum!`,
                    CONTACT_WHATSAPP_DIGITS
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Send Direct to WhatsApp Hotline ({CONTACT_WHATSAPP})</span>
                </a>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#142956] hover:bg-[#1e3c7c] text-white font-bold text-xs flex items-center justify-center gap-2 border border-[#274889] cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#d4af37]" />
                  <span>Log Tour Request in Bookings Master Log</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                Guided Tour Request Recorded!
              </h3>
              <p className="text-xs text-slate-300">
                Reference #{submittedBooking.id} is now consolidated in the Bookings Master Log.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1e3a73] space-y-2 text-xs text-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Itinerary:</span>
                <span className="font-semibold text-white">{submittedBooking.tourDetails?.tourTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date & Pax:</span>
                <span className="font-mono">
                  {submittedBooking.tourDetails?.tourDate} ({submittedBooking.tourDetails?.groupSize} Pax)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Guide Language:</span>
                <span>{submittedBooking.tourDetails?.guideLanguage}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Price:</span>
                <span className="font-mono font-bold text-[#f3e5ab]">
                  SAR {submittedBooking.estimatedPriceSar.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={createWhatsAppUrl(
                  `*NAJMAT SAFAR Services Company - Tour Booking Ref #${submittedBooking.id}*\n` +
                  `Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager),\n\n` +
                  `I have booked a guided tour on the portal:\n` +
                  `• *Itinerary:* ${submittedBooking.tourDetails?.tourTitle}\n` +
                  `• *Lead Guest:* ${submittedBooking.clientName}\n` +
                  `• *Date:* ${submittedBooking.tourDetails?.tourDate}\n` +
                  `• *Group Size:* ${submittedBooking.tourDetails?.groupSize} Pax (${submittedBooking.tourDetails?.guideLanguage})\n` +
                  `• *Pickup:* ${submittedBooking.tourDetails?.hotelPickupLocation}\n` +
                  `• *Total:* SAR ${submittedBooking.estimatedPriceSar.toLocaleString()}\n\n` +
                  `Please confirm guide and transport assignment. Barakallahu Feekum!`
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
                Open Bookings Master Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
