import React, { useState } from 'react';
import { Plane, Luggage, Search, CheckCircle2, Clock, ShieldCheck, MapPin, User, X } from 'lucide-react';
import { MasterBooking } from '../types/booking';

interface PilgrimTrackingHubProps {
  bookings: MasterBooking[];
  language?: string;
}

export interface FlightTrackingRecord {
  id: string;
  bookingRef: string;
  pilgrimName: string;
  airline: string;
  flightNumber: string;
  arrivalAirport: 'JED (Jeddah)' | 'MED (Madinah)';
  arrivalTime: string;
  luggageTag: string;
  busSeat: string;
  status: 'Arrived' | 'In Flight' | 'Scheduled' | 'Dispatched to Hotel';
}

const INITIAL_TRACKING_RECORDS: FlightTrackingRecord[] = [
  {
    id: 'TRK-901',
    bookingRef: 'NS-9401',
    pilgrimName: 'Dr. Tariq Mahmood',
    airline: 'Saudia Airlines',
    flightNumber: 'SV-734 (LHE -> JED)',
    arrivalAirport: 'JED (Jeddah)',
    arrivalTime: '2026-11-10 14:30 AST',
    luggageTag: 'SV-BAG-88214',
    busSeat: 'VIP Bus Seat #04',
    status: 'Scheduled',
  },
  {
    id: 'TRK-902',
    bookingRef: 'NS-9402',
    pilgrimName: 'Muhammad Al-Farsi',
    airline: 'Emirates',
    flightNumber: 'EK-803 (DXB -> MED)',
    arrivalAirport: 'MED (Madinah)',
    arrivalTime: '2026-11-11 18:45 AST',
    luggageTag: 'EK-BAG-44109',
    busSeat: 'GMC Yukon Row 2',
    status: 'In Flight',
  },
  {
    id: 'TRK-903',
    bookingRef: 'NS-9403',
    pilgrimName: 'Ayesha Siddiqua',
    airline: 'Qatar Airways',
    flightNumber: 'QR-1164 (DOH -> JED)',
    arrivalAirport: 'JED (Jeddah)',
    arrivalTime: '2026-11-09 22:15 AST',
    luggageTag: 'QR-BAG-99201',
    busSeat: 'Coaster Seat #12',
    status: 'Arrived',
  },
];

export const PilgrimTrackingHub: React.FC<PilgrimTrackingHubProps> = ({
  bookings,
  language = 'en',
}) => {
  const [records, setRecords] = useState<FlightTrackingRecord[]>(() => {
    try {
      const saved = localStorage.getItem('najmat_safar_flight_tracking_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_TRACKING_RECORDS;
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [activeRecord, setActiveRecord] = useState<FlightTrackingRecord | null>(null);

  const filteredRecords = records.filter(
    (r) =>
      r.pilgrimName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.flightNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.luggageTag.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.bookingRef.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const updateStatus = (id: string, newStatus: FlightTrackingRecord['status']) => {
    const updated = records.map((r) => (r.id === id ? { ...r, status: newStatus } : r));
    setRecords(updated);
    try {
      localStorage.setItem('najmat_safar_flight_tracking_v1', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl">
            <Plane className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              Pilgrim Flight & Luggage Tracking Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Monitor incoming pilgrim flights at JED and MED airports, luggage tag dispatch, and VIP bus seat assignments.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search flight, pilgrim, or luggage tag..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 shadow-inner"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Total Tracked Flights</span>
          <p className="text-2xl font-extrabold text-white font-display">{records.length}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Arrived & Dispatched</span>
          <p className="text-2xl font-extrabold text-emerald-400 font-display">
            {records.filter((r) => r.status === 'Arrived' || r.status === 'Dispatched to Hotel').length}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Airports Covered</span>
          <p className="text-2xl font-extrabold text-[#d4af37] font-display">JED & MED</p>
        </div>
      </div>

      {/* Tracking Table */}
      <div className="rounded-2xl border border-[#1b3469] bg-[#091533] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0c1a3b] border-b border-[#1b3469] text-slate-300 font-semibold tracking-wider uppercase text-[11px]">
                <th className="py-3.5 px-4 whitespace-nowrap">Booking Ref</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Pilgrim Name</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Flight Details</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Arrival Airport</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Luggage Tag</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Bus Seat</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152a55] text-slate-200">
              {filteredRecords.map((r) => (
                <tr key={r.id} className="hover:bg-[#0d1f47] transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#d4af37]">{r.bookingRef}</td>
                  <td className="py-3.5 px-4 font-bold text-white">{r.pilgrimName}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-300">
                    <div>{r.airline}</div>
                    <span className="text-[10px] text-slate-400">{r.flightNumber}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-blue-900/40 border border-blue-500/30 text-blue-300 font-bold text-[10px]">
                      {r.arrivalAirport}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-emerald-400 font-bold">{r.luggageTag}</td>
                  <td className="py-3.5 px-4 font-mono text-[#f3e5ab]">{r.busSeat}</td>
                  <td className="py-3.5 px-4">
                    <select
                      value={r.status}
                      onChange={(e) => updateStatus(r.id, e.target.value as FlightTrackingRecord['status'])}
                      className={`text-[11px] font-bold px-2 py-1 rounded border bg-[#08122c] cursor-pointer ${
                        r.status === 'Arrived'
                          ? 'text-emerald-400 border-emerald-500/40'
                          : r.status === 'In Flight'
                          ? 'text-amber-300 border-amber-500/40'
                          : 'text-blue-300 border-blue-500/40'
                      }`}
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="In Flight">In Flight</option>
                      <option value="Arrived">Arrived</option>
                      <option value="Dispatched to Hotel">Dispatched to Hotel</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveRecord(r)}
                      className="px-2.5 py-1 rounded-lg bg-[#142854] hover:bg-[#1f3d7d] text-[#d4af37] font-bold text-xs border border-[#2b4c91] transition-colors"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {activeRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setActiveRecord(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-extrabold text-white font-display">
              Flight & Luggage Dispatch Pass
            </h3>
            <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-2 text-xs text-slate-300 font-mono">
              <div>Pilgrim: <strong className="text-white">{activeRecord.pilgrimName}</strong></div>
              <div>Booking Ref: <strong className="text-[#d4af37]">{activeRecord.bookingRef}</strong></div>
              <div>Flight: <strong>{activeRecord.flightNumber}</strong></div>
              <div>Arrival Time: <strong>{activeRecord.arrivalTime}</strong></div>
              <div>Luggage Tag: <strong className="text-emerald-400">{activeRecord.luggageTag}</strong></div>
              <div>Bus Seat: <strong className="text-amber-300">{activeRecord.busSeat}</strong></div>
              <div>Status: <strong className="text-blue-400">{activeRecord.status}</strong></div>
            </div>
            <button
              type="button"
              onClick={() => setActiveRecord(null)}
              className="w-full py-2.5 rounded-xl bg-[#d4af37] text-slate-950 font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
