import React, { useState } from 'react';
import { ShieldAlert, Phone, AlertTriangle, HeartPulse, Building2, MessageCircle, CheckCircle2, X } from 'lucide-react';
import { createWhatsAppUrl, WHATSAPP_HOTLINE_DIGITS, RESERVATIONS_MANAGER_NAME, RESERVATIONS_MANAGER_PHONE } from '../utils/whatsapp';

export const PilgrimEmergencySos: React.FC<{ language?: string }> = ({ language = 'en' }) => {
  const [sosSent, setSosSent] = useState(false);
  const [sosDetails, setSosDetails] = useState({
    pilgrimName: '',
    location: 'Makkah Clock Tower / Haram Precinct',
    emergencyType: 'Medical Assistance Required',
    phone: '',
  });

  const handleSendSos = (e: React.FormEvent) => {
    e.preventDefault();
    setSosSent(true);
    const msg = `🚨 *URGENT PILGRIM EMERGENCY SOS* 🚨\n` +
      `• *Name:* ${sosDetails.pilgrimName || 'Pilgrim'}\n` +
      `• *Location:* ${sosDetails.location}\n` +
      `• *Issue:* ${sosDetails.emergencyType}\n` +
      `• *Contact:* ${sosDetails.phone || 'N/A'}\n\n` +
      `Please dispatch immediate on-ground support from Najmat Safar Operations!`;
    const url = createWhatsAppUrl(msg, WHATSAPP_HOTLINE_DIGITS);
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-950 via-[#1a080c] to-[#091533] border-2 border-rose-600 shadow-2xl space-y-6 text-white">
        <div className="flex items-center gap-4 pb-4 border-b border-rose-800/60">
          <div className="p-3.5 rounded-2xl bg-rose-600 text-white shadow-xl animate-pulse">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
              Pilgrim Health & Emergency SOS Dispatch Desk
            </h1>
            <p className="text-xs sm:text-sm text-rose-200">
              Immediate medical dispatch, lost pilgrim rescue, and 24/7 emergency coordination in Makkah & Madinah.
            </p>
          </div>
        </div>

        <form onSubmit={handleSendSos} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-rose-300">Pilgrim / Group Leader Name:</label>
              <input
                type="text"
                required
                placeholder="Enter pilgrim full name..."
                value={sosDetails.pilgrimName}
                onChange={(e) => setSosDetails({ ...sosDetails, pilgrimName: e.target.value })}
                className="w-full bg-[#0a1224] border border-rose-800/60 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-rose-300">Contact Mobile / WhatsApp:</label>
              <input
                type="text"
                required
                placeholder="+966 ... or +92 ..."
                value={sosDetails.phone}
                onChange={(e) => setSosDetails({ ...sosDetails, phone: e.target.value })}
                className="w-full bg-[#0a1224] border border-rose-800/60 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-rose-300">Current Holy Site Location:</label>
              <select
                value={sosDetails.location}
                onChange={(e) => setSosDetails({ ...sosDetails, location: e.target.value })}
                className="w-full bg-[#0a1224] border border-rose-800/60 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="Al-Masjid Al-Haram (Makkah)">Al-Masjid Al-Haram (Makkah)</option>
                <option value="Al-Masjid An-Nabawi (Madinah)">Al-Masjid An-Nabawi (Madinah)</option>
                <option value="Makkah Hotel / Aziziyah">Makkah Hotel / Aziziyah</option>
                <option value="King Abdulaziz Airport Jeddah (JED)">King Abdulaziz Airport Jeddah (JED)</option>
                <option value="Haramain High-Speed Train">Haramain High-Speed Train</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-rose-300">Emergency Type:</label>
              <select
                value={sosDetails.emergencyType}
                onChange={(e) => setSosDetails({ ...sosDetails, emergencyType: e.target.value })}
                className="w-full bg-[#0a1224] border border-rose-800/60 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="Medical Assistance Required">Medical Assistance / Ambulance</option>
                <option value="Lost Pilgrim / separated from group">Lost Pilgrim / Separated from Group</option>
                <option value="Transport / Airport Transfer Breakdown">Transport / Airport Transfer Breakdown</option>
                <option value="Passport / Visa Document Loss">Passport / Document Loss</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-2xl transition-all cursor-pointer border border-rose-400/40"
            >
              <HeartPulse className="w-5 h-5 animate-bounce" />
              <span>TRIGGER URGENT EMERGENCY SOS ALERT</span>
            </button>
          </div>
        </form>

        {sosSent && (
          <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-200 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <strong className="text-white block font-display">SOS Alert Transmitted!</strong>
              Your emergency dispatch request was successfully sent to Brother {RESERVATIONS_MANAGER_NAME} ({RESERVATIONS_MANAGER_PHONE}) and on-ground rescue coordinators.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
