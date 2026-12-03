export const COMPANY_NAME = 'Najmat Safar Service Company';
export const COMPANY_NAME_AR = 'شركة نجمة سفر للخدمات';
export const COMPANY_LOGO = '/assets/aistudio/official_company_banner.png';

// Primary Reservations Manager & Direct Contact
export const CONTACT_PERSON = 'M Sheraz Ahmad';
export const CONTACT_ROLE = 'Reservations Manager';
export const CONTACT_PHONE = '+966 51 056 4438';
export const CONTACT_PHONE_DIGITS = '966510564438';
export const CONTACT_WHATSAPP = '+92 329 4457498';
export const CONTACT_WHATSAPP_DIGITS = '923294457498';
export const WHATSAPP_HOTLINE = '+92 329 4457498';
export const WHATSAPP_HOTLINE_DIGITS = '923294457498';
export const CONTACT_EMAIL = 'Reservations@najmatsafar.com';

// Reservations Department Details
export const RESERVATIONS_MANAGER_NAME = 'M Sheraz Ahmad';
export const RESERVATIONS_MANAGER_ROLE = 'Reservations Manager';
export const RESERVATIONS_MANAGER_PHONE = '+966 51 056 4438';
export const RESERVATIONS_MANAGER_PHONE_DIGITS = '966510564438';
export const RESERVATIONS_MANAGER_WHATSAPP = '+92 329 4457498';
export const RESERVATIONS_MANAGER_WHATSAPP_DIGITS = '923294457498';
export const RESERVATIONS_MANAGER_EMAIL = 'Reservations@najmatsafar.com';

// Operations & B2B Coordination
export const OPERATIONS_PERSON = 'Saad Saddique';
export const OPERATIONS_ROLE = 'Head of Operations & B2B';
export const OPERATIONS_PHONE = '+966597076775';
export const OPERATIONS_EMAIL = 'Saad@najmatsafar.com';

export const OFFICE_LOCATION = 'Makkah Al-Mukarramah, Kingdom of Saudi Arabia (Al-Aziziyah / Ibrahim Al-Khalil Road)';

export function createWhatsAppUrl(message: string, phoneDigits: string = WHATSAPP_HOTLINE_DIGITS): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${phoneDigits}?text=${encoded}`;
}

import { convertSar, getActiveCurrency, CurrencyCode } from '../components/CurrencyConverterWidget';

export function createReservationsWhatsAppUrl(message: string): string {
  return createWhatsAppUrl(message, WHATSAPP_HOTLINE_DIGITS);
}

export function formatSar(amount: number, currencyOverride?: CurrencyCode): string {
  const cur = currencyOverride || getActiveCurrency();
  return convertSar(amount, cur);
}

export function generateGenericWhatsAppMessage(userRole: 'customer' | 'agent' = 'customer'): string {
  if (userRole === 'agent') {
    return `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar Service Company - شركة نجمة سفر للخدمات)* 🌟\n` +
      `I am reaching out via the *B2B Travel Agent Portal* regarding wholesale rates & partnerships for Umrah, Makkah/Madinah Hotels, Transport and Saudi Visas.\n\n` +
      `• *Agency:* [Enter Agency Name]\n` +
      `• *Agent Name:* [Your Name]\n` +
      `• *Inquiry:* B2B Contract Rates / Group Booking Inquiry\n\n` +
      `Head Office: Makkah Al-Mukarramah, KSA.\nPlease connect with me. Shukran!`;
  }
  return `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar Service Company - شركة نجمة سفر للخدمات)* 🌟\n` +
    `I am visiting your website and would like assistance with Hotel Reservations, Umrah Packages, Visas or Saudi Transport.\n\n` +
    `• *Inquiry:* Booking & Hotel Rates Assistance\n\n` +
    `Head Office: Makkah Al-Mukarramah, KSA.\nPlease share details and availability. Shukran!`;
}

export function generateBookingLogWhatsAppMessage(booking: {
  id: string;
  category: string;
  clientName: string;
  whatsappNumber: string;
  summary: string;
  estimatedPriceSar: number;
  portalType: string;
}): string {
  return `*NAJMAT SAFAR Services Company (شركة نجمة سفر للخدمات)*\n` +
    `*Booking Reference #${booking.id}*\n` +
    `Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager),\n\n` +
    `• *Type:* ${booking.category.toUpperCase()} (${booking.portalType === 'agent' ? 'B2B Agent Booking' : 'Direct Customer'})\n` +
    `• *Client Name:* ${booking.clientName}\n` +
    `• *Contact:* ${booking.whatsappNumber}\n` +
    `• *Details:* ${booking.summary}\n` +
    `• *Est. Total:* SAR ${booking.estimatedPriceSar.toLocaleString()}\n` +
    `• *Head Office:* Makkah Al-Mukarramah, KSA\n\n` +
    `Please check and share voucher confirmation and invoice. Barakallahu Feekum!`;
}

