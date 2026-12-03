import React, { useState } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  FileCheck,
  Building2,
  User,
  Send,
  Sparkles,
  Info,
  Calendar,
  Globe,
  MessageCircle,
  X,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { MasterBooking, UserMode, VisaType, UserAccount, VisaPackageData, AppLanguage } from '../types/booking';
import {
  CONTACT_WHATSAPP,
  createWhatsAppUrl,
  formatSar,
} from '../utils/whatsapp';
import { getCleanImageUrl, handleImageFallback } from '../utils/imageUtils';

interface VisaModuleProps {
  userMode: UserMode;
  onAddBooking: (booking: MasterBooking) => void;
  onOpenMasterLog: () => void;
  visaPackages?: VisaPackageData[];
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

const VISA_OPTIONS: {
  type: VisaType;
  description: string;
  validity: string;
  retailPriceSar: number;
  agentPriceSar: number;
  requirements: string[];
}[] = [
  {
    type: 'Umrah Visa',
    description: 'Electronic pilgrimage visa for performing Umrah in Makkah and visiting the Prophet’s Mosque in Madinah.',
    validity: '90 Days Multiple Entry',
    retailPriceSar: 550,
    agentPriceSar: 540, // Strictly 10 SAR less
    requirements: ['Clear Passport Scan (min 6 months validity)', 'White Background Portrait Photo', 'Confirmed Flight Details'],
  },
  {
    type: 'Hajj Visa',
    description: 'Official quota authorization for pilgrims participating in the annual Hajj season via authorized Nusuk syndicates.',
    validity: 'Hajj Season Specific',
    retailPriceSar: 2200,
    agentPriceSar: 2190, // Strictly 10 SAR less
    requirements: ['Original Passport Scan', 'Vaccination Record / Meningitis Certificate', 'Approved Nusuk Group Code'],
  },
  {
    type: 'Tourist E-Visa',
    description: 'Instant tourism visa for leisure exploration across Riyadh, AlUla, Jeddah, Red Sea, and Umrah outside Hajj season.',
    validity: '1 Year Multiple Entry (90 days stay)',
    retailPriceSar: 535,
    agentPriceSar: 525, // Strictly 10 SAR less
    requirements: ['Valid Passport Copy', 'Recent Color Photograph', 'Eligible Nationality / GCC / US / UK Resident'],
  },
  {
    type: 'Family Visit Visa',
    description: 'Visa endorsement service for Saudi Iqama residents inviting first-degree family relatives into the Kingdom.',
    validity: '90 - 180 Days Extendable',
    retailPriceSar: 480,
    agentPriceSar: 470, // Strictly 10 SAR less
    requirements: ['Chamber of Commerce MOFA Document Number', 'Family Passport Scans', 'Sponsor Iqama Copy'],
  },
  {
    type: 'Business Visa',
    description: 'Commercial visit visa for investors, business delegates, and conference attendees visiting Saudi enterprises.',
    validity: '6 Months Multiple Entry',
    retailPriceSar: 850,
    agentPriceSar: 840, // Strictly 10 SAR less
    requirements: ['Saudi Company Invitation Letter', 'Applicant Business Card / Profile', 'Passport Copy & Photograph'],
  },
];

export const VisaModule: React.FC<VisaModuleProps> = ({
  userMode,
  onAddBooking,
  onOpenMasterLog,
  visaPackages,
  currentUser,
  language = 'en',
  onRequestPayment,
}) => {
  const isAr = language === 'ar';
  // Form State
  const [selectedVisaType, setSelectedVisaType] = useState<VisaType>('Umrah Visa');
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [nationality, setNationality] = useState(currentUser?.country || 'Pakistan');
  const [passportNumber, setPassportNumber] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [applicantsCount, setApplicantsCount] = useState<number>(1);
  const [whatsappPhone, setWhatsappPhone] = useState(currentUser?.whatsappNumber || '');
  const [agentAgencyName, setAgentAgencyName] = useState(currentUser?.agencyName || '');
  const [agentCode, setAgentCode] = useState(currentUser?.licenseOrIata || '');
  const [specialNotes, setSpecialNotes] = useState('');

  // File Upload State
  const [passportFile, setPassportFile] = useState<{ name: string; size: string } | null>(null);
  const [photoFile, setPhotoFile] = useState<{ name: string; size: string } | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<MasterBooking | null>(null);
  const [validationError, setValidationError] = useState('');

  const [galleryIdx, setGalleryIdx] = useState<number>(0);

  // Use dynamic packages from Admin Panel if provided, else fallback to VISA_OPTIONS
  const matchedDynamicPkg = visaPackages?.find((v) => v.type === selectedVisaType);
  const activeVisaInfo = matchedDynamicPkg || VISA_OPTIONS.find((v) => v.type === selectedVisaType) || VISA_OPTIONS[0];
  const isPhotoRemoved = Boolean(matchedDynamicPkg?.imageRemoved && !matchedDynamicPkg?.image);
  const visaGalleryImages = isPhotoRemoved
    ? []
    : Array.from(
        new Set(
          [
            matchedDynamicPkg?.image || '/images/visa_passport_documents_1792497930779.jpg',
            ...(matchedDynamicPkg?.additionalImages || []),
          ].filter(Boolean)
        )
      );
  const safeGalleryIdx = visaGalleryImages.length > 0 ? galleryIdx % visaGalleryImages.length : 0;
  const activeVisaImage = visaGalleryImages[safeGalleryIdx] || '';

  const unitRate = userMode === 'agent' ? activeVisaInfo.agentPriceSar : activeVisaInfo.retailPriceSar;
  const totalEstimatedCost = unitRate * applicantsCount;

  // Handler to quickly fill sample test data for instant frictionless demo
  const handlePrefillDemoData = () => {
    setFullName(currentUser?.fullName || 'Muhammad Imran Siddiqui');
    setNationality(currentUser?.country || 'Pakistan');
    setPassportNumber('AC7892140');
    setExpectedDate('2026-11-20');
    setApplicantsCount(3);
    setWhatsappPhone(currentUser?.whatsappNumber || '+923005544221');
    if (userMode === 'agent') {
      setAgentAgencyName(currentUser?.agencyName || 'Al-Barakah Travel & Tours Karachi');
      setAgentCode(currentUser?.licenseOrIata || 'ABT-501');
    }
    setPassportFile({ name: 'passport_scan_imran_family.pdf', size: '2.4 MB' });
    setPhotoFile({ name: 'white_bg_portrait_photos.jpg', size: '1.1 MB' });
    setSpecialNotes('Need urgent issuance within 24 hours. Single entry with valid health insurance.');
    setValidationError('');
  };

  const handlePassportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPassportFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
    }
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();

