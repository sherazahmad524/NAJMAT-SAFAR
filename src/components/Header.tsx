import React, { useState, useRef, useEffect } from 'react';
import {
  Phone,
  Mail,
  User,
  Building2,
  FileText,
  Hotel,
  Car,
  Compass,
  TableProperties,
  Menu,
  X,
  MessageCircle,
  ShieldCheck,
  LogIn,
  Sliders,
  BookOpen,
  ChevronDown,
  Package,
  Layers,
  Sparkles,
  ExternalLink,
  Lock,
  Crown,
  Languages,
  Clock,
  Shield,
  Download,
  Smartphone,
  Zap,
  Plane,
  Users,
  ShieldAlert,
  Calculator,
  Award,
  MapPin,
} from 'lucide-react';
import { CurrencyConverterWidget, CurrencyCode } from './CurrencyConverterWidget';
import { UserMode, UserAccount, AppLanguage } from '../types/booking';
import { KsaRealTimeClock } from './KsaRealTimeClock';
import { CatalogueCategory } from './CatalogueModule';
import {
  COMPANY_NAME,
  COMPANY_NAME_AR,
  COMPANY_LOGO,
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  RESERVATIONS_MANAGER_NAME,
  RESERVATIONS_MANAGER_ROLE,
  RESERVATIONS_MANAGER_PHONE,
  RESERVATIONS_MANAGER_EMAIL,
  createWhatsAppUrl,
  generateGenericWhatsAppMessage,
} from '../utils/whatsapp';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  catalogueCategory?: CatalogueCategory;
  onOpenCatalogueCategory?: (category: CatalogueCategory) => void;
  userMode: UserMode;
  setUserMode: (mode: UserMode) => void;
  bookingCount: number;
  currentUser: UserAccount | null;
  onOpenAuthModal: () => void;
  isAdminAuthenticated: boolean;
  onOpenAdminAuthModal: (targetTab?: string) => void;
  onLockAdmin: () => void;
  language?: AppLanguage;
  onToggleLanguage?: (lang: AppLanguage) => void;
  onOpenBranchDirectory?: () => void;
  onTriggerInstall?: () => void;
  isInstallable?: boolean;
  isStandalone?: boolean;
  currency?: CurrencyCode;
  onCurrencyChange?: (c: CurrencyCode) => void;
  onOpenWhatsAppBroadcast?: () => void;
  hotelsCount?: { makkah: number; madinah: number };
  transportCount?: number;
  visaCount?: number;
  tourCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  catalogueCategory = 'all',
  onOpenCatalogueCategory,
  userMode,
  setUserMode,
  bookingCount,
  currentUser,
  onOpenAuthModal,
  isAdminAuthenticated,
  onOpenAdminAuthModal,
  onLockAdmin,
  language = 'en',
  onToggleLanguage,
  onOpenBranchDirectory,
  onTriggerInstall,
  isInstallable = false,
  isStandalone = false,
  currency = 'SAR',
  onCurrencyChange,
  onOpenWhatsAppBroadcast,
  hotelsCount = { makkah: 62, madinah: 57 },
  transportCount = 7,
  visaCount = 5,
  tourCount = 6,
}) => {
  const isAr = language === 'ar';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [othersMenuOpen, setOthersMenuOpen] = useState(false);
  const [mobileCatalogAccordionOpen, setMobileCatalogAccordionOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const othersDropdownRef = useRef<HTMLDivElement>(null);

  // Scroll listener to collapse top utility strip on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 30;
      setIsScrolled(scrolled);
      if (scrolled) setOthersMenuOpen(false);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (othersDropdownRef.current && !othersDropdownRef.current.contains(event.target as Node)) {
        setOthersMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOthersMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Direct WhatsApp hotline link
  const directHotlineWhatsAppUrl = createWhatsAppUrl(
    generateGenericWhatsAppMessage(userMode),
    CONTACT_WHATSAPP_DIGITS
  );

  const catalogCategories: {
    id: string;
    label: string;
    desc: string;
    icon: typeof Hotel;
    tab: string;
    catalogueId: CatalogueCategory;
  }[] = [
    {
      id: 'hotels_makkah',
      label: isAr ? `فنادق مكة المكرمة (${hotelsCount.makkah} فندق)` : `Makkah Hotels (${hotelsCount.makkah} Properties)`,
      desc: isAr ? 'برج ساعة مكة فيرمونت، سويس أوتيل وأجنحة الحرم' : 'Fairmont Clock Tower, Swissôtel & Courtyard Suites (Double to Hexa)',
      icon: Hotel,
      tab: 'catalogue',
      catalogueId: 'hotels_makkah',
    },
    {
      id: 'hotels_madinah',
      label: isAr ? `فنادق المدينة المنورة (${hotelsCount.madinah} فندق)` : `Madinah Hotels (${hotelsCount.madinah} Properties)`,
      desc: isAr ? 'أوبروي، دار التقوى وفنادق المركزية المطلة على الحرم' : 'The Oberoi, Dar Al Taqwa & Markaziyah Piazza Front Properties',
      icon: Hotel,
      tab: 'catalogue',
      catalogueId: 'hotels_madinah',
    },
    {
      id: 'visas',
      label: isAr ? `التأشيرات السعودية (${visaCount} فئات)` : `Saudi Visas & E-Visas (${visaCount} Categories)`,
      desc: isAr ? 'تأشيرة العمرة 90 يوماً، السياحية، الزيارة العائلية والأعمال' : 'Umrah 90-Days, Tourist E-Visa, Family Visit & Business MOFA',
      icon: FileText,
      tab: 'catalogue',
      catalogueId: 'visas',
    },
    {
      id: 'transport',
      label: isAr ? `أسطول VIP وقطار الحرمين (${transportCount} خيارات)` : `VIP Fleet & Bullet Train (${transportCount} Options)`,
      desc: isAr ? 'جمس يوكن XL، قطار الحرمين السريع وحافلات 49 راكب' : 'GMC Yukon XL, Haramain High-Speed Train & 49-Seat Coaches',
      icon: Car,
      tab: 'catalogue',
      catalogueId: 'transport',
    },
    {
      id: 'tours',
      label: isAr ? `جولات المزارات والتراث (${tourCount} رحلات)` : `Heritage & Ziyaraat Tours (${tourCount} Tours)`,
      desc: isAr ? 'غار حراء، جبل أحد، العلا التاريخية وجدة البلد' : 'Cave Hira, Uhud, AlUla UNESCO Hegra & Historic Al-Balad',
      icon: Compass,
      tab: 'catalogue',
      catalogueId: 'tours',
    },
    {
      id: 'packages',
      label: isAr ? 'باقات العمرة الشاملة (3 باقات)' : 'Complete Umrah Packages (3 Tiers)',
      desc: isAr ? 'الباقة الملكية 5 نجوم، العائلية والاقتصادية' : 'Royal 5-Star Kaaba Front, Family & Smart Economy Ground Packages',
      icon: Package,
      tab: 'catalogue',
      catalogueId: 'packages',
    },
    {
      id: 'full_catalogue',
      label: isAr ? 'تصفح الكتالوج التفاعلي الكامل' : 'Browse Complete Interactive Catalogue',
      desc: isAr ? 'جميع الأسعار، مصفوفة الغرف، وملف PDF الرسمي' : 'All tariffs, room variant matrix, PDF printable voucher & search',
      icon: BookOpen,
      tab: 'catalogue',
      catalogueId: 'all',
    },
  ];

  const navItems = [
    { id: 'home', label: isAr ? 'الرئيسية' : 'Home & Portal', icon: Compass },
    { id: 'catalogue', label: isAr ? 'الكتالوج والأسعار' : 'Catalogue', icon: BookOpen },
    { id: 'hotels', label: isAr ? 'فنادق مكة والمدينة' : 'Makkah & Madinah Hotels', icon: Hotel },
    { id: 'visa', label: isAr ? 'التأشيرات الإلكترونية' : 'Visa Processing', icon: FileText },
    { id: 'transport', label: isAr ? 'النقل والقطار VIP' : 'VIP Logistics & Fleet', icon: Car },
    { id: 'tours', label: isAr ? 'المزارات والتراث' : 'Heritage Tours', icon: Compass },
    { id: 'tracking', label: isAr ? 'تتبع الرحلات' : 'Flight & Luggage', icon: Plane },
    { id: 'itinerary', label: isAr ? 'مخطط العمرة الذكي' : 'AI Itinerary', icon: Sparkles },
    { id: 'drivers', label: isAr ? 'لوحة السائقين' : 'Driver Dispatch', icon: Car },
    { id: 'audio', label: isAr ? 'الدليل الصوتي' : 'Ziyaraat Audio Guide', icon: Compass },
    { id: 'prayer', label: isAr ? 'مواقيت الصلاة' : 'Prayer Times', icon: Clock },
    { id: 'rooming', label: isAr ? 'توزيع الغرف للمجموعات' : 'Group Rooming', icon: Users },
    { id: 'sos', label: isAr ? 'طوارئ الإسعاف' : 'Emergency SOS', icon: ShieldAlert },
    { id: 'calculator', label: isAr ? 'حاسبة الأسعار' : 'Pricing & VAT', icon: Calculator },
    { id: 'map', label: isAr ? 'خريطة جوجل' : 'Google Maps Hub', icon: MapPin },
    {
      id: 'branches',
      label: isAr ? 'المكاتب الميدانية' : 'Holy Sites Hubs',
      icon: Building2,
    },
    {
      id: 'masterlog',
      label: isAdminAuthenticated
        ? (isAr ? 'سجل الحجوزات' : 'Master Log DB')
        : (isAr ? 'سجل الحجوزات 🔒' : 'Master Log 🔒'),
      icon: TableProperties,
      badge: bookingCount,
      adminOnly: true,
    },
    {
      id: 'admin',
      label: isAdminAuthenticated
        ? (isAr ? 'لوحة التحكم' : 'Admin Panel')
        : (isAr ? 'لوحة الأسعار 🔒' : 'Admin Rates 🔒'),
      icon: Sliders,
      adminOnly: true,
    },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'branches') {
      if (onOpenBranchDirectory) onOpenBranchDirectory();
      setMobileMenuOpen(false);
      setOthersMenuOpen(false);
      return;
    }
    if ((id === 'admin' || id === 'masterlog') && !isAdminAuthenticated) {
      onOpenAdminAuthModal(id);
      setMobileMenuOpen(false);
      setOthersMenuOpen(false);
      return;
    }
    setActiveTab(id);
    setMobileMenuOpen(false);
    setOthersMenuOpen(false);
  };

  const handleCategorySelect = (tab: string, catId?: CatalogueCategory) => {
    if ((tab === 'admin' || tab === 'masterlog') && !isAdminAuthenticated) {
      onOpenAdminAuthModal(tab);
      setMobileMenuOpen(false);
      setOthersMenuOpen(false);
      return;
    }
    if (tab === 'catalogue' && catId && onOpenCatalogueCategory) {
      onOpenCatalogueCategory(catId);
    } else {
      setActiveTab(tab);
    }
    setOthersMenuOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-50 bg-[#070e22]/95 backdrop-blur-md border-b border-[#1b2f5b] w-full">
      {/* 1. Persistent Top Utility Strip showcasing Reservations Manager M Sheraz Ahmad & WhatsApp Hotline */}
      <div className={`bg-[#040814] border-b border-[#142346] px-3 sm:px-6 transition-all duration-300 overflow-hidden ${isScrolled ? 'max-h-0 py-0 border-0 opacity-0' : 'max-h-28 py-1.5 opacity-100'} text-xs text-slate-300`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Left: Reservations Desk & WhatsApp Hotline */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Reservations Manager */}
            <div className="flex items-center gap-1.5 text-slate-200">
              <span className="text-[#d4af37] font-semibold text-[11px] sm:text-xs">
                {isAr ? 'مدير الحجوزات:' : 'Reservations Manager:'}
              </span>
              <span className="font-bold text-white tracking-wide text-[11px] sm:text-xs">
                {RESERVATIONS_MANAGER_NAME}
              </span>
              <a
                href={`tel:${RESERVATIONS_MANAGER_PHONE.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-[#d4af37] transition-colors ml-1"
                title={`Call Mob: ${RESERVATIONS_MANAGER_PHONE}`}
              >
                <Phone className="w-3 h-3 text-[#d4af37]" />
                <span className="font-mono tabular-nums text-[11px]">{RESERVATIONS_MANAGER_PHONE}</span>
              </a>
              <a
                href={`mailto:${RESERVATIONS_MANAGER_EMAIL}`}
                className="hidden lg:inline-flex items-center gap-1 text-slate-300 hover:text-[#d4af37] transition-colors ml-1"
                title={`Email Reservations: ${RESERVATIONS_MANAGER_EMAIL}`}
              >
                <Mail className="w-3 h-3 text-[#d4af37]" />
                <span className="text-[11px]">{RESERVATIONS_MANAGER_EMAIL}</span>
              </a>
            </div>

            <span className="text-slate-600 hidden md:inline">|</span>

            {/* Official WhatsApp Hotline */}
            <a
              href={directHotlineWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-white font-bold text-[11px] sm:text-xs bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/50 shadow-sm"
              title="Official WhatsApp Hotline for bookings and queries"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current text-emerald-400" />
              <span>Hotline: {CONTACT_WHATSAPP}</span>
            </a>
          </div>

          {/* Right: KSA Clock + Currency + Broadcast + Language Toggle + Portal Switcher + Sign In / Register Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {/* Live KSA Real-Time Clock Component (Makkah Al-Mukarramah Time & Date) */}
            <KsaRealTimeClock language={language} variant="compact" showDate={true} />

            {/* Live Currency Selector */}
            {onCurrencyChange && (
              <CurrencyConverterWidget
                currentCurrency={currency}
                onCurrencyChange={onCurrencyChange}
                language={language}
              />
            )}

            {/* WhatsApp Group Broadcast Launcher */}
            {onOpenWhatsAppBroadcast && (
              <button
                type="button"
                onClick={onOpenWhatsAppBroadcast}
                className="hidden md:flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#0d1f45] hover:bg-[#152e64] text-emerald-300 border border-emerald-500/40 transition-all cursor-pointer shrink-0"
                title={isAr ? 'بث تحديثات واتساب للمجموعات' : 'WhatsApp Group Broadcast Tool'}
              >
                <Zap className="w-3 h-3 text-emerald-400" />
                <span>{isAr ? 'بث المجموعات' : 'Broadcast'}</span>
              </button>
            )}

            {/* Language Switcher Switch */}
            <button
              type="button"
              onClick={() => onToggleLanguage && onToggleLanguage(isAr ? 'en' : 'ar')}
              className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#0e1d42] hover:bg-[#152a5a] text-[#f3e5ab] border border-[#234282] transition-all cursor-pointer shadow-sm shrink-0"
              title={isAr ? 'Switch to English' : 'التحويل إلى اللغة العربية'}
            >
              <Languages className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>

            {/* Makkah & Madinah Operations & Staff Directory Button */}
            {onOpenBranchDirectory && (
              <button
                type="button"
                onClick={onOpenBranchDirectory}
                className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#14264e] hover:bg-[#1d3770] text-[#f3e5ab] border border-[#2b4c8c] transition-all cursor-pointer shadow-sm shrink-0"
                title={isAr ? 'عرض مكاتب وفريق العمل الميداني بمكة والمدينة' : 'View Makkah & Madinah Hubs and Ground Staff'}
              >
                <Building2 className="w-3.5 h-3.5 text-[#d4af37]" />
                <span className="hidden sm:inline">{isAr ? 'مكاتب مكة والمدينة' : 'Holy Sites Hubs'}</span>
                <span className="sm:hidden">{isAr ? 'المكاتب' : 'Hubs'}</span>
              </button>
            )}

            {/* Single Unified Sign In / Sign Up Button (Customer, Travel Agent B2B & Admin) */}
            {isAdminAuthenticated ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#16274e] border border-[#d4af37] text-[11px] font-bold text-[#f3e5ab] shrink-0">
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  title="Manage Account, Switch Role, or Lock Admin"
                >
                  <Crown className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span className="hidden sm:inline">
                    {isAr ? 'الإدارة: م. شيراز أحمد' : 'Admin: M Sheraz Ahmad'}
                  </span>
                  <span className="sm:hidden">{isAr ? 'الإدارة' : 'Admin'}</span>
                </button>
                <button
                  type="button"
                  onClick={onLockAdmin}
                  className="ml-1 p-0.5 rounded text-red-400 hover:text-red-200 hover:bg-red-950/60 transition-colors cursor-pointer"
                  title="Lock Admin Session"
                >
                  <Lock className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                title={
                  isAr
                    ? 'تسجيل الدخول أو التسجيل (عميل · وكيل سفر B2B · الإدارة)'
                    : 'Unified Sign In / Sign Up (Customer · Travel Agent B2B · Admin)'
                }
                className={`flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold rounded-md transition-all border whitespace-nowrap shrink-0 cursor-pointer ${
                  currentUser
                    ? 'bg-[#142956] text-[#f3e5ab] border-[#d4af37]/60'
                    : 'bg-[#12244c] hover:bg-[#1a3368] text-white border-[#274a8f]'
                }`}
              >
                {currentUser ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span className="max-w-[140px] truncate">
                      {currentUser.fullName}
                      {currentUser.role === 'agent' ? ' · B2B' : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>{isAr ? 'تسجيل الدخول / إنشاء حساب' : 'Sign In / Sign Up'}</span>
                  </>
                )}
              </button>
            )}

            {/* 1-Tap Android Direct Install Button */}
            {!isStandalone && onTriggerInstall && (
              <button
                type="button"
                onClick={onTriggerInstall}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-[11px] font-bold shrink-0 shadow-sm transition active:scale-95 cursor-pointer"
                title="Direct 1-Tap Install Najmat Safar to Android Home Screen"
              >
                <Download className="w-3 h-3 stroke-[2.5]" />
                <span className="hidden sm:inline">{isAr ? 'تثبيت التطبيق' : 'Install App'}</span>
                <span className="sm:hidden">{isAr ? 'تثبيت' : 'Install'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar with Clean Single-Row Branding & Core Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
        {/* Brand Logo & Title with Arabic on 2nd Line */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
          >
            <img
              src={COMPANY_LOGO}
              alt={COMPANY_NAME}
              className="h-10 sm:h-11 w-auto rounded-lg shadow-md border border-[#d4af37]/50 bg-[#0c1a3b] p-0.5 object-contain shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-extrabold text-white tracking-tight group-hover:text-[#f3e5ab] transition-colors whitespace-nowrap font-display leading-tight">
                {COMPANY_NAME}
              </span>
              <span className="text-[11px] sm:text-xs text-[#d4af37] font-bold font-arabic tracking-wide leading-tight mt-0.5">
                {COMPANY_NAME_AR}
              </span>
            </div>
          </button>
        </div>

        {/* Primary Action Button (Single Clean WhatsApp Hotline + Mobile Menu) */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={directHotlineWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Direct WhatsApp Hotline with Reservations Manager M Sheraz Ahmad"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-all text-xs border border-emerald-400/40 shadow-md whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">{isAr ? 'خط الواتساب المباشر' : 'WhatsApp Hotline'}</span>
            <span className="sm:hidden">{isAr ? 'واتساب' : 'WhatsApp'}</span>
          </a>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-[#122349] rounded-lg border border-[#1b2f5b] shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* 3. Simplified 4-Button Quick Module Bar (Hotels, Transport, Visa, Others) */}
      <div
        className={`bg-[#050c1e] border-t border-[#122246] px-3 sm:px-6 transition-all duration-200 ${
          isScrolled
            ? 'h-0 py-0 border-0 opacity-0 overflow-hidden pointer-events-none'
            : 'py-2 opacity-100 overflow-visible'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase font-bold text-slate-400 mr-1 hidden sm:inline shrink-0">
              {isAr ? 'الأقسام الرئيسية:' : 'Catalogue Quick Open:'}
            </span>

            {/* 1. Hotels -> Pre-filtered Catalogue */}
            <button
              type="button"
              onClick={() => handleCategorySelect('catalogue', 'hotels_all')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
                activeTab === 'catalogue' &&
                (catalogueCategory === 'hotels_all' ||
                  catalogueCategory === 'hotels_makkah' ||
                  catalogueCategory === 'hotels_madinah')
                  ? 'bg-[#d4af37] text-[#070e22] border-[#f3e5ab] shadow-sm'
                  : 'text-slate-100 hover:text-white bg-[#0a1634] hover:bg-[#132656] border-[#1f3b76]'
              }`}
            >
              <Hotel className="w-3.5 h-3.5 text-current" />
              <span>{isAr ? 'الفنادق' : 'Hotels'}</span>
            </button>

            {/* 2. Transport -> Pre-filtered Catalogue */}
            <button
              type="button"
              onClick={() => handleCategorySelect('catalogue', 'transport')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
                activeTab === 'catalogue' && catalogueCategory === 'transport'
                  ? 'bg-[#d4af37] text-[#070e22] border-[#f3e5ab] shadow-sm'
                  : 'text-slate-100 hover:text-white bg-[#0a1634] hover:bg-[#132656] border-[#1f3b76]'
              }`}
            >
              <Car className="w-3.5 h-3.5 text-current" />
              <span>{isAr ? 'النقل والمواصلات' : 'Transport'}</span>
            </button>

            {/* 3. Visa -> Pre-filtered Catalogue */}
            <button
              type="button"
              onClick={() => handleCategorySelect('catalogue', 'visas')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
                activeTab === 'catalogue' && catalogueCategory === 'visas'
                  ? 'bg-[#d4af37] text-[#070e22] border-[#f3e5ab] shadow-sm'
                  : 'text-slate-100 hover:text-white bg-[#0a1634] hover:bg-[#132656] border-[#1f3b76]'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-current" />
              <span>{isAr ? 'التأشيرات' : 'Visa'}</span>
            </button>

            {/* 4. Others -> Expandable Menu (Tours, Packages, Pilgrim Tools & Operations) */}
            <div className="relative" ref={othersDropdownRef}>
              <button
                type="button"
                aria-expanded={othersMenuOpen}
                onClick={() => setOthersMenuOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
                  othersMenuOpen
                    ? 'bg-[#142956] text-[#f3e5ab] border-[#d4af37]'
                    : 'text-[#f3e5ab] hover:text-white bg-[#0e1d42] hover:bg-[#162d63] border-[#274a8f]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{isAr ? 'خدمات وأدوات أخرى' : 'Others'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    othersMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {othersMenuOpen && (
                <div
                  className={`absolute ${
                    isAr ? 'right-0' : 'left-0'
                  } mt-2 w-[min(92vw,540px)] rounded-2xl bg-[#091533] border-2 border-[#d4af37]/80 shadow-2xl p-3.5 z-[70] animate-in fade-in slide-in-from-top-2 duration-150`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto no-scrollbar">
                    {/* Group A: Tours & Packages */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold text-[#d4af37] uppercase tracking-wider px-2">
                        {isAr ? 'الجولات والباقات في الكتالوج' : 'Tours, Packages & Catalogue'}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleNavClick('home')}
                        className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-100 cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span>{isAr ? 'الصفحة الرئيسية' : 'Home & Portal'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCategorySelect('catalogue', 'tours')}
                        className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-100 cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span>{isAr ? 'المزارات والتراث (الكتالوج)' : 'Heritage & Ziyaraat Tours'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCategorySelect('catalogue', 'packages')}
                        className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-100 cursor-pointer"
                      >
                        <Package className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span>{isAr ? 'باقات العمرة الشاملة' : 'Complete Umrah Packages'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCategorySelect('catalogue', 'all')}
                        className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-100 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                        <span>{isAr ? 'تصفح الكتالوج الكامل' : 'Full Services Catalogue'}</span>
                      </button>

                      <p className="text-[10px] font-bold text-[#d4af37] uppercase tracking-wider px-2 pt-2">
                        {isAr ? 'نماذج الحجز المباشر' : 'Direct Booking Portals'}
                      </p>
                      {[
                        { id: 'hotels', label: isAr ? 'نموذج حجز الفنادق' : 'Hotel Booking Portal', icon: Hotel },
                        { id: 'transport', label: isAr ? 'نموذج حجز النقل' : 'Transport & Fleet Portal', icon: Car },
                        { id: 'visa', label: isAr ? 'نموذج طلب التأشيرة' : 'Visa Application Form', icon: FileText },
                        { id: 'tours', label: isAr ? 'نموذج حجز الجولات' : 'Heritage Tours Booking', icon: Compass },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item.id)}
                          className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-200 cursor-pointer"
                        >
                          <item.icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Group B: Pilgrim Tools & Operations */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold text-[#d4af37] uppercase tracking-wider px-2">
                        {isAr ? 'أدوات المعتمر والعمليات' : 'Pilgrim Utilities & Operations'}
                      </p>
                      <div className="grid grid-cols-1 gap-0.5">
                        {navItems
                          .filter((i) =>
                            ['prayer', 'map', 'tracking', 'itinerary', 'audio', 'rooming', 'calculator', 'drivers', 'sos', 'branches', 'masterlog', 'admin'].includes(i.id)
                          )
                          .map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleNavClick(item.id)}
                              className="w-full text-start px-2.5 py-1.5 rounded-lg hover:bg-[#12244c] flex items-center justify-between gap-2 text-xs text-slate-200 cursor-pointer"
                            >
                              <span className="flex items-center gap-2 truncate">
                                <item.icon className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                                <span className="truncate">{item.label}</span>
                              </span>
                              {item.badge !== undefined && (
                                <span className="px-1.5 py-0.5 rounded bg-[#d4af37] text-[#070e22] text-[10px] font-mono font-bold">
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <span className="text-[11px] text-slate-400 hidden md:inline">
            {isAr ? 'افتح أي فئة مباشرة في الكتالوج' : 'Opens Catalogue pre-filtered · Tools inside Others'}
          </span>
        </div>
      </div>

      {/* 4. Mobile Drawer Menu with Expandable Catalogue Categories */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#070e22] border-b border-[#1b2f5b] px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto no-scrollbar">
          {/* Mobile KSA Clock & Language Switcher */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-[#091533] border border-[#1b3469] text-xs">
            <KsaRealTimeClock language={language} variant="badge" />
            <button
              type="button"
              onClick={() => onToggleLanguage && onToggleLanguage(isAr ? 'en' : 'ar')}
              className="px-2.5 py-1 rounded bg-[#0d1c3d] text-[#d4af37] border border-[#274a8f] font-bold text-xs"
            >
              {isAr ? 'Switch to English' : 'التحويل إلى العربية'}
            </button>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-[#16274e]">
            <span className="text-xs text-slate-400">Portal Mode:</span>
            <span className="text-xs font-bold text-[#d4af37] uppercase">
              {userMode === 'agent' ? 'B2B Travel Agent (Wholesale)' : 'Direct Customer'}
            </span>
          </div>

          {/* Catalogue Accordion for Mobile */}
          <div className="rounded-xl bg-[#091533] border border-[#d4af37]/60 overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileCatalogAccordionOpen(!mobileCatalogAccordionOpen)}
              className="w-full flex items-center justify-between p-3 text-xs font-bold text-[#f3e5ab] bg-[#0c1a3b]"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#d4af37]" />
                <span>Service Catalogue & Categories</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#d4af37] transition-transform ${
                  mobileCatalogAccordionOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {mobileCatalogAccordionOpen && (
              <div className="p-2 space-y-1 border-t border-[#1b3469] bg-[#070e22]">
                {catalogCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.tab, cat.catalogueId)}
                    className="w-full text-left p-2 rounded-lg hover:bg-[#12244c] flex items-center gap-2 text-xs text-slate-200"
                  >
                    <cat.icon className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span className="truncate">{cat.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors text-left ${
                  activeTab === item.id
                    ? 'bg-[#142956] text-[#f3e5ab] border border-[#234283]'
                    : 'text-slate-200 hover:bg-[#0e1d3b]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <item.icon className="w-4 h-4 text-[#d4af37]" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[#d4af37] text-[#070e22] rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Mobile Direct Install Action */}
          {!isStandalone && onTriggerInstall && (
            <div className="pt-2 border-t border-[#16274e]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onTriggerInstall();
                }}
                className="w-full flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs shadow cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Install Android App</span>
              </button>
            </div>
          )}

          {/* Mobile Direct Contacts */}
          <div className="pt-2 border-t border-[#16274e] space-y-2 text-xs">
            <div className="p-3 rounded-lg bg-[#0c1836] border border-[#1e3a73] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#d4af37] text-[11px] uppercase">
                  Reservations Manager Desk
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold">Live Hotline</span>
              </div>
              <p className="font-bold text-white text-xs">{RESERVATIONS_MANAGER_NAME}</p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={`tel:${RESERVATIONS_MANAGER_PHONE.replace(/\s+/g, '')}`}
                  className="flex items-center gap-1 text-[11px] text-slate-200 hover:text-[#d4af37] font-mono bg-[#142956] px-2 py-1 rounded"
                >
                  <Phone className="w-3 h-3 text-[#d4af37]" />
                  <span>{RESERVATIONS_MANAGER_PHONE}</span>
                </a>
                <a
                  href={`mailto:${RESERVATIONS_MANAGER_EMAIL}`}
                  className="flex items-center gap-1 text-[11px] text-slate-200 hover:text-[#d4af37] bg-[#142956] px-2 py-1 rounded"
                >
                  <Mail className="w-3 h-3 text-[#d4af37]" />
                  <span className="truncate">{RESERVATIONS_MANAGER_EMAIL}</span>
                </a>
              </div>
              <a
                href={directHotlineWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2 mt-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp Hotline: {CONTACT_WHATSAPP}</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuthModal();
              }}
              className="w-full py-2.5 bg-[#142956] hover:bg-[#1e3c7c] text-white rounded-lg font-bold border border-[#274889] flex items-center justify-center gap-2 cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>
                {isAdminAuthenticated
                  ? isAr
                    ? 'جلسة الإدارة نشطة (م. شيراز أحمد)'
                    : 'Admin Active (M Sheraz Ahmad)'
                  : currentUser
                  ? `Signed in as ${currentUser.fullName}`
                  : isAr
                  ? 'تسجيل الدخول / إنشاء حساب'
                  : 'Sign In / Sign Up'}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
