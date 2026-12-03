import React, { useState } from 'react';
import { MessageCircle, X, Send, Phone, UserCheck, Mail } from 'lucide-react';
import {
  CONTACT_PERSON,
  CONTACT_ROLE,
  CONTACT_PHONE,
  CONTACT_WHATSAPP,
  CONTACT_EMAIL,
  RESERVATIONS_MANAGER_NAME,
  RESERVATIONS_MANAGER_ROLE,
  RESERVATIONS_MANAGER_PHONE,
  RESERVATIONS_MANAGER_WHATSAPP,
  RESERVATIONS_MANAGER_EMAIL,
  createWhatsAppUrl,
  generateGenericWhatsAppMessage,
} from '../utils/whatsapp';
import { UserMode } from '../types/booking';

interface WhatsAppSupportBarProps {
  userMode: UserMode;
  currentScreenName: string;
}

export const WhatsAppSupportBar: React.FC<WhatsAppSupportBarProps> = ({
  userMode,
  currentScreenName,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState('');

  const quickPrompts = [
    'Check Umrah & Tourist Visa requirements and turnaround',
    'Get latest rates for 5-Star Makkah Hotels near Haram',
    'Book Private VIP GMC Yukon transfer from Jeddah Airport',
    'B2B Travel Agent wholesale rate inquiry and group contract',
  ];

  const handleLaunchWhatsApp = (textToUse?: string) => {
    const message =
      textToUse ||
      customMessage ||
      `Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager),\nI am currently browsing the *${currentScreenName}* module on Najmat Safar Service Company (شركة نجمة سفر للخدمات) portal and need instant booking assistance.`;
    const url = createWhatsAppUrl(message);
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  const directUrl = createWhatsAppUrl(generateGenericWhatsAppMessage(userMode));

  return (
    <>
      {/* Floating Designated WhatsApp Action Button on Every Screen */}
      <aside
        aria-label="Designated WhatsApp Support"
        className="no-print fixed bottom-5 right-5 z-40 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={`Direct WhatsApp Hotline with ${RESERVATIONS_MANAGER_NAME} (${CONTACT_WHATSAPP})`}
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-2xl shadow-emerald-950/80 hover:scale-105 active:scale-95 transition-all duration-200 border border-emerald-400/40 group cursor-pointer"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-white shrink-0" />
          <MessageCircle className="w-5 h-5 fill-current" />
          <span className="font-extrabold tracking-wide hidden sm:inline">
            WhatsApp Hotline ({CONTACT_WHATSAPP})
          </span>
          <span className="font-extrabold sm:hidden">WhatsApp</span>
        </button>
      </aside>

      {/* Interactive Quick Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-20 right-5 z-50 w-80 sm:w-96 rounded-2xl bg-[#091533] border border-[#274889] shadow-2xl p-4 sm:p-5 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b3469]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                <MessageCircle className="w-5 h-5 fill-current" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">{RESERVATIONS_MANAGER_NAME}</p>
                <p className="text-[10px] text-emerald-400 font-medium">Reservations Manager · Online</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Assalam-o-Alaikum! Connect directly on WhatsApp with our Reservations Manager for instant hotel rates,
            holy sanctuaries bookings, and group logistics.
          </p>

          {/* Contact Details Card */}
          <div className="p-2.5 rounded-lg bg-[#0c1836] border border-[#1d3770] space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-[11px] text-slate-400">Direct Mob (KSA):</span>
              <a
                href={`tel:${RESERVATIONS_MANAGER_PHONE.replace(/\s+/g, '')}`}
                className="font-mono text-white hover:text-[#d4af37] font-semibold"
              >
                {RESERVATIONS_MANAGER_PHONE}
              </a>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-[11px] text-slate-400">WhatsApp Hotline:</span>
              <a
                href={directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-emerald-400 hover:underline font-bold"
              >
                {CONTACT_WHATSAPP}
              </a>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-[11px] text-slate-400">Email:</span>
              <a
                href={`mailto:${RESERVATIONS_MANAGER_EMAIL}`}
                className="text-slate-200 hover:text-[#d4af37] text-[11px] truncate max-w-[180px]"
              >
                {RESERVATIONS_MANAGER_EMAIL}
              </a>
            </div>
          </div>

          {/* Quick Prompts */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37]">
              Quick Inquiries:
            </span>
            <div className="space-y-1">
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleLaunchWhatsApp(prompt)}
                  className="w-full text-left p-2 rounded-lg bg-[#0c1836] hover:bg-[#142956] text-slate-300 hover:text-white text-[11px] transition-colors border border-[#1a3162] truncate"
                >
                  • {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Message Input */}
          <div className="space-y-2">
            <textarea
              rows={2}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Type your question or booking reference..."
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg p-2 text-xs text-white"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleLaunchWhatsApp()}
                className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Chat on WhatsApp Hotline</span>
              </button>
            </div>
          </div>

          <div className="text-[10px] text-center text-slate-400 font-mono">
            Makkah Al-Mukarramah Head Office · Hotline: {CONTACT_WHATSAPP}
          </div>
        </div>
      )}
    </>
  );
};