    const resolvedName = (currentUser?.fullName || fullName || '').trim();
    const resolvedPhone = (currentUser?.whatsappNumber || whatsappPhone || '').trim();
    const cleanPhoneDigits = resolvedPhone.replace(/\D/g, '');

    if (resolvedName.length < 2) {
      setValidationError(isAr ? 'يرجى إدخال الاسم الكامل للمتقدم الرئيسي (حرفين على الأقل).' : 'Please enter the primary applicant full name (at least 2 characters).');
      return;
    }
    if (passportNumber.trim().length < 4) {
      setValidationError(isAr ? 'يرجى إدخال رقم جواز سفر صحيح (4 خانات على الأقل).' : 'Please enter a valid passport number (at least 4 characters).');
      return;
    }
    if (cleanPhoneDigits.length < 7) {
      setValidationError(isAr ? 'يرجى إدخال رقم واتساب صحيح للتواصل (7 أرقام على الأقل).' : 'Please enter a valid WhatsApp contact number (at least 7 digits).');
      return;
    }
    if (!nationality.trim()) {
      setValidationError(isAr ? 'يرجى تحديد الجنسية.' : 'Please select applicant nationality.');
      return;
    }
    if (!applicantsCount || applicantsCount < 1) {
      setValidationError(isAr ? 'يجب أن يكون عدد المتقدمين 1 على الأقل.' : 'Applicants count must be at least 1.');
      return;
    }
    if (!passportFile) {
      setValidationError(isAr ? 'يرجى إرفاق نسخة جواز السفر (أو النقر على ملء بيانات تجريبية).' : 'Please upload at least the passport copy (or click "Quick Fill Sample Data").');
      return;
    }

    setValidationError('');

