import React, { useState } from 'react';
import {
  Building2,
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  X,
  ShieldCheck,
  Clock,
  Compass,
  Car,
  Users,
  Search,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { CompanyStaff, BranchHub, AppLanguage } from '../types/booking';
import { INITIAL_BRANCH_HUBS } from '../data/travelData';
import {
  COMPANY_NAME,
  COMPANY_NAME_AR,
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  RESERVATIONS_MANAGER_NAME,
  createWhatsAppUrl,
} from '../utils/whatsapp';

interface BranchDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffList: CompanyStaff[];
  branchHubs?: BranchHub[];
  language?: AppLanguage;
}

export const BranchDirectoryModal: React.FC<BranchDirectoryModalProps> = ({
  isOpen,
  onClose,
  staffList,
  branchHubs,
  language = 'en',
}) => {
  const isAr = language === 'ar';
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const branches = branchHubs && branchHubs.length > 0 ? branchHubs : INITIAL_BRANCH_HUBS;

  // Filter staff list
  const filteredStaff = staffList.filter((s) => {
    const matchesCity = selectedCity === 'All' || s.city.toLowerCase().includes(selectedCity.toLowerCase());
    const matchesDept = selectedDept === 'All' || s.department.toLowerCase().includes(selectedDept.toLowerCase());
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      s.name.toLowerCase().includes(query) ||
      (s.arabicName && s.arabicName.includes(query)) ||
      s.role.toLowerCase().includes(query) ||
      s.city.toLowerCase().includes(query);
    return matchesCity && matchesDept && matchesSearch;
  });

  const getWhatsAppBranchUrl = (phoneDigits: string, staffName: string, city: string) => {
    const msg = isAr
      ? `السلام عليكم ورحمة الله وبركاته، أتواصل مع مكتب نجمة سفر في (${city}) بخصوص دعم الحجوزات والمتابعة الميدانية - الأخ ${staffName}.`
      : `As-salamu alaykum, I am contacting the Najmat Safar Ground Desk in (${city}) regarding operations assistance - Attention: ${staffName}.`;
    return createWhatsAppUrl(msg, phoneDigits.replace(/\D/g, ''));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div
        className="relative bg-[#08122c] border border-[#1d3875] rounded-2xl w-full max-w-5xl shadow-2xl text-slate-100 max-h-[92vh] flex flex-col overflow-hidden"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#1b3469] bg-[#060e22] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-[#d4af37] flex items-center justify-center text-[#d4af37] shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-white font-display">
                  {isAr ? 'المكاتب الميدانية وفريق العمل في مكة والمدينة' : 'Makkah & Madinah Operations & Staff Directory'}
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {isAr ? 'متاحون 24/7' : '24/7 On-Ground Support'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {isAr
                  ? 'مراكز عمليات شركة نجمة سفر ومسؤولي التسكين والنقل والمزارات في الأراضي المقدسة'
                  : 'Direct contact with Najmat Safar supervisors, hotel concierges & fleet leads in the Holy Cities'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-[#132652] transition-colors cursor-pointer"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6 flex-grow">
          {/* Highlighted Regional Operational Desks */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-[#d4af37] uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#d4af37]" />
                <span>{isAr ? 'المراكز التشغيلية الرئيسية' : 'Primary Regional Operations Hubs'}</span>
              </h3>
              <span className="text-xs text-slate-400">
                {branches.length} {isAr ? 'مراكز ومكاتب معتمدة' : 'Verified Regional Hubs'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {branches.map((b) => (
                <div
                  key={b.id}
                  className="bg-[#0b1738] rounded-xl border border-[#1b3469] p-4 flex flex-col justify-between hover:border-[#d4af37]/60 transition-all space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#d4af37] bg-[#142956] px-2 py-0.5 rounded border border-[#23458c]">
                        {b.city}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{isAr && b.hoursAr ? b.hoursAr : b.hoursEn || '24/7'}</span>
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white line-clamp-2">
                      {isAr && b.titleAr ? b.titleAr : b.titleEn}
                    </h4>

                    <p className="text-xs text-slate-300 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                      <span>{isAr && b.locationAr ? b.locationAr : b.locationEn}</span>
                    </p>

                    <div className="pt-2 border-t border-[#162a56] text-xs text-slate-300 space-y-1.5">
                      <div className="font-semibold text-slate-200">
                        {isAr ? 'المشرف الميداني:' : 'Desk Lead:'}{' '}
                        <span className="text-[#f3e5ab] font-bold">{b.leadName}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {isAr && b.leadRoleAr ? b.leadRoleAr : b.leadRoleEn}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-300 font-mono">
                        <Phone className="w-3 h-3 text-[#d4af37] shrink-0" />
                        <span className="tabular-nums">{b.phone}</span>
                      </div>

                      {b.email && (
                        <div className="flex items-center gap-2 text-[11px]">
                          <Mail className="w-3 h-3 text-[#d4af37] shrink-0" />
                          <a
                            href={`mailto:${b.email}`}
                            className="text-slate-300 hover:text-[#d4af37] transition-colors truncate font-mono"
                            title={`Email ${b.email}`}
                          >
                            {b.email}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions for this branch */}
                  <div className="pt-3 border-t border-[#162a56] flex items-center gap-2">
                    <a
                      href={getWhatsAppBranchUrl(b.whatsapp, b.leadName, b.city)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
                    </a>
                    <a
                      href={`tel:${b.phone.replace(/\s+/g, '')}`}
                      className="py-1.5 px-3 rounded-lg bg-[#14264e] hover:bg-[#1d366d] text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border border-[#26488d]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>{isAr ? 'اتصال' : 'Call'}</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Directory Filter Bar */}
          <div className="bg-[#0b1738] rounded-xl border border-[#1b3469] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#d4af37]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  {isAr ? 'فريق العمل والمسؤولين الميدانيين' : 'Authorized Ground Team & Duty Managers'}
                </h3>
              </div>

              {/* City quick filter tabs */}
              <div className="flex items-center gap-1 bg-[#060e22] p-1 rounded-lg border border-[#162a56] text-xs">
                {['All', 'Makkah', 'Madinah', 'Jeddah', 'Head Office'].map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                      selectedCity === city
                        ? 'bg-[#1b3469] text-[#f3e5ab] font-bold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {city === 'All'
                      ? isAr ? 'الكل' : 'All Hubs'
                      : city === 'Head Office'
                      ? isAr ? 'الإدارة المركزية' : 'Head Office'
                      : city}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr
                    ? 'ابحث بالاسم أو المدينة أو المسمى الوظيفي...'
                    : 'Search team by name, city, or operational role...'
                }
                className="w-full bg-[#060e22] border border-[#1d3875] rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          {/* Staff Members Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStaff.map((staff) => (
              <div
                key={staff.id}
                className="bg-[#0b1738] rounded-xl border border-[#1b3469] p-4 space-y-3 hover:border-[#d4af37]/50 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37] bg-[#142956] px-2 py-0.5 rounded border border-[#23458c]">
                      {staff.city} · {staff.department}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/20 font-medium">
                      <span className="w-1 h-1 rounded-full bg-emerald-400" />
                      <span>{staff.status}</span>
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {isAr && staff.arabicName ? staff.arabicName : staff.name}
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {isAr && staff.arabicRole ? staff.arabicRole : staff.role}
                    </p>
                  </div>

                  <div className="space-y-1 text-xs text-slate-400 font-mono">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                      <span className="tabular-nums text-slate-200">{staff.phone}</span>
                    </div>
                    {staff.email && (
                      <div className="flex items-center gap-2 text-[11px]">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{staff.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#162a56] flex items-center gap-2">
                  <a
                    href={getWhatsAppBranchUrl(staff.whatsapp, staff.name, staff.city)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{isAr ? 'مراسلة واتساب' : 'Chat WhatsApp'}</span>
                  </a>
                  <a
                    href={`tel:${staff.phone.replace(/\s+/g, '')}`}
                    className="py-1.5 px-2.5 rounded-lg bg-[#14264e] hover:bg-[#1d366d] text-slate-200 font-semibold text-xs flex items-center justify-center gap-1 transition-colors border border-[#26488d]"
                    title={`Call ${staff.name}`}
                  >
                    <Phone className="w-3.5 h-3.5 text-[#d4af37]" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {filteredStaff.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-xs bg-[#0b1738] rounded-xl border border-[#1b3469]">
              {isAr ? 'لا توجد نتائج مطابقة لبحثك' : 'No staff members match the selected criteria.'}
            </div>
          )}

          {/* Central Escalation Notice */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-[#0d1e44] to-[#0a1736] border border-[#23458c] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#d4af37] shrink-0" />
              <div>
                <span className="font-bold text-white">
                  {isAr ? 'الإدارة المركزية المباشرة:' : 'Direct Management Escalation:'}
                </span>{' '}
                <span>
                  {isAr
                    ? `للحالات الطارئة أو المتابعة المباشرة مع مدير الحجوزات ${RESERVATIONS_MANAGER_NAME}`
                    : `For direct escalation with Reservations Manager ${RESERVATIONS_MANAGER_NAME}`}
                </span>
              </div>
            </div>
            <a
              href={createWhatsAppUrl(
                isAr
                  ? 'السلام عليكم، أحتاج إلى استشارة عاجلة ومباشرة بخصوص خدمات مكة والمدينة.'
                  : 'As-salamu alaykum, I need urgent management assistance regarding Makkah & Madinah operations.',
                CONTACT_WHATSAPP_DIGITS
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{isAr ? 'الخط الساخن المركزي' : 'Central Management WhatsApp'}</span>
            </a>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[#1b3469] bg-[#060e22] flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-400">
            {isAr
              ? 'نجمة سفر للسياحة والخدمات اللوجستية · مرخصة ومعتمدة'
              : 'Najmat Safar Travel & Logistics · Kingdom Licensed Ground Operator'}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#14264e] hover:bg-[#1d366d] text-slate-200 font-semibold text-xs border border-[#26488d] transition-colors cursor-pointer"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
