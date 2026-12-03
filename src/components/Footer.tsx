import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  FileText,
  Hotel,
  Car,
  Compass,
  TableProperties,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import {
  COMPANY_NAME,
  COMPANY_NAME_AR,
  COMPANY_LOGO,
  CONTACT_PERSON,
  CONTACT_PHONE,
  CONTACT_WHATSAPP,
  CONTACT_EMAIL,
  RESERVATIONS_MANAGER_NAME,
  RESERVATIONS_MANAGER_ROLE,
  RESERVATIONS_MANAGER_PHONE,
  RESERVATIONS_MANAGER_WHATSAPP,
  RESERVATIONS_MANAGER_EMAIL,
  OPERATIONS_PERSON,
  OPERATIONS_ROLE,
  OPERATIONS_PHONE,
  OPERATIONS_EMAIL,
  OFFICE_LOCATION,
  createWhatsAppUrl,
  createReservationsWhatsAppUrl,
  generateGenericWhatsAppMessage,
} from '../utils/whatsapp';
import { UserMode, AppLanguage } from '../types/booking';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  userMode: UserMode;
  onOpenBranchDirectory?: () => void;
  language?: AppLanguage;
}

export const Footer: React.FC<FooterProps> = ({
  setActiveTab,
  userMode,
  onOpenBranchDirectory,
  language = 'en',
}) => {
  const isAr = language === 'ar';
  const directWhatsAppLink = createWhatsAppUrl(generateGenericWhatsAppMessage(userMode));

  return (
    <footer className="no-print bg-[#050a18] border-t border-[#142346] text-slate-300 text-xs">
      {/* Upper Footer Highlights */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand & Executive Person Coordinates (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={COMPANY_LOGO}
                alt={COMPANY_NAME}
                className="h-11 w-auto rounded-lg shadow border border-[#d4af37]/60 bg-[#0c1a3b] p-0.5 object-contain shrink-0"
              />
              <div className="flex flex-col">
                <span className="text-base font-extrabold text-white font-display tracking-tight block leading-tight">
                  {COMPANY_NAME}
                </span>
                <span className="text-xs text-[#d4af37] font-bold font-arabic block leading-tight mt-0.5">
                  {COMPANY_NAME_AR}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-amber-300 font-semibold bg-[#0c1836] p-2 rounded-lg border border-[#1b3469]">
              <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
              <span>Head Office: Makkah Al-Mukarramah, KSA</span>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              Certified pilgrimage logistics and B2B travel portal in the Kingdom of Saudi Arabia.
              Providing end-to-end services across Umrah & Hajj visas, holy sanctuaries hotel
              reservations, luxury chauffeur transit, and guided historic Ziyaraat.
            </p>

            <div className="space-y-3">
              {/* Reservations Desk - Primary */}
              <div className="p-3.5 rounded-xl bg-[#081533] border-2 border-[#d4af37]/60 space-y-2 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#f3e5ab] uppercase tracking-wider">
                    {RESERVATIONS_MANAGER_ROLE}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-medium">Hotel & Booking Desk</span>
                </div>
                <p className="text-sm font-extrabold text-white">{RESERVATIONS_MANAGER_NAME}</p>
                <div className="space-y-1 text-slate-200 text-xs">
                  <a
                    href={`tel:${RESERVATIONS_MANAGER_PHONE.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2 hover:text-[#d4af37] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span className="font-mono tabular-nums font-semibold">{RESERVATIONS_MANAGER_PHONE}</span>
                  </a>
                  <a
                    href={directWhatsAppLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="font-mono tabular-nums">Hotline: {CONTACT_WHATSAPP}</span>
                  </a>
                  <a
                    href={`mailto:${RESERVATIONS_MANAGER_EMAIL}`}
                    className="flex items-center gap-2 hover:text-[#d4af37] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span className="truncate">{RESERVATIONS_MANAGER_EMAIL}</span>
                  </a>
                </div>
                <a
                  href={directWhatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 mt-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors w-full justify-center shadow"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                  <span>WhatsApp Reservations Hotline</span>
                </a>
              </div>

              {/* Executive Operations */}
              <div className="p-3.5 rounded-xl bg-[#08122c] border border-[#1b3469] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#d4af37] uppercase tracking-wider">
                    {OPERATIONS_ROLE}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-medium">Available 24/7</span>
                </div>
                <p className="text-sm font-bold text-white">{OPERATIONS_PERSON}</p>
                <div className="space-y-1 text-slate-300 text-xs">
                  <a
                    href={`tel:${OPERATIONS_PHONE}`}
                    className="flex items-center gap-2 hover:text-[#d4af37] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span className="font-mono tabular-nums">{OPERATIONS_PHONE}</span>
                  </a>
                  <a
                    href={`mailto:${OPERATIONS_EMAIL}`}
                    className="flex items-center gap-2 hover:text-[#d4af37] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>{OPERATIONS_EMAIL}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Module Navigation (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
              {isAr ? 'وحدات المنصة' : 'Platform Modules'}
            </h4>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalogue')}
                  className="hover:text-white transition-colors flex items-center gap-2 text-[#f3e5ab] font-bold"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Service Catalogue & Tariffs</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('visa')}
                  className="hover:text-white transition-colors flex items-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>Visa Processing (All Types)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('hotels')}
                  className="hover:text-white transition-colors flex items-center gap-2"
                >
                  <Hotel className="w-3.5 h-3.5 text-slate-400" />
                  <span>Makkah & Madinah Hotels</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('transport')}
                  className="hover:text-white transition-colors flex items-center gap-2"
                >
                  <Car className="w-3.5 h-3.5 text-slate-400" />
                  <span>Transport & Haramain Train</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('tours')}
                  className="hover:text-white transition-colors flex items-center gap-2"
                >
                  <Compass className="w-3.5 h-3.5 text-slate-400" />
                  <span>Saudi Heritage & Ziyaraat</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab('masterlog')}
                  className="hover:text-white transition-colors flex items-center gap-2 font-bold text-[#f3e5ab]"
                >
                  <TableProperties className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Bookings Master Log Spreadsheet</span>
                </button>
              </li>
              {onOpenBranchDirectory && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenBranchDirectory}
                    className="hover:text-white transition-colors flex items-center gap-2 font-bold text-[#d4af37]"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>Makkah & Madinah Operations Hubs</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Predefined Heritage Itineraries (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
              {isAr ? 'برامج المزارات السياحية' : 'Guided Tour Itineraries'}
            </h4>
            <ul className="space-y-1.5 text-slate-400 text-[11px]">
              <li>• Makkah Ziyaraat (Cave Hira & Thawr)</li>
              <li>• Madinah Holy Sites (Quba & Uhud)</li>
              <li>• Jeddah Red Sea & Historic Al-Balad</li>
              <li>• AlUla Archeological & Hegra UNESCO</li>
              <li>• Abha Mountain & Asir Cloud Escape</li>
              <li>• Al Bahah Ancient Marble Village</li>
            </ul>
          </div>

          {/* Direct WhatsApp Callout Action (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
              {isAr ? 'المساعدة الفورية' : 'Instant Assistance'}
            </h4>
            <p className="text-xs text-slate-400">
              {isAr ? 'تواصل مباشر مع مكتب الحجوزات في مكة وجدة.' : 'Direct connection with our dispatch desk in Makkah & Jeddah.'}
            </p>
            <a
              href={directWhatsAppLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-lg cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>WhatsApp Hotline</span>
            </a>
            <p className="text-[11px] text-emerald-400 font-mono font-bold text-center">
              {CONTACT_WHATSAPP}
            </p>
            <p className="text-[10px] text-slate-400 font-mono text-center">
              Mob: {RESERVATIONS_MANAGER_PHONE}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="border-t border-[#121f3d] bg-[#030610] py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} {COMPANY_NAME} ({COMPANY_NAME_AR}). All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="text-amber-300 font-medium">Head Office: Makkah Al-Mukarramah</span>
            <span aria-hidden="true">·</span>
            <span>Operating under Ministry of Hajj & Umrah Directives</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
