import React, { useState } from 'react';
import {
  Star,
  Quote,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Users,
  MessageCircle,
  Sparkles,
  MapPin,
  Calendar,
  ThumbsUp,
  HeartHandshake,
} from 'lucide-react';
import { CustomerReview, AppLanguage } from '../types/booking';
import { INITIAL_CUSTOMER_REVIEWS } from '../data/travelData';
import {
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  RESERVATIONS_MANAGER_NAME,
  createWhatsAppUrl,
} from '../utils/whatsapp';

interface CustomerTestimonialsProps {
  language: AppLanguage;
  customReviews?: CustomerReview[];
}

export const CustomerTestimonials: React.FC<CustomerTestimonialsProps> = ({
  language,
  customReviews,
}) => {
  const isAr = language === 'ar';
  const reviewsList = customReviews && customReviews.length > 0 ? customReviews : INITIAL_CUSTOMER_REVIEWS;

  const [activeFilter, setActiveFilter] = useState<'all' | 'pilgrim' | 'agent' | 'transport'>('all');

  const filteredReviews = reviewsList.filter((rev) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'agent') return rev.b2bPartner || rev.authorRole === 'B2B Travel Agent';
    if (activeFilter === 'pilgrim') return rev.authorRole === 'Direct Pilgrim' || rev.authorRole === 'Family Leader';
    if (activeFilter === 'transport') return rev.serviceType === 'VIP Transport';
    return true;
  });

  const averageRating = (
    reviewsList.reduce((acc, r) => acc + r.rating, 0) / reviewsList.length
  ).toFixed(1);

  return (
    <section className="relative overflow-hidden py-16 bg-gradient-to-b from-[#060e22] via-[#091533] to-[#050c1e] border-y border-[#1a3366]">
      {/* Background Decorative Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#d4af37]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header & Trust Highlights */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#172d5c]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#f3e5ab] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>
                {isAr
                  ? 'شهادات معتمرين ووكلاء سفر موثقين'
                  : 'Verified Pilgrim & B2B Partner Testimonials'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-display">
              {isAr ? (
                <span>
                  ثقة ضيوف الرحمن وشركاء العمرة حول العالم
                </span>
              ) : (
                <span>
                  Trusted by Pilgrims & Travel Agencies Worldwide
                </span>
              )}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isAr
                ? 'استكشف آراء وتجارب العائلات ووفود العمرة ووكالات السفر التي اعتمدت على خدمات شركة نجمة سفر في مكة المكرمة والمدينة المنورة.'
                : 'Real reviews from families, independent pilgrims, and licensed B2B travel partners who trust Najmat Safar for flawless sanctuary logistics.'}
            </p>
          </div>

          {/* Quick Aggregate Rating Card */}
          <div className="flex items-center gap-4 bg-[#0a183d]/80 backdrop-blur-md p-4 rounded-2xl border border-[#213f7c] shadow-xl shrink-0">
            <div className="text-center">
              <span className="text-3xl font-black text-[#d4af37] font-mono block leading-none">
                {averageRating}
              </span>
              <div className="flex items-center justify-center gap-0.5 mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                ))}
              </div>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {isAr ? 'تقييم شامل ممتاز' : 'Overall Rating'}
              </span>
            </div>

            <div className="h-10 w-px bg-[#1d386f]" />

            <div className="text-xs space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? '100% وصول مؤكد' : '100% Guaranteed Arrival'}</span>
              </div>
              <div className="text-slate-300 text-[11px]">
                {isAr ? '+12,000 معتمر تمت خدمتهم' : '12,000+ Pilgrims Hosted'}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {[
              { id: 'all', labelEn: 'All Reviews', labelAr: 'جميع التقييمات', count: reviewsList.length },
              { id: 'pilgrim', labelEn: 'Pilgrim Families', labelAr: 'العائلات والمعتمرين', count: reviewsList.filter(r => r.authorRole === 'Direct Pilgrim' || r.authorRole === 'Family Leader').length },
              { id: 'agent', labelEn: 'B2B Travel Agencies', labelAr: 'وكالات السفر B2B', count: reviewsList.filter(r => r.b2bPartner).length },
              { id: 'transport', labelEn: 'VIP Transport & Fleet', labelAr: 'النقل والأسطول VIP', count: reviewsList.filter(r => r.serviceType === 'VIP Transport').length },
            ].map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#d4af37] text-[#070e22] border-[#d4af37] shadow-lg shadow-[#d4af37]/20 font-extrabold'
                      : 'bg-[#0a183d] text-slate-300 hover:text-white hover:bg-[#0f245c] border-[#1b3469]'
                  }`}
                >
                  <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${active ? 'bg-[#070e22]/20 text-[#070e22]' : 'bg-[#152a55] text-slate-400'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <a
            href={createWhatsAppUrl(
              `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Najmat Safar)* 🌟\n` +
              `I would like to share my feedback / review on our recent Umrah journey with your company.\n` +
              `Lead Pilgrim / Agency Name: `
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{isAr ? 'شاركنا تجربتك المباركة' : 'Share Your Umrah Journey'}</span>
          </a>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((review) => {
            const isB2b = review.b2bPartner || review.authorRole === 'B2B Travel Agent';

            return (
              <div
                key={review.id}
                className="rounded-2xl bg-[#091533]/90 border border-[#1b3469] hover:border-[#d4af37]/80 p-6 flex flex-col justify-between space-y-4 shadow-xl transition-all duration-300 hover:-translate-y-1 relative group"
              >
                {/* Top Badge & Rating */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isB2b
                          ? 'bg-[#d4af37]/15 text-[#f3e5ab] border-[#d4af37]/50'
                          : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                      }`}
                    >
                      {isB2b ? <Building2 className="w-3 h-3 text-[#d4af37]" /> : <Users className="w-3 h-3 text-emerald-400" />}
                      <span>{review.authorRole}</span>
                    </span>
                    <p className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#d4af37]" />
                      <span>{review.authorLocation}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#d4af37] text-[#d4af37]" />
                    ))}
                  </div>
                </div>

                {/* Service Badge */}
                <div className="p-2 rounded-xl bg-[#060e22] border border-[#162c57] text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="font-semibold text-white truncate">{review.serviceTitle}</span>
                  <span className="text-[10px] text-[#d4af37] font-bold shrink-0 ml-2">{review.serviceType}</span>
                </div>

                {/* Content Quote */}
                <div className="relative flex-1">
                  <Quote className="w-6 h-6 text-[#d4af37]/20 absolute -top-1 -left-1 pointer-events-none" />
                  <p className="text-xs text-slate-200 leading-relaxed pl-3 italic">
                    "{isAr ? review.contentAr : review.contentEn}"
                  </p>
                </div>

                {/* Author Info & Date */}
                <div className="pt-3 border-t border-[#152a55] flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-white group-hover:text-[#f3e5ab] transition-colors">
                      {review.authorName}
                    </h4>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      <span>{review.date}</span>
                    </span>
                  </div>

                  {review.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      <span>{isAr ? 'حجز مؤكد' : 'Verified'}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Banner with WhatsApp Contact */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#0a183d] via-[#0d2254] to-[#0a183d] border border-[#234383] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[#060e22] border border-[#d4af37]/40 text-[#d4af37]">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                {isAr ? 'هل تحتاج إلى تنسيق خاص لوفدك أو عائلتك؟' : 'Need Special Ground Coordination for Your Family or Group?'}
              </h3>
              <p className="text-xs text-slate-300">
                {isAr
                  ? `تواصل مباشرة مع مدير الحجوزات ${RESERVATIONS_MANAGER_NAME} لترتيب الخدمات بأعلى درجات العناية.`
                  : `Connect with Reservations Manager ${RESERVATIONS_MANAGER_NAME} for bespoke arrangements.`}
              </p>
            </div>
          </div>

          <a
            href={createWhatsAppUrl(
              `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar)* 🌟\n` +
              `I would like to inquire about specialized pilgrimage arrangements for our upcoming trip.\n` +
              `Please share available options and customized rates.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>{isAr ? 'تواصل عبر الخط الساخن' : 'Connect on WhatsApp Hotline'}</span>
          </a>
        </div>
      </div>
    </section>
  );
};