export function generateHotelReservationWhatsAppMessage(details: {
  hotelName: string;
  city: string;
  roomCount: number;
  nightsCount: number;
  checkInDate: string;
  checkOutDate: string;
  mealPlan?: string;
  clientName?: string;
  userRole?: 'customer' | 'agent';
}): string {
  return `*NAJMAT SAFAR Services Company (شركة نجمة سفر للخدمات)*\n` +
    `*Attention: Brother M Sheraz Ahmad (Reservations Manager)* 🏨\n\n` +
    `Assalam-o-Alaikum,\nI would like to lock reservations for:\n` +
    `• *Hotel:* ${details.hotelName} (${details.city})\n` +
    `• *Stay:* ${details.checkInDate} to ${details.checkOutDate} (${details.nightsCount} Nights)\n` +
    `• *Rooms:* ${details.roomCount} Rooms (${details.mealPlan || 'Bed & Breakfast'})\n` +
    `• *Client / Agent:* ${details.clientName || 'Valued Guest'} (${details.userRole === 'agent' ? 'B2B Partner Rate' : 'Direct Booking'})\n\n` +
    `Head Office: Makkah Al-Mukarramah, KSA.\nPlease confirm availability and lock the official hotel voucher. Shukran!`;
}

export function generateMasterLogSummaryWhatsAppMessage(bookings: Array<{
  id: string;
  category: string;
  clientName: string;
  whatsappNumber: string;
  summary: string;
  estimatedPriceSar: number;
  status: string;
  portalType: string;
}>): string {
  const totalSar = bookings.reduce((sum, b) => sum + (b.estimatedPriceSar || 0), 0);
  const count = bookings.length;
  
  let msg = `*📋 NAJMAT SAFAR SERVICE COMPANY (شركة نجمة سفر للخدمات)*\n` +
    `*MASTER BOOKINGS LOG EXPORT*\n` +
    `*Attention: Brother M Sheraz Ahmad (Reservations Manager)*\n` +
    `*WhatsApp Hotline: ${WHATSAPP_HOTLINE}*\n\n` +
    `Total Active Bookings: *${count}* | Total Volume: *SAR ${totalSar.toLocaleString()}*\n` +
    `━━━━━━━━━━━━━━━━━━━━\n\n`;

  bookings.slice(0, 10).forEach((b, idx) => {
    msg += `*${idx + 1}. [${b.id}] ${b.category.toUpperCase()}* (${b.status.toUpperCase()})\n` +
      `• Guest: ${b.clientName} (${b.whatsappNumber})\n` +
      `• Channel: ${b.portalType === 'agent' ? 'B2B Travel Agent' : 'Direct Customer'}\n` +
      `• Details: ${b.summary}\n` +
      `• Total: SAR ${b.estimatedPriceSar.toLocaleString()}\n\n`;
  });

  if (count > 10) {
    msg += `... and ${count - 10} more bookings logged in system.\n\n`;
  }

  msg += `📍 *Head Office:* Makkah Al-Mukarramah, KSA\n` +
    `Kindly inspect availability and send voucher confirmations. Shukran!`;

  return msg;
}