    const newBookingId = `NS-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newBooking: MasterBooking = {
      id: newBookingId,
      createdAt: formattedDate,
      category: 'visa',
      portalType: userMode,
      clientName: currentUser?.fullName || fullName,
      contactPhone: currentUser?.whatsappNumber || whatsappPhone,
      whatsappNumber: currentUser?.whatsappNumber || whatsappPhone,
      clientEmail: currentUser?.email,
      agentAgencyName: userMode === 'agent' ? (currentUser?.agencyName || agentAgencyName || 'B2B Partner') : undefined,
      agentCode: userMode === 'agent' ? (currentUser?.licenseOrIata || agentCode || 'AGT-DIRECT') : undefined,
      status: 'Pending',
      summary: `${selectedVisaType} (${applicantsCount} ${applicantsCount > 1 ? 'Applicants' : 'Applicant'} - ${nationality})`,
      estimatedPriceSar: totalEstimatedCost,
      visaDetails: {
        visaType: selectedVisaType,
        nationality,
        passportNumber,
        applicantsCount,
        expectedTravelDate: expectedDate || 'Immediate',
        passportCopyUploaded: !!passportFile,
        photoUploaded: !!photoFile,
        passportFileName: passportFile?.name,
        photoFileName: photoFile?.name,
      },
      specialNotes,
    };

    if (onRequestPayment) {
      onRequestPayment(newBooking, {
        title: `${selectedVisaType} Application`,
        category: 'Visa Processing',
        summary: `${selectedVisaType} (${applicantsCount} ${applicantsCount > 1 ? 'Applicants' : 'Applicant'}) · ${nationality}`,
        totalAmountSar: totalEstimatedCost,
      });
      return;
    }

    onAddBooking(newBooking);
    setSubmittedBooking(newBooking);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Module Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase tracking-wider">
            <FileText className="w-4 h-4" />
            <span>Kingdom of Saudi Arabia E-Visa System</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1">
            Visa Processing Module (Every Type)
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Submit applications for Umrah, Hajj, Tourist E-Visa, Family Visit, or Business Visas with
            automatic logging into the Bookings Master Log.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrefillDemoData}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142956] hover:bg-[#1f3d7d] text-[#f3e5ab] border border-[#274889] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          <span>Quick Fill Sample Data</span>
        </button>
      </div>

      {/* Main Visa Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form & Document Upload (7 cols) */}
        <div className="lg:col-span-7 bg-[#091533] rounded-2xl border border-[#1b3469] p-6 sm:p-8 space-y-6">
          <form onSubmit={handleSubmitApplication} className="space-y-6">
            {/* 1. Category Dropdown: Visa Type */}
            <div className="space-y-2">
              <label htmlFor="visaType" className="block text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                Visa Type (Required Dropdown)
              </label>
              <select
                id="visaType"
                value={selectedVisaType}
                onChange={(e) => {
                  setSelectedVisaType(e.target.value as VisaType);
                  setGalleryIdx(0);
                }}
                className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37] rounded-xl px-4 py-3 text-white text-sm font-semibold transition-all"
              >
                <option value="Umrah Visa">Umrah Visa (Pilgrimage - Makkah & Madinah)</option>
                <option value="Hajj Visa">Hajj Visa (Official Hajj Quota Authorization)</option>
                <option value="Tourist E-Visa">Tourist E-Visa (Saudi Tourism & Leisure)</option>
                <option value="Family Visit Visa">Family Visit Visa (Resident Relative Sponsorship)</option>
                <option value="Business Visa">Business Visa (Commercial Delegations & Investor)</option>
              </select>
            </div>

            {/* Agent Specific Fields if in B2B Mode */}
            {userMode === 'agent' && (
              <div className="p-4 rounded-xl bg-[#0c1836] border border-[#d4af37]/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37]">
                  <Building2 className="w-4 h-4" />
                  <span>Travel Agent Booking Credentials</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">Agency Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Al-Farooq Travels"
                      value={agentAgencyName}
                      onChange={(e) => setAgentAgencyName(e.target.value)}
                      className="w-full bg-[#08122c] border border-[#1b3469] rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">Agent Code / IATA</label>
                    <input
                      type="text"
                      placeholder="e.g. AFT-9821"
                      value={agentCode}
                      onChange={(e) => setAgentCode(e.target.value)}
                      className="w-full bg-[#08122c] border border-[#1b3469] rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Applicant Personal Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Primary Applicant Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="As written on passport"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Nationality / Country of Passport *
                </label>
                <select
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white"
                >
                  <option value="Pakistan">Pakistan</option>
                  <option value="India">India</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="Indonesia">Indonesia</option>
                  <option value="Malaysia">Malaysia</option>
                  <option value="Bangladesh">Bangladesh</option>
                  <option value="Egypt">Egypt</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="Other">Other Eligible Country</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Passport Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BL1234567"
                  value={passportNumber}
                  onChange={(e) => setPassportNumber(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white uppercase font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Applicants Count (Pax)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={applicantsCount}
                    onChange={(e) => setApplicantsCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white tabular-nums font-mono"
                  />
                  <span className="text-xs text-slate-400 whitespace-nowrap">
                    {applicantsCount > 1 ? 'Passengers' : 'Passenger'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Expected Travel Date
                </label>
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  WhatsApp Contact Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +966 50 123 4567"
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-white font-mono"
                />
              </div>
            </div>

            {/* 3. File Attachment Components (Passport Copy & Photos) */}
            <div className="space-y-4 pt-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                Document Uploads (Passport Copies & Photographs) *
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Passport Copy Upload Component */}
                <div className="rounded-xl border border-dashed border-[#274889] bg-[#0c1836] p-4 text-center hover:border-[#d4af37] transition-colors relative">
                  <input
                    type="file"
                    id="passportUpload"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handlePassportUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="p-2.5 rounded-full bg-[#142956] text-[#d4af37]">
                      {passportFile ? <FileCheck className="w-5 h-5 text-emerald-400" /> : <Upload className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {passportFile ? passportFile.name : 'Upload Passport Copy'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {passportFile ? `Size: ${passportFile.size}` : 'PDF, JPG or PNG (Max 10MB)'}
                      </p>
                    </div>
                    {passportFile ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3 h-3" /> Ready for submission
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#f3e5ab] font-medium underline">
                        Browse or Drop File
                      </span>
                    )}
                  </div>
                </div>

                {/* Personal Photo Upload Component */}
                <div className="rounded-xl border border-dashed border-[#274889] bg-[#0c1836] p-4 text-center hover:border-[#d4af37] transition-colors relative">
                  <input
                    type="file"
                    id="photoUpload"
                    accept=".jpg,.jpeg,.png"
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="p-2.5 rounded-full bg-[#142956] text-[#d4af37]">
                      {photoFile ? <FileCheck className="w-5 h-5 text-emerald-400" /> : <Upload className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {photoFile ? photoFile.name : 'Upload Passport-Size Photo'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {photoFile ? `Size: ${photoFile.size}` : 'White background JPEG/PNG'}
                      </p>
                    </div>
                    {photoFile ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3 h-3" /> Ready for submission
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#f3e5ab] font-medium underline">
                        Browse or Drop File
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Special Notes / Flight Itinerary details */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Additional Instructions / Flight Information (Optional)
              </label>
              <textarea
                rows={2}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="Mention specific port of entry (Jeddah / Madinah), medical insurance needs, or urgent timeline."
                className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>

            {validationError && (
              <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
                {validationError}
              </div>
            )}

            {/* Form Submit Action */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500 hover:brightness-110 text-white font-bold text-sm shadow-xl shadow-blue-900/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Visa Application to Master Log</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Pricing & Policy Breakdown (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Real Photographic Passport & Visa Showcase */}
          <div className="rounded-2xl overflow-hidden border border-[#d4af37]/60 shadow-xl bg-[#091533]">
            <div className="relative h-48 w-full overflow-hidden bg-slate-900">
              {!isPhotoRemoved && activeVisaImage ? (
                <img
                  src={getCleanImageUrl(activeVisaImage, 'visa')}
                  alt={`${activeVisaInfo.type} — Saudi Arabia Electronic Visa & Passport`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => handleImageFallback(e, 'visa')}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#091533] to-[#060e22] flex flex-col items-center justify-center text-slate-400 gap-1.5">
                  <ImageIcon className="w-8 h-8 text-[#d4af37]/60" />
                  <span className="text-xs font-semibold">Visa Photo Removed by Admin</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#091533] via-[#091533]/30 to-transparent pointer-events-none" />
              {visaGalleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryIdx((prev) => (prev - 1 + visaGalleryImages.length) % visaGalleryImages.length)
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                    aria-label="Previous visa image"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryIdx((prev) => (prev + 1) % visaGalleryImages.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 cursor-pointer"
                    aria-label="Next visa image"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="absolute top-3 right-3 text-[10px] font-mono font-bold text-white bg-black/70 px-2 py-0.5 rounded border border-white/20">
                    {safeGalleryIdx + 1}/{visaGalleryImages.length}
                  </span>
                </>
              )}
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#070e22]/90 backdrop-blur-md text-[10px] font-bold text-[#f3e5ab] border border-[#d4af37]/50 shadow">
                Official Saudi MOFA E-Visa
              </div>
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-xs font-bold text-white drop-shadow">
                  {activeVisaInfo.type} · Verified E-Visa Processing
                </p>
                <p className="text-[10px] text-slate-300">
                  Government licensed turnaround · 100% Guaranteed Submission
                </p>
              </div>
            </div>
          </div>

          {/* Rate Summary Card */}
          <div className="rounded-2xl bg-[#091533] border border-[#1b3469] p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-[#1b3469]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                  Selected Category
                </span>
                <h3 className="text-lg font-bold text-white">{activeVisaInfo.type}</h3>
              </div>
              <span className="text-xs font-mono text-slate-300 px-2 py-1 bg-[#10214b] rounded border border-[#203c7a]">
                {activeVisaInfo.validity}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {activeVisaInfo.description}
            </p>

            {/* Price Calculation Box */}
            <div className="p-4 rounded-xl bg-[#0d1d40] border border-[#223f7c] space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Rate per Applicant ({userMode === 'agent' ? 'B2B Wholesale' : 'Standard'}):</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {formatSar(unitRate)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Number of Applicants:</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  × {applicantsCount}
                </span>
              </div>
              <div className="pt-2 border-t border-[#1b356d] flex items-center justify-between text-sm">
                <span className="font-bold text-[#f3e5ab]">Estimated Total:</span>
                <span className="text-lg font-extrabold text-[#d4af37] font-mono tabular-nums">
                  {formatSar(totalEstimatedCost)}
                </span>
              </div>
              {userMode === 'agent' && (
                <p className="text-[11px] text-emerald-400 font-medium">
                  ✓ Wholesale B2B rate applied (Retail margin: ~SAR {formatSar(activeVisaInfo.retailPriceSar - activeVisaInfo.agentPriceSar)}/pax)
                </p>
              )}
            </div>

            {/* Mandatory Documentation Checklist */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Document Checklist:
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {activeVisaInfo.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct WhatsApp Callout */}
            <div className="pt-2">
              <a
                href={createWhatsAppUrl(
                  `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar)* 🌟\n` +
                  `I am submitting an inquiry for *${selectedVisaType}* processing for ${applicantsCount} applicant(s):\n` +
                  `• Primary Applicant: ${fullName || 'Valued Client'}\n` +
                  `• Nationality: ${nationality}\n` +
                  `• Expected Travel Date: ${expectedDate || 'Flexible'}\n` +
                  `• Estimated Cost: SAR ${totalEstimatedCost.toLocaleString()}\n\n` +
                  `Please advise on document verification and issuance turnaround. Shukran!`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 border border-emerald-400/30 shadow-md"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Send Direct to WhatsApp Hotline ({CONTACT_WHATSAPP})</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal once submitted */}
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
                Visa Application Successfully Logged!
              </h3>
              <p className="text-xs text-slate-300">
                Your request has been recorded into the consolidated Bookings Master Log database.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1e3a73] space-y-2 text-xs text-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Reference ID:</span>
                <span className="font-mono font-bold text-[#d4af37]">{submittedBooking.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Visa Category:</span>
                <span className="font-semibold">{submittedBooking.visaDetails?.visaType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Primary Applicant:</span>
                <span className="font-semibold">{submittedBooking.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Applicants Count:</span>
                <span className="font-mono">{submittedBooking.visaDetails?.applicantsCount} Pax</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estimated Total:</span>
                <span className="font-mono font-bold text-[#f3e5ab]">
                  SAR {submittedBooking.estimatedPriceSar.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={createWhatsAppUrl(
                  `*NAJMAT SAFAR Services Company - Visa Application Ref #${submittedBooking.id}*\n` +
                  `Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager),\n\n` +
                  `I have submitted a visa application on the portal:\n` +
                  `• *Category:* ${submittedBooking.visaDetails?.visaType}\n` +
                  `• *Applicant:* ${submittedBooking.clientName}\n` +
                  `• *Nationality:* ${submittedBooking.visaDetails?.nationality}\n` +
                  `• *Passport No:* ${submittedBooking.visaDetails?.passportNumber}\n` +
                  `• *Applicants:* ${submittedBooking.visaDetails?.applicantsCount} Pax\n` +
                  `• *Estimated Total:* SAR ${submittedBooking.estimatedPriceSar.toLocaleString()}\n\n` +
                  `Please review documents and initiate verification. Barakallahu Feekum!`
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
                View in Bookings Master Log Database
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
