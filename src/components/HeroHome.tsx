import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  Hotel,
  Car,
  Compass,
  TableProperties,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Phone,
  Mail,
  Building2,
  Users,
  Clock,
  Sparkles,
  MessageCircle,
  MapPin,
  Package,
  Layers,
  ChevronDown,
  Plane,
  Calculator,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { UserMode, AppLanguage } from '../types/booking';
import { CustomerTestimonials } from './CustomerTestimonials';
import { CatalogueCategory } from './CatalogueModule';
import {
  COMPANY_NAME,
  COMPANY_NAME_AR,
  COMPANY_LOGO,
  CONTACT_WHATSAPP,
  RESERVATIONS_MANAGER_NAME,
  RESERVATIONS_MANAGER_ROLE,
  RESERVATIONS_MANAGER_PHONE,
  RESERVATIONS_MANAGER_EMAIL,
  OPERATIONS_PERSON,
  OPERATIONS_ROLE,
  OPERATIONS_PHONE,
  OPERATIONS_EMAIL,
  OFFICE_LOCATION,
  createWhatsAppUrl,
} from '../utils/whatsapp';
import { getCleanImageUrl, handleImageFallback } from '../utils/imageUtils';

interface HeroHomeProps {
  userMode: UserMode;
  setUserMode?: (mode: UserMode) => void;
  setActiveTab: (tab: string) => void;
  onOpenCatalogueCategory: (category: CatalogueCategory) => void;
  bookingCount: number;
  language?: AppLanguage;
  onOpenBranchDirectory?: () => void;
  isAdminAuthenticated?: boolean;
  onOpenAdminAuthModal?: (targetTab?: string) => void;
}

