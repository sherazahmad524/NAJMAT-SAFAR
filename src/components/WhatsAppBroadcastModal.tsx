import React, { useState } from 'react';
import { MessageCircle, Send, Users, CheckCircle2, X, Sparkles } from 'lucide-react';
import { MasterBooking } from '../types/booking';
import { createWhatsAppUrl } from '../utils/whatsapp';

interface WhatsAppBroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: MasterBooking[];
}

export const WhatsAppBroadcastModal: React.FC<WhatsAppBroadcastModalProps> = ({
  isOpen,
  onClose,
  bookings,
}) => {
  const [targetGroup, setTargetGroup] = useState<'all' | 'confirmed' | 'agent'>('confirmed');
  const [customPhone, setCustomPhone] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState(
    '🌟 *Najmat Safar Group Service Broadcast* 🌟\n' +
      'Assalam-o-Alaikum valued partners & pilgrims,\n' +
      'Here is the latest consolidated group quotation & booking dispatch update for Makkah & Madinah ground services.'
  );

  if (!isOpen) return null;

  const handleSendBroadcast = () => {
    const phone = customPhone.trim() || '923294457498';
    const url = createWhatsAppUrl(broadcastMessage, phone);
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 pb-3 border-b border-[#1b3469]">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
            <MessageCircle className="w-6 h-6 fill-current" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white font-display">
              Real-Time WhatsApp Group Broadcast
            </h3>
            <p className="text-xs text-slate-300">
              Broadcast group quotations, manifests, and schedules directly via WhatsApp.
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-slate-300">
          <div className="space-y-1.5">
            <label className="font-bold text-[#f3e5ab]">Target Group / Channel:</label>
            <select
              value={targetGroup}
              onChange={(e) => setTargetGroup(e.target.value as any)}
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="confirmed">All Confirmed Bookings ({bookings.filter(b => b.status === 'Confirmed').length} orders)</option>
              <option value="agent">B2B Travel Agents ({bookings.filter(b => b.portalType === 'agent').length} partners)</option>
              <option value="all">Entire Master Database ({bookings.length} total entries)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-[#f3e5ab]">Recipient WhatsApp Phone / Group Number:</label>
            <input
              type="text"
              placeholder="+92 329 4457498 or +966..."
              value={customPhone}
              onChange={(e) => setCustomPhone(e.target.value)}
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-[#f3e5ab]">Broadcast Message Template:</label>
            <textarea
              rows={5}
              value={broadcastMessage}
              onChange={(e) => setBroadcastMessage(e.target.value)}
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl p-3 text-xs text-white font-sans leading-relaxed"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleSendBroadcast}
            className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            <Send className="w-4 h-4 fill-current" />
            <span>Send WhatsApp Group Broadcast</span>
          </button>
        </div>
      </div>
    </div>
  );
};
