import React, { useState } from 'react';
import { Hotel, Users, Plus } from 'lucide-react';
import { MasterBooking } from '../types/booking';

interface RoomAssignment {
  roomId: string;
  roomType: 'Double' | 'Triple' | 'Quad' | 'Quint' | 'Hexa' | 'Suite';
  hotelName: string;
  assignedPilgrims: string[];
}

const INITIAL_ROOMS: RoomAssignment[] = [
  {
    roomId: 'RM-101',
    roomType: 'Quad',
    hotelName: 'Fairmont Makkah Clock Royal Tower',
    assignedPilgrims: ['Dr. Tariq Mahmood', 'Mrs. Tariq Mahmood', 'Ahmed Tariq', 'Fatima Tariq'],
  },
  {
    roomId: 'RM-102',
    roomType: 'Triple',
    hotelName: 'The Oberoi, Madina',
    assignedPilgrims: ['Muhammad Al-Farsi', 'Omar Al-Farsi', 'Zaid Al-Farsi'],
  },
];

export const GroupRoomingMatrix: React.FC<{ bookings: MasterBooking[]; language?: string }> = ({
  bookings,
  language = 'en',
}) => {
  const [rooms, setRooms] = useState<RoomAssignment[]>(() => {
    try {
      const saved = localStorage.getItem('najmat_safar_rooming_matrix_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_ROOMS;
  });

  const [newRoomType, setNewRoomType] = useState<RoomAssignment['roomType']>('Double');
  const [newHotel, setNewHotel] = useState('Fairmont Makkah Clock Royal Tower');
  const [newPilgrim, setNewPilgrim] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const addRoom = () => {
    const r: RoomAssignment = {
      roomId: `RM-${Math.floor(100 + Math.random() * 900)}`,
      roomType: newRoomType,
      hotelName: newHotel,
      assignedPilgrims: [],
    };
    const updated = [...rooms, r];
    setRooms(updated);
    try {
      localStorage.setItem('najmat_safar_rooming_matrix_v1', JSON.stringify(updated));
    } catch {}
  };

  const addPilgrimToRoom = (roomId: string, pilgrimName: string) => {
    if (!pilgrimName.trim()) return;
    const updated = rooms.map((r) =>
      r.roomId === roomId ? { ...r, assignedPilgrims: [...r.assignedPilgrims, pilgrimName.trim()] } : r
    );
    setRooms(updated);
    setNewPilgrim('');
    try {
      localStorage.setItem('najmat_safar_rooming_matrix_v1', JSON.stringify(updated));
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-xl">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
              Umrah Group Rooming & Bed Allocation Matrix
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Manage tour group bed allocations across Double, Triple, Quad, Quint, and Hexa rooms for Makkah & Madinah hotels.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={newRoomType}
            onChange={(e) => setNewRoomType(e.target.value as any)}
            className="bg-[#0d1e44] border border-[#223e78] rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="Double">Double Room</option>
            <option value="Triple">Triple Room</option>
            <option value="Quad">Quad Room</option>
            <option value="Quint">Quint Room</option>
            <option value="Hexa">Hexa Room</option>
            <option value="Suite">VIP Suite</option>
          </select>
          <button
            type="button"
            onClick={addRoom}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-bold text-xs shadow-lg cursor-pointer hover:brightness-110"
          >
            <Plus className="w-4 h-4" />
            <span>Add Room Block</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room.roomId} className="p-5 rounded-2xl bg-[#091533] border border-[#1b3469] space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1b3469]">
              <div>
                <span className="font-mono font-bold text-[#d4af37] text-xs">{room.roomId}</span>
                <h3 className="font-extrabold text-white text-sm font-display mt-0.5">{room.roomType} Room</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#142956] text-amber-300 border border-[#2a4d96]">
                {room.assignedPilgrims.length} Guests
              </span>
            </div>

            <p className="text-xs text-slate-300 font-semibold flex items-center gap-1.5">
              <Hotel className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>{room.hotelName}</span>
            </p>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400">Assigned Pilgrims:</span>
              <ul className="space-y-1">
                {room.assignedPilgrims.map((p, idx) => (
                  <li key={idx} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#0d1c3d] text-white">
                    <span>{idx + 1}. {p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#1b3469]">
              <input
                type="text"
                placeholder="Enter pilgrim name..."
                value={selectedRoomId === room.roomId ? newPilgrim : ''}
                onChange={(e) => {
                  setSelectedRoomId(room.roomId);
                  setNewPilgrim(e.target.value);
                }}
                className="flex-1 bg-[#0d1e44] border border-[#223e78] rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500"
              />
              <button
                type="button"
                onClick={() => addPilgrimToRoom(room.roomId, newPilgrim)}
                className="px-3 py-1.5 rounded-lg bg-[#d4af37] text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110"
              >
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