export const HeroHome: React.FC<HeroHomeProps> = ({
  userMode,
  setActiveTab,
  onOpenCatalogueCategory,
  bookingCount,
  language = 'en',
  onOpenBranchDirectory,
  isAdminAuthenticated = false,
  onOpenAdminAuthModal,
}) => {
  const isAr = language === 'ar';
  const [othersExpanded, setOthersExpanded] = useState(false);
  const othersContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        othersContainerRef.current &&
        !othersContainerRef.current.contains(event.target as Node)
      ) {
        setOthersExpanded(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOthersExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleOpenTool = (tab: string) => {
    setOthersExpanded(false);
    if (tab === 'branches') {
      onOpenBranchDirectory?.();
      return;
    }
    if ((tab === 'masterlog' || tab === 'admin') && !isAdminAuthenticated && onOpenAdminAuthModal) {
      onOpenAdminAuthModal(tab);
      return;
    }
    setActiveTab(tab);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Clean Hero Showcase with 4 Primary Navigation Buttons */}
      <section className="relative overflow-visible bg-gradient-to-b from-[#070e22] via-[#091533] to-[#0b1736] border-b border-[#1b2f5b] pt-8 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Column: Brand Value, Reservations Desk & 4 Main Buttons */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-bold text-[#f3e5ab] tracking-wide flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="inline-flex items-center gap-1.5 text-[#d4af37]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? 'شركة خدمات سياحية وعمرة مرخصة في المملكة'
                        : 'Licensed Saudi Tourism & Pilgrimage Services Provider'}
                    </span>
                  </span>
                  <span className="text-slate-500">·</span>
                  <span>{COMPANY_NAME_AR}</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-amber-300">
                    {isAr ? 'مكة المكرمة' : 'Makkah Al-Mukarramah'}
                  </span>
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                  <div className="relative shrink-0 self-start">
                    <img
                      src={COMPANY_LOGO}
                      alt={COMPANY_NAME}
                      className="h-16 sm:h-20 w-auto rounded-xl border-2 border-[#d4af37]/70 shadow-2xl bg-[#091533] p-1.5 object-contain"
                    />
                  </div>
                  <div className="space-y-1">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight font-display">
                      {COMPANY_NAME}
                    </h1>
                    <span className="block text-base sm:text-lg font-bold text-[#f3e5ab] tracking-wide">
                      {COMPANY_NAME_AR}
                    </span>
                    <span className="block text-sm sm:text-base font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#f3e5ab] to-[#e6ca65]">
                      {isAr
                        ? 'بوابة خدمات المعتمرين ووكلاء السفر B2B'
                        : 'Saudi Pilgrim Services & B2B Travel Agent Booking Portal'}
                    </span>
                  </div>
                </div>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                  {isAr
                    ? 'شريككم المعتمد في المملكة العربية السعودية لحجوزات فنادق مكة والمدينة، النقل VIP وقطار الحرمين، وإصدار التأشيرات الإلكترونية.'
                    : 'Your certified partner in the Kingdom of Saudi Arabia for Makkah & Madinah hotels, VIP chauffeur & Haramain rail transfers, and fast-track Saudi e-visas.'}
                </p>
              </div>

              {/* 4 Main Action Buttons (Hotels, Transport, Visa, Others) */}
              <div ref={othersContainerRef} className="relative space-y-3 pt-1">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {/* 1. Hotels -> Open Catalogue filtered to Hotels */}
                  <button
                    type="button"
                    onClick={() => onOpenCatalogueCategory('hotels_all')}
                    className="px-4 py-3.5 rounded-xl bg-gradient-to-r from-[#b8860b] to-[#d4af37] hover:brightness-110 text-[#070e22] font-extrabold text-sm shadow-lg shadow-[#d4af37]/20 flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap cursor-pointer"
                  >
                    <Hotel className="w-4 h-4 shrink-0" />
                    <span>{isAr ? 'الفنادق' : 'Hotels'}</span>
                  </button>

                  {/* 2. Transport -> Open Catalogue filtered to Transport */}
                  <button
                    type="button"
                    onClick={() => onOpenCatalogueCategory('transport')}
                    className="px-4 py-3.5 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap cursor-pointer"
                  >
                    <Car className="w-4 h-4 text-[#f3e5ab] shrink-0" />
                    <span>{isAr ? 'النقل' : 'Transport'}</span>
                  </button>

                  {/* 3. Visa -> Open Catalogue filtered to Visas */}
                  <button
                    type="button"
                    onClick={() => onOpenCatalogueCategory('visas')}
                    className="px-4 py-3.5 rounded-xl bg-[#122655] hover:bg-[#1a3573] text-white font-bold text-sm border border-[#2d529e] shadow-lg flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#d4af37] shrink-0" />
                    <span>{isAr ? 'التأشيرات' : 'Visa'}</span>
                  </button>

                  {/* 4. Others -> Expandable menu for Tours, Packages & Pilgrim Tools */}
                  <button
                    type="button"
                    aria-expanded={othersExpanded}
                    onClick={() => setOthersExpanded((prev) => !prev)}
                    className={`px-4 py-3.5 rounded-xl font-bold text-sm border shadow-lg flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap cursor-pointer ${
                      othersExpanded
                        ? 'bg-[#1a3573] text-[#f3e5ab] border-[#d4af37]'
                        : 'bg-[#0c1a3b] hover:bg-[#142956] text-[#f3e5ab] border-[#274889]'
                    }`}
                  >
                    <Layers className="w-4 h-4 text-[#d4af37] shrink-0" />
                    <span>{isAr ? 'خدمات أخرى' : 'Others'}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-150 ${
                        othersExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Expandable Panel for 4th "Others" Button */}
                {othersExpanded && (
                  <div className="rounded-2xl bg-[#091533] border-2 border-[#d4af37]/75 p-4 sm:p-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Column 1: Tours & Packages in Catalogue */}
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#d4af37] pb-1 border-b border-[#1b3469]">
                          {isAr ? 'الكتالوج والجولات والباقات' : 'Tours, Packages & Catalogue'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setOthersExpanded(false);
                            onOpenCatalogueCategory('tours');
                          }}
                          className="w-full text-start px-3 py-2 rounded-lg hover:bg-[#12244c] flex items-center justify-between gap-2 text-xs text-slate-100 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Compass className="w-3.5 h-3.5 text-[#d4af37]" />
                            <span>{isAr ? 'جولات المزارات والتراث' : 'Heritage & Ziyaraat Tours'}</span>
                          </span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOthersExpanded(false);
                            onOpenCatalogueCategory('packages');
                          }}
                          className="w-full text-start px-3 py-2 rounded-lg hover:bg-[#12244c] flex items-center justify-between gap-2 text-xs text-slate-100 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Package className="w-3.5 h-3.5 text-[#d4af37]" />
                            <span>{isAr ? 'باقات العمرة الشاملة' : 'Complete Umrah Packages'}</span>
                          </span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOthersExpanded(false);
                            onOpenCatalogueCategory('all');
                          }}
                          className="w-full text-start px-3 py-2 rounded-lg hover:bg-[#12244c] flex items-center justify-between gap-2 text-xs text-slate-100 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <BookOpen className="w-3.5 h-3.5 text-[#d4af37]" />
                            <span>{isAr ? 'تصفح الكتالوج الكامل' : 'Full Services Catalogue'}</span>
                          </span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                        </button>
                      </div>

                      {/* Column 2: Pilgrim Utilities */}
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#d4af37] pb-1 border-b border-[#1b3469]">
                          {isAr ? 'أدوات المعتمر والرحلات' : 'Pilgrim Utilities'}
                        </p>
                        <div className="grid grid-cols-1 gap-0.5">
                          {[
                            { id: 'prayer', label: isAr ? 'مواقيت الصلاة والطقس' : 'Prayer Times', icon: Clock },
                            { id: 'map', label: isAr ? 'خرائط جوجل الميدانية' : 'Google Maps Hub', icon: MapPin },
                            { id: 'tracking', label: isAr ? 'تتبع الرحلات والأمتعة' : 'Flight & Luggage', icon: Plane },
                            { id: 'itinerary', label: isAr ? 'مخطط العمرة الذكي' : 'AI Itinerary', icon: Sparkles },
                            { id: 'audio', label: isAr ? 'الدليل الصوتي للمزارات' : 'Ziyaraat Audio Guide', icon: Compass },
                            { id: 'calculator', label: isAr ? 'حاسبة الأسعار والضريبة' : 'Pricing & VAT Calc', icon: Calculator },
                          ].map((tool) => (
                            <button
                              key={tool.id}
                              type="button"
                              onClick={() => handleOpenTool(tool.id)}
                              className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-200 cursor-pointer"
                            >
                              <tool.icon className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                              <span>{tool.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Column 3: Operations & Admin */}
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#d4af37] pb-1 border-b border-[#1b3469]">
                          {isAr ? 'العمليات المباشرة والإدارة' : 'Operations & Management'}
                        </p>
                        <div className="grid grid-cols-1 gap-0.5">
                          <button
                            type="button"
                            onClick={() => handleOpenTool('rooming')}
                            className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-200 cursor-pointer"
                          >
                            <Users className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                            <span>{isAr ? 'مصفوفة توزيع الغرف' : 'Group Rooming'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenTool('drivers')}
                            className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-200 cursor-pointer"
                          >
                            <Car className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                            <span>{isAr ? 'توزيع السائقين' : 'Driver Dispatch'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenTool('sos')}
                            className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-rose-300 cursor-pointer"
                          >
                            <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>{isAr ? 'طوارئ المعتمرين' : 'Emergency SOS'}</span>
                          </button>
                          {onOpenBranchDirectory && (
                            <button
                              type="button"
                              onClick={() => handleOpenTool('branches')}
                              className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-200 cursor-pointer"
                            >
                              <Building2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                              <span>{isAr ? 'مكاتب مكة والمدينة' : 'Holy Sites Hubs'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenTool('masterlog')}
                            className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center justify-between gap-2 text-xs text-[#f3e5ab] cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <TableProperties className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                              <span>{isAr ? 'سجل الحجوزات المركزي' : 'Master Log DB'}</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#d4af37] text-[#070e22] text-[10px] font-mono font-bold">
                              {bookingCount}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenTool('admin')}
                            className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-[#f3e5ab] cursor-pointer"
                          >
                            <Sliders className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                            <span>{isAr ? 'لوحة الأسعار والإدارة' : 'Admin Rates Panel'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Verified Executive & Reservations Management Desk */}
              <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-r from-[#0c1a3b] to-[#10234f] border border-[#24417e] shadow-xl space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-[#1b3469]">
                  <p className="text-xs font-bold text-[#d4af37] uppercase tracking-wider">
                    {isAr
                      ? 'الإدارة التنفيذية ومكتب الحجوزات المعتمد'
                      : 'Executive Leadership & Dedicated Reservations Desk'}
                  </p>
                  <span className="text-[11px] text-emerald-400 font-semibold">
                    {isAr ? 'متاح 24/7' : 'Available 24/7'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#081533] border-2 border-[#d4af37]/60 space-y-2 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#f3e5ab] uppercase tracking-wider">
                        {RESERVATIONS_MANAGER_ROLE}
                      </span>
                      <a
                        href={createWhatsAppUrl(
                          'Assalam-o-Alaikum Brother M Sheraz Ahmad, I would like to inquire about hotel and travel reservations.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors shadow"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-current" />
                        <span>Hotline Chat</span>
                      </a>
                    </div>
                    <p className="text-base font-extrabold text-white">{RESERVATIONS_MANAGER_NAME}</p>
                    <div className="space-y-1 text-xs text-slate-200">
                      <a
                        href={`tel:${RESERVATIONS_MANAGER_PHONE.replace(/\s+/g, '')}`}
                        className="flex items-center gap-1.5 hover:text-[#d4af37] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span className="font-mono tabular-nums font-semibold">
                          {RESERVATIONS_MANAGER_PHONE}
                        </span>
                      </a>
                      <a
                        href={createWhatsAppUrl(
                          'Assalam-o-Alaikum Brother M Sheraz Ahmad, I am reaching out regarding reservations.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-mono tabular-nums">Hotline: {CONTACT_WHATSAPP}</span>
                      </a>
                      <a
                        href={`mailto:${RESERVATIONS_MANAGER_EMAIL}`}
                        className="flex items-center gap-1.5 hover:text-[#d4af37] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span className="truncate">{RESERVATIONS_MANAGER_EMAIL}</span>
                      </a>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#08122c] border border-[#1b3469] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#d4af37] uppercase tracking-wider">
                        {OPERATIONS_ROLE}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-medium">B2B Coordinator</span>
                    </div>
                    <p className="text-base font-bold text-white">{OPERATIONS_PERSON}</p>
                    <div className="space-y-1 text-xs text-slate-300">
                      <a
                        href={`tel:${OPERATIONS_PHONE}`}
                        className="flex items-center gap-1.5 hover:text-[#d4af37] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span className="font-mono tabular-nums">{OPERATIONS_PHONE}</span>
                      </a>
                      <a
                        href={`mailto:${OPERATIONS_EMAIL}`}
                        className="flex items-center gap-1.5 hover:text-[#d4af37] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span className="truncate">{OPERATIONS_EMAIL}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-300 pt-2 border-t border-[#1b3469]/80 flex items-center gap-1.5 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                  <span>
                    <strong className="text-[#f3e5ab] font-bold">Office Location:</strong>{' '}
                    {OFFICE_LOCATION}
                  </span>
                </p>
              </div>
            </div>

            {/* Right Column: Visual Showcase Frame */}
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#24417e] shadow-2xl min-h-[340px] lg:h-full group">
              <img
                src={getCleanImageUrl('/images/hero_saudi_travel_1792439428238.jpg', 'makkah')}
                alt="Luxury Saudi Travel & Pilgrimage Services by Najmat Safar"
                onError={(e) => handleImageFallback(e, 'makkah')}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060c1d] via-[#08132d]/40 to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-[#08122c]/90 backdrop-blur-md border border-[#223e78] text-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#d4af37] uppercase tracking-wider">
                    {userMode === 'agent' ? 'B2B Partner Ecosystem' : 'Exclusive Pilgrim Service'}
                  </span>
                  <span className="text-xs font-mono text-slate-300">24/7 In-Country Support</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Direct coordination with Saudi Ministry of Hajj & Umrah platforms, licensed
                  transportation syndicates, and premier hotel chains in Makkah & Madinah.
                </p>
                <div className="flex items-center gap-4 pt-1 text-[11px] text-slate-300 font-medium">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Fast-Track E-Visa
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Verified Vouchers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Proof Summary Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-[#0b1736] border border-[#1b3469] p-6 sm:p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#d4af37] font-display tabular-nums">
                24-48h
              </p>
              <p className="text-xs text-slate-300 font-medium">
                {isAr ? 'إصدار سريع للتأشيرات' : 'Fast E-Visa Turnaround'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#d4af37] font-display tabular-nums">
                100%
              </p>
              <p className="text-xs text-slate-300 font-medium">
                {isAr ? 'قسائم فندقية مؤكدة' : 'Guaranteed Hotel Vouchers'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#d4af37] font-display tabular-nums">
                50+
              </p>
              <p className="text-xs text-slate-300 font-medium">
                {isAr ? 'أسطول VIP وحافلات' : 'VIP Fleet & Buses'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xl sm:text-2xl font-extrabold text-[#d4af37] font-display tabular-nums">
                {CONTACT_WHATSAPP}
              </p>
              <p className="text-xs text-slate-300 font-medium">
                {isAr ? 'خط الواتساب المباشر' : 'WhatsApp Hotline (M Sheraz Ahmad)'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials & Reviews Section */}
      <CustomerTestimonials language={language} />
    </div>
  );
};
