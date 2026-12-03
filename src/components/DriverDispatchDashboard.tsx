import React, { useState } from 'react';
import { Car, UserCheck, Phone, CheckCircle2, Clock, MapPin, Search, Navigation, ShieldCheck } from 'lucide-react';
import { MasterBooking } from '../types/booking';
import { createWhatsAppUrl } from '../utils/whatsapp';

interface DriverDispatchDashboardProps {
  bookings: MasterBooking[];
  language?: string;
}

export interface DispatchTask {
  id: string;
  driverName: string;
  vehicleNo: string;
  clientName: string;
  route: string;
  scheduledTime: string;
  status: 'Assigned' | 'En Route' | 'Picked Up' | 'Completed';
  whatsapp: string;
}

const INITIAL_TASKS: DispatchTask[] = [
  {
    id: 'TSK-101',
    driverName: 'Saad Saddique (Head of Ops)',
    vehicleNo: 'GMC Yukon XL (KSA-8821)',
    clientName: 'Dr. Tariq Mahmood',
    route: 'JED Airport Arrival -> Fairmont Makkah',
    scheduledTime: '2026-11-10 14:30 AST',
    status: 'Assigned',
    whatsapp: '966597076775',
  },
  {
    id: 'TSK-102',
    driverName: 'Ibrahim Al-Harbi',
    vehicleNo: 'VIP HiAce Van (KSA-5502)',
    clientName: 'Muhammad Al-Farsi',
    route: 'MED Airport Arrival -> The Oberoi Madinah',
    scheduledTime: '2026-11-11 18:45 AST',
    status: 'En Route',
    whatsapp: '966510564438',
  },
];

export const DriverDispatchDashboard: React.FC<DriverDispatchDashboardProps> = ({
  bookings,
  language = 'en',
}) => {
  const [tasks, setTasks] = useState<DispatchTask[]>(() => {
    try {
      const saved = localStorage.getItem('najmat_safar_driver_dispatch_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_TASKS;
  });

  const [searchTerm, setSearchTerm] = useState('');

  const updateTaskStatus = (id: string, newStatus: DispatchTask['status']) => {
    const updated = tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t));
    setTasks(updated);
    try {
      localStorage.setItem('najmat_safar_driver_dispatch_v1', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const filteredTasks = tasks.filter(
    (t) =>
      t.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.route.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl">
            <Car className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              Field Driver & Chauffeur Dispatch Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Manage airport pickup assignments, vehicle fleet dispatch, and live transfer status updates.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search driver, client, or route..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Total Dispatch Tasks</span>
          <p className="text-2xl font-extrabold text-white font-display">{tasks.length}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Completed Transfers</span>
          <p className="text-2xl font-extrabold text-emerald-400 font-display">
            {tasks.filter((t) => t.status === 'Completed').length}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Head of Operations</span>
          <p className="text-sm font-bold text-white mt-1">Saad Saddique</p>
          <span className="text-[11px] font-mono text-[#d4af37]">+966 59 707 6775</span>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="rounded-2xl border border-[#1b3469] bg-[#091533] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0c1a3b] border-b border-[#1b3469] text-slate-300 font-semibold tracking-wider uppercase text-[11px]">
                <th className="py-3.5 px-4 whitespace-nowrap">Task ID</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Driver & Vehicle</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Client Name</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Transfer Route</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Scheduled Time</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">WhatsApp Client</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152a55] text-slate-200">
              {filteredTasks.map((t) => {
                const waUrl = createWhatsAppUrl(
                  `Assalam-o-Alaikum ${t.clientName}, this is your assigned driver ${t.driverName} (${t.vehicleNo}) from Najmat Safar Service Company. We are coordinating your transfer for: ${t.route}.`,
                  t.whatsapp
                );
                return (
                  <tr key={t.id} className="hover:bg-[#0d1f47] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#d4af37]">{t.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{t.driverName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{t.vehicleNo}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">{t.clientName}</td>
                    <td className="py-3.5 px-4 text-slate-300">{t.route}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">{t.scheduledTime}</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={t.status}
                        onChange={(e) => updateTaskStatus(t.id, e.target.value as DispatchTask['status'])}
                        className={`text-[11px] font-bold px-2 py-1 rounded border bg-[#08122c] cursor-pointer ${
                          t.status === 'Completed'
                            ? 'text-emerald-400 border-emerald-500/40'
                            : t.status === 'En Route'
                            ? 'text-amber-300 border-amber-500/40'
                            : 'text-blue-300 border-blue-500/40'
                        }`}
                      >
                        <option value="Assigned">Assigned</option>
                        <option value="En Route">En Route</option>
                        <option value="Picked Up">Picked Up</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-700/80 hover:bg-emerald-600 text-white font-bold text-[11px] transition-colors border border-emerald-500/30"
                      >
                        <Phone className="w-3 h-3 fill-current" />
                        <span>Chat</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
