import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeScanner } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import {
  TableProperties,
  Search,
  Download,
  MessageCircle,
  Eye,
  CheckCircle2,
  Clock,
  Filter,
  RefreshCw,
  Building2,
  User,
  X,
  Printer,
  ChevronRight,
  FileText,
  Hotel,
  Car,
  Compass,
  QrCode,
  Camera,
  Upload,
  Scan,
} from 'lucide-react';
import { BookingCategory, BookingStatus, MasterBooking, UserMode } from '../types/booking';
import {
  COMPANY_NAME,
  COMPANY_NAME_AR,
  COMPANY_LOGO,
  OFFICE_LOCATION,
  CONTACT_PERSON,
  CONTACT_PHONE,
  CONTACT_WHATSAPP,
  WHATSAPP_HOTLINE,
  RESERVATIONS_MANAGER_NAME,
  RESERVATIONS_MANAGER_ROLE,
  RESERVATIONS_MANAGER_PHONE,
  RESERVATIONS_MANAGER_EMAIL,
  createWhatsAppUrl,
  createReservationsWhatsAppUrl,
  formatSar,
  generateBookingLogWhatsAppMessage,
  generateMasterLogSummaryWhatsAppMessage,
} from '../utils/whatsapp';
import {
  downloadBlobFile,
  downloadCsvContent,
  sanitizePdfText,
  saveJsPdfDocument,
} from '../utils/fileDownload';

interface BookingsMasterLogProps {
  bookings: MasterBooking[];
  onUpdateStatus: (id: string, newStatus: BookingStatus) => void;
  onResetData: () => void;
}

export const BookingsMasterLog: React.FC<BookingsMasterLogProps> = ({
  bookings,
  onUpdateStatus,
  onResetData,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [activeModalBooking, setActiveModalBooking] = useState<MasterBooking | null>(null);
  const [activeQrBooking, setActiveQrBooking] = useState<MasterBooking | null>(null);
  const [highlightedBookingId, setHighlightedBookingId] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerMode, setScannerMode] = useState<'camera' | 'simulate' | 'upload'>('simulate');
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (isScannerOpen && scannerMode === 'camera') {
      const timer = setTimeout(() => {
        try {
          const html5QrCode = new Html5Qrcode('reader-qr-container');
          scannerRef.current = html5QrCode;
          html5QrCode
            .start(
              { facingMode: 'environment' },
              { fps: 10, qrbox: { width: 250, height: 250 } },
              (decodedText) => {
                handleDetectedCode(decodedText);
              },
              (errorMessage) => {
                // ignore scan frame errors
              }
            )
            .catch((err) => {
              console.error('Camera start error:', err);
              setScanError('Unable to access camera. Please use Quick Presets or Image Upload.');
            });
        } catch (err) {
          console.error('Scanner init error:', err);
          setScanError('Camera initialization failed.');
        }
      }, 300);
      return () => {
        clearTimeout(timer);
        if (scannerRef.current && scannerRef.current.isScanning) {
          scannerRef.current.stop().catch(() => {});
        }
      };
    } else {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    }
  }, [isScannerOpen, scannerMode]);

  const handleDetectedCode = (code: string) => {
    const cleanedCode = code.trim();
    const matched = bookings.find(
      (b) => b.id.toLowerCase() === cleanedCode.toLowerCase() || cleanedCode.includes(b.id)
    );
    if (matched) {
      setScanResult(matched.id);
      setScanError(null);
      setIsScannerOpen(false);
      setHighlightedBookingId(matched.id);
      setActiveModalBooking(matched);
      // Auto-update status to confirmed if pending
      if (matched.status === 'Pending' || matched.status === 'Under Review') {
        onUpdateStatus(matched.id, 'Confirmed');
      }
      setTimeout(() => {
        setHighlightedBookingId((curr) => (curr === matched.id ? null : curr));
      }, 6000);
    } else {
      setScanError(`Scanned code "${cleanedCode}" did not match any active booking record.`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const html5QrCode = new Html5Qrcode('reader-qr-container');
    html5QrCode
      .scanFile(file, true)
      .then((decodedText) => {
        handleDetectedCode(decodedText);
      })
      .catch((err) => {
        console.error('Error scanning file:', err);
        setScanError('Could not read QR code from image file. Try another image or Quick Presets.');
      });
  };

  const handleExportQrPng = (booking: MasterBooking) => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 450;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#060e22';
    ctx.fillRect(0, 0, canvas.width, 70);

    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Najmat Safar Service Company', 20, 30);

    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.fillText(`Official Booking QR: ${booking.id}`, 20, 52);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(50, 90, 300, 300);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.strokeRect(50, 90, 300, 300);

    ctx.fillStyle = '#000000';
    ctx.fillRect(70, 110, 60, 60);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(80, 120, 40, 40);
    ctx.fillStyle = '#000000';
    ctx.fillRect(90, 130, 20, 20);

    ctx.fillRect(270, 110, 60, 60);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(280, 120, 40, 40);
    ctx.fillStyle = '#000000';
    ctx.fillRect(290, 130, 20, 20);

    ctx.fillRect(70, 310, 60, 60);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(80, 320, 40, 40);
    ctx.fillStyle = '#000000';
    ctx.fillRect(90, 330, 20, 20);

    ctx.fillStyle = '#060e22';
    booking.id.split('').forEach((char, idx) => {
      const code = char.charCodeAt(0);
      const px = 150 + ((code * (idx + 7)) % 100);
      const py = 180 + ((code * 13) % 100);
      ctx.fillRect(px, py, 14, 14);
    });

    const seed = booking.id.length;
    for (let i = 0; i < 25; i++) {
      const rx = 140 + ((i * 37 * seed) % 130);
      const py = 150 + ((i * 23 * seed) % 150);
      ctx.fillRect(rx, py, 10, 10);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`Client: ${booking.clientName}`, 55, 415);
    ctx.font = '11px monospace';
    ctx.fillStyle = '#64748b';
    ctx.fillText(`Amount: ${formatSar(booking.estimatedPriceSar)} | ${booking.category.toUpperCase()}`, 55, 432);

    canvas.toBlob((blob) => {
      if (blob) {
        downloadBlobFile(blob, `Booking_QR_${booking.id}.png`);
      }
    }, 'image/png');
  };

  const handleExportPdf = (booking: MasterBooking) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Header Banner
      doc.setFillColor(6, 14, 34);
      doc.rect(0, 0, 210, 45, 'F');

      doc.setTextColor(212, 175, 55);
      doc.setFontSize(16);
      doc.text(COMPANY_NAME, 15, 16);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('Makkah Al-Mukarramah, KSA - Official Booking Record & Voucher', 15, 24);
      doc.text(`Head Office: ${sanitizePdfText(OFFICE_LOCATION)}`, 15, 31);
      doc.text(`Reservations: ${sanitizePdfText(RESERVATIONS_MANAGER_NAME)} (${RESERVATIONS_MANAGER_PHONE}) | Hotline: ${WHATSAPP_HOTLINE}`, 15, 38);

      let y = 55;
      doc.setTextColor(6, 14, 34);
      doc.setFontSize(14);
      doc.text(`Booking Reference: #${sanitizePdfText(booking.id)}`, 15, y);
      y += 8;

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`Logged Date: ${sanitizePdfText(booking.createdAt)}   |   Status: ${booking.status.toUpperCase()}   |   Channel: ${booking.portalType === 'agent' ? 'B2B Travel Agent' : 'Direct Customer'}`, 15, y);
      y += 10;

      // Client & Agency details box
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(15, y, 180, 22, 3, 3, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text(`Client Name: ${sanitizePdfText(booking.clientName)}`, 20, y + 7);
      doc.text(`WhatsApp: ${sanitizePdfText(booking.whatsappNumber)}`, 20, y + 15);
      if (booking.agentAgencyName) {
        doc.text(`Agency: ${sanitizePdfText(booking.agentAgencyName)} (Code: ${sanitizePdfText(booking.agentCode || 'N/A')})`, 110, y + 15);
      }
      y += 30;

      // Service Specifications
      doc.setTextColor(212, 175, 55);
      doc.setFontSize(12);
      doc.text('Service Specifications & Summary', 15, y);
      y += 7;

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.text(sanitizePdfText(booking.summary), 15, y, { maxWidth: 180 });
      y += 15;

      // Category specific details
      if (booking.visaDetails) {
        doc.text(`Visa Type: ${sanitizePdfText(booking.visaDetails.visaType)} | Nationality: ${sanitizePdfText(booking.visaDetails.nationality)}`, 15, y);
        y += 6;
        doc.text(`Passport: ${sanitizePdfText(booking.visaDetails.passportNumber)} | Applicants: ${booking.visaDetails.applicantsCount} Pax`, 15, y);
        y += 6;
      }
      if (booking.hotelDetails) {
        doc.text(`Hotel City & Tier: ${sanitizePdfText(booking.hotelDetails.city)} (${sanitizePdfText(booking.hotelDetails.classTier)})`, 15, y);
        y += 6;
        doc.text(`Duration: ${booking.hotelDetails.nightsCount} Nights (${booking.hotelDetails.checkInDate} to ${booking.hotelDetails.checkOutDate})`, 15, y);
        y += 6;
        doc.text(`Rooms: ${booking.hotelDetails.roomCount} | Meal Plan: ${sanitizePdfText(booking.hotelDetails.mealPlan)}`, 15, y);
        y += 6;
      }
      if (booking.transportDetails) {
        doc.text(`Pickup: ${sanitizePdfText(booking.transportDetails.pickupLocation)} -> Destination: ${sanitizePdfText(booking.transportDetails.dropoffDestination)}`, 15, y);
        y += 6;
        doc.text(`Travel Date: ${booking.transportDetails.travelDate} at ${booking.transportDetails.travelTime} (${booking.transportDetails.passengersCount} Pax)`, 15, y);
        y += 6;
      }
      if (booking.tourDetails) {
        doc.text(`Tour Date: ${booking.tourDetails.tourDate} | Group Size: ${booking.tourDetails.groupSize} Pax`, 15, y);
        y += 6;
        doc.text(`Guide Language: ${sanitizePdfText(booking.tourDetails.guideLanguage)} | Pickup: ${sanitizePdfText(booking.tourDetails.hotelPickupLocation)}`, 15, y);
        y += 6;
      }
      if (booking.specialNotes) {
        y += 4;
        doc.text(`Special Notes: ${sanitizePdfText(booking.specialNotes)}`, 15, y, { maxWidth: 180 });
        y += 8;
      }

      y += 10;
      // Total Price Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(212, 175, 55);
      doc.roundedRect(15, y, 180, 16, 2, 2, 'FD');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text('Calculated Total Booking Amount:', 20, y + 10);
      doc.setTextColor(212, 175, 55);
      doc.setFontSize(14);
      doc.text(formatSar(booking.estimatedPriceSar), 135, y + 11);

      y += 25;
      // Signatories
      doc.setTextColor(100, 116, 139);
      doc.setFontSize(9);
      doc.text(`Authorized by Reservations Desk: ${sanitizePdfText(RESERVATIONS_MANAGER_NAME)} (${RESERVATIONS_MANAGER_PHONE})`, 15, y);
      doc.text('Operations Desk: Saad Saddique (+966 59 707 6775) - Makkah Al-Mukarramah KSA', 15, y + 5);

      saveJsPdfDocument(doc, `NajmatSafar_Booking_${booking.id}.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
    }
  };

  // Filtered rows
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchSearch =
        !searchTerm ||
        b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.whatsappNumber.includes(searchTerm) ||
        (b.agentAgencyName && b.agentAgencyName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchCategory =
        selectedCategory === 'all' || b.category === selectedCategory;

      const matchStatus =
        selectedStatus === 'all' || b.status === selectedStatus;

      const matchChannel =
        selectedChannel === 'all' || b.portalType === selectedChannel;

      return matchSearch && matchCategory && matchStatus && matchChannel;
    });
  }, [bookings, searchTerm, selectedCategory, selectedStatus, selectedChannel]);

  // Aggregate Metrics
  const totalVolumeSar = useMemo(() => {
    return filteredBookings.reduce((sum, b) => sum + b.estimatedPriceSar, 0);
  }, [filteredBookings]);

  // Export to CSV spreadsheet function
  const handleExportCsv = () => {
    const headers = [
      'Booking ID',
      'Created At',
      'Category',
      'Portal Channel',
      'Client Name',
      'WhatsApp Number',
      'Agency Name',
      'Agent Code',
      'Status',
      'Service Summary',
      'Total Amount (SAR)',
      'Special Notes',
    ];

    const rows = filteredBookings.map((b) => [
      `"${b.id}"`,
      `"${b.createdAt}"`,
      `"${b.category.toUpperCase()}"`,
      `"${b.portalType === 'agent' ? 'B2B Travel Agent' : 'Direct Customer'}"`,
      `"${b.clientName.replace(/"/g, '""')}"`,
      `"${b.whatsappNumber}"`,
      `"${(b.agentAgencyName || '').replace(/"/g, '""')}"`,
      `"${b.agentCode || ''}"`,
      `"${b.status}"`,
      `"${b.summary.replace(/"/g, '""')}"`,
      b.estimatedPriceSar,
      `"${(b.specialNotes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\r\n');
    downloadCsvContent(
      csvContent,
      `Najmat_Safar_Bookings_Master_Log_${new Date().toISOString().slice(0, 10)}.csv`
    );
  };

  const handleDownloadMasterLogPdf = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Header Banner
      doc.setFillColor(6, 14, 34);
      doc.rect(0, 0, 210, 45, 'F');

      doc.setTextColor(212, 175, 55);
      doc.setFontSize(16);
      doc.text(COMPANY_NAME, 15, 16);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text('Administrative Master Log & Bookings Report', 15, 24);
      doc.text(`Head Office: ${sanitizePdfText(OFFICE_LOCATION)} | Generated: ${new Date().toLocaleString()}`, 15, 31);
      doc.text(`Hotline: ${WHATSAPP_HOTLINE} | Filtered Entries: ${filteredBookings.length} | Total: ${formatSar(totalVolumeSar)}`, 15, 38);

      let y = 52;

      // Table Header
      doc.setFillColor(241, 245, 249);
      doc.rect(15, y, 180, 8, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('ID & Date', 18, y + 5);
      doc.text('Client & Channel', 48, y + 5);
      doc.text('Service Summary', 95, y + 5);
      doc.text('Status', 145, y + 5);
      doc.text('Amount (SAR)', 172, y + 5);
      y += 10;

      doc.setFont('helvetica', 'normal');
      filteredBookings.forEach((b, idx) => {
        if (y > 275) {
          doc.addPage();
          y = 20;
          doc.setFillColor(241, 245, 249);
          doc.rect(15, y, 180, 8, 'F');
          doc.setTextColor(15, 23, 42);
          doc.setFontSize(9);
          doc.setFont('helvetica', 'bold');
          doc.text('ID & Date', 18, y + 5);
          doc.text('Client & Channel', 48, y + 5);
          doc.text('Service Summary', 95, y + 5);
          doc.text('Status', 145, y + 5);
          doc.text('Amount (SAR)', 172, y + 5);
          y += 10;
          doc.setFont('helvetica', 'normal');
        }

        if (idx % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(15, y - 4, 180, 10, 'F');
        }

        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.text(b.id, 18, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.text(b.createdAt.slice(0, 10), 18, y + 4);

        doc.setFontSize(8);
        doc.text(sanitizePdfText(b.clientName).slice(0, 20), 48, y);
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        doc.text(b.portalType === 'agent' ? `Agent: ${sanitizePdfText(b.agentAgencyName || 'B2B')}` : 'Direct Customer', 48, y + 4);

        doc.setTextColor(15, 23, 42);
        doc.setFontSize(7.5);
        const summaryLines = doc.splitTextToSize(sanitizePdfText(b.summary), 48);
        doc.text(summaryLines[0] || '', 95, y);

        doc.setFontSize(8);
        doc.text(sanitizePdfText(b.status), 145, y);

        doc.setFont('helvetica', 'bold');
        doc.text(formatSar(b.estimatedPriceSar), 200, y, { align: 'right' });
        doc.setFont('helvetica', 'normal');

        y += 10;
      });

      if (y > 260) {
        doc.addPage();
        y = 20;
      }
      y += 5;
      doc.setFillColor(6, 14, 34);
      doc.roundedRect(15, y, 180, 15, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text(`Total Filtered Bookings: ${filteredBookings.length}`, 20, y + 9);
      doc.setTextColor(212, 175, 55);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total Pipeline Volume: ${formatSar(totalVolumeSar)}`, 130, y + 10, { align: 'right' });

      saveJsPdfDocument(doc, `Najmat_Safar_Bookings_Master_Log_${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('Master Log PDF export error:', err);
    }
  };

  const getCategoryIcon = (category: BookingCategory) => {
    switch (category) {
      case 'visa':
        return FileText;
      case 'hotel':
        return Hotel;
      case 'transport':
        return Car;
      case 'tour':
        return Compass;
      default:
        return TableProperties;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Spreadsheet Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1b3469]">
        <div className="flex items-start gap-3.5">
          <img
            src={COMPANY_LOGO}
            alt={COMPANY_NAME}
            className="h-12 w-auto rounded-lg shadow-md border border-[#d4af37]/50 bg-[#0c1a3b] p-0.5 object-contain shrink-0 hidden sm:block"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#d4af37] uppercase tracking-wider flex items-center gap-1.5">
                <TableProperties className="w-3.5 h-3.5" />
                <span>Central Management Database</span>
              </span>
              <span className="text-xs font-bold text-amber-300 px-2 py-0.5 rounded bg-[#112349] border border-[#234283]">
                {COMPANY_NAME_AR}
              </span>
              <span className="text-[11px] text-slate-300 font-medium">
                📍 Makkah Al-Mukarramah
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1">
              {COMPANY_NAME} · Bookings Master Log
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Consolidated real-time spreadsheet database for all submitted Visa applications, Makkah/Madinah hotel requests,
              transit fleet bookings, and guided Ziyaraat tours.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setScannerMode('camera');
              setIsScannerOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-extrabold text-xs transition-all hover:scale-105 shadow-xl shadow-emerald-950/40 cursor-pointer border border-emerald-400/40"
            title="Scan booking QR code using device camera"
          >
            <Camera className="w-4 h-4" />
            <span>Scan QR</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const msg = generateMasterLogSummaryWhatsAppMessage(filteredBookings);
              window.open(createReservationsWhatsAppUrl(msg), '_blank');
            }}
            title="Send filtered bookings directly to WhatsApp Hotline (+92 329 4457498) for Brother M Sheraz Ahmad to check availability"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors border border-emerald-400/40 shadow-md cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current" />
            <span>Send Log to WhatsApp ({WHATSAPP_HOTLINE})</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#142956] hover:bg-[#1f3d7d] text-white font-bold text-xs transition-colors border border-[#274889] shadow-md"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export to CSV</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadMasterLogPdf}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-bold text-xs transition-transform hover:scale-105 shadow-md cursor-pointer"
            title="Download formatted printable PDF report of current view of bookings"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Log as PDF</span>
          </button>

          <button
            type="button"
            onClick={onResetData}
            title="Reset to default seed data"
            className="p-2 rounded-xl bg-[#142956] hover:bg-[#1f3d7d] text-slate-300 hover:text-white border border-[#274889] transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Spreadsheet KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Total Entries Logged</span>
          <p className="text-2xl font-extrabold text-white font-display tabular-nums">
            {filteredBookings.length}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Total Pipeline Value</span>
          <p className="text-2xl font-extrabold text-[#d4af37] font-display tabular-nums">
            {formatSar(totalVolumeSar)}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Confirmed Orders</span>
          <p className="text-2xl font-extrabold text-emerald-400 font-display tabular-nums">
            {bookings.filter((b) => b.status === 'Confirmed').length}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-1">
          <span className="text-[11px] font-semibold text-slate-400">Direct WhatsApp Agent</span>
          <p className="text-sm font-bold text-white truncate mt-1">
            {CONTACT_PERSON}
          </p>
          <span className="text-[11px] font-mono text-[#d4af37]">{CONTACT_PHONE}</span>
        </div>
      </div>

      {/* Spreadsheet Filter Bar */}
      <div className="p-4 rounded-xl bg-[#091533] border border-[#1b3469] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search box */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by ID (NS-9401), Client, Agency, or Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400"
            />
          </div>

          {/* Category Dropdown Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3 py-2 text-xs text-white"
            >
              <option value="all">All Service Categories</option>
              <option value="visa">Visas (Umrah, Hajj, E-Visa, Visit)</option>
              <option value="hotel">Hotels (Makkah & Madinah)</option>
              <option value="transport">Transport & High-Speed Train</option>
              <option value="tour">Saudi Heritage & Ziyaraat Tours</option>
            </select>
          </div>

          {/* Status Dropdown Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3 py-2 text-xs text-white"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Portal Channel */}
          <div className="md:col-span-2">
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="w-full bg-[#0d1e44] border border-[#223e78] focus:border-[#d4af37] rounded-lg px-3 py-2 text-xs text-white"
            >
              <option value="all">All Channels</option>
              <option value="customer">Direct Customer</option>
              <option value="agent">Travel Agent B2B</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Gesture Tip Banner */}
      <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0d1c3d] border border-[#d4af37]/40 text-xs text-slate-300">
        <span className="text-[#d4af37] font-bold">📱 Mobile Gesture Tip:</span>
        <span>Swipe any booking row right to open WhatsApp chat, or swipe left to quick-edit status.</span>
      </div>

      {/* Consolidated Master Spreadsheet Table */}
      <div className="rounded-2xl border border-[#1b3469] bg-[#091533] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0c1a3b] border-b border-[#1b3469] text-slate-300 font-semibold tracking-wider uppercase text-[11px]">
                <th className="py-3.5 px-4 whitespace-nowrap">Ref ID</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Logged Date</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Category</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Channel</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Client / Agency</th>
                <th className="py-3.5 px-4 min-w-[280px]">Service Summary</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Est. Amount</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Direct WhatsApp</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Booking QR</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152a55] text-slate-200">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400">
                    No bookings found matching the current search filters.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const CategoryIcon = getCategoryIcon(b.category);
                  const whatsappUrl = createWhatsAppUrl(
                    generateBookingLogWhatsAppMessage({
                      id: b.id,
                      category: b.category,
                      clientName: b.clientName,
                      whatsappNumber: b.whatsappNumber,
                      summary: b.summary,
                      estimatedPriceSar: b.estimatedPriceSar,
                      portalType: b.portalType,
                    })
                  );

                  return (
                    <tr
                      key={b.id}
                      className={`transition-all group cursor-pointer ${
                        highlightedBookingId === b.id
                          ? 'bg-[#d4af37]/35 ring-2 ring-[#d4af37] shadow-xl animate-pulse'
                          : 'hover:bg-[#0d1f47]'
                      }`}
                      onClick={() => setActiveModalBooking(b)}
                      onTouchStart={(e) => {
                        (e.currentTarget as any)._touchStartX = e.touches[0].clientX;
                      }}
                      onTouchEnd={(e) => {
                        const startX = (e.currentTarget as any)._touchStartX || 0;
                        const endX = e.changedTouches[0].clientX;
                        const deltaX = endX - startX;
                        if (deltaX > 70) {
                          // Swipe Right -> Open WhatsApp
                          window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
                        } else if (deltaX < -70) {
                          // Swipe Left -> Quick Edit Status (cycle status)
                          const statuses: BookingStatus[] = ['Pending', 'Under Review', 'Confirmed', 'Completed', 'Cancelled'];
                          const currentIndex = statuses.indexOf(b.status);
                          const nextStatus = statuses[(currentIndex + 1) % statuses.length];
                          onUpdateStatus(b.id, nextStatus);
                        }
                      }}
                    >
                      {/* Ref ID */}
                      <td className="py-3 px-4 font-mono font-bold text-[#d4af37] whitespace-nowrap">
                        {b.id}
                      </td>

                      {/* Logged Date */}
                      <td className="py-3 px-4 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        {b.createdAt}
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <CategoryIcon className="w-3.5 h-3.5 text-[#d4af37]" />
                          <span className="font-semibold capitalize text-slate-200">
                            {b.category}
                          </span>
                        </div>
                      </td>

                      {/* Channel */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            b.portalType === 'agent'
                              ? 'bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40'
                              : 'bg-blue-900/40 text-blue-300 border border-blue-500/30'
                          }`}
                        >
                          {b.portalType === 'agent' ? 'B2B Agent' : 'Direct'}
                        </span>
                      </td>

                      {/* Client / Agency */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-semibold text-white">{b.clientName}</p>
                        {b.agentAgencyName && (
                          <p className="text-[10px] text-[#d4af37]">{b.agentAgencyName}</p>
                        )}
                        <p className="text-[10px] text-slate-400 font-mono">{b.whatsappNumber}</p>
                      </td>

                      {/* Service Summary */}
                      <td className="py-3 px-4">
                        <p className="text-xs text-slate-200 leading-snug line-clamp-2">
                          {b.summary}
                        </p>
                      </td>

                      {/* Status Selector */}
                      <td
                        className="py-3 px-4 whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={b.status}
                          onChange={(e) =>
                            onUpdateStatus(b.id, e.target.value as BookingStatus)
                          }
                          className={`text-[11px] font-bold px-2 py-1 rounded border bg-[#08122c] cursor-pointer focus:outline-none ${
                            b.status === 'Confirmed'
                              ? 'text-emerald-400 border-emerald-500/40'
                              : b.status === 'Under Review'
                              ? 'text-amber-300 border-amber-500/40'
                              : b.status === 'Completed'
                              ? 'text-blue-400 border-blue-500/40'
                              : 'text-slate-300 border-slate-600'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Est. Amount */}
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#f3e5ab] whitespace-nowrap tabular-nums">
                        {formatSar(b.estimatedPriceSar)}
                      </td>

                      {/* 1-Click WhatsApp Button to +966597076775 */}
                      <td
                        className="py-3 px-4 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open WhatsApp chat with Brother M Sheraz Ahmad (Reservations Manager, +92 329 4457498)"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-700/80 hover:bg-emerald-600 text-white font-bold text-[11px] transition-colors border border-emerald-500/30"
                        >
                          <MessageCircle className="w-3 h-3 fill-current" />
                          <span>Chat</span>
                        </a>
                      </td>

                      {/* View Booking QR Code Modal Action & PNG Export */}
                      <td
                        className="py-3 px-4 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <div
                            onClick={() => setActiveQrBooking(b)}
                            title="Click to expand scannable QR code"
                            className="bg-white p-1 rounded-md shadow border border-[#d4af37]/60 cursor-pointer hover:scale-110 transition-transform inline-block"
                          >
                            <QRCodeSVG value={b.id} size={36} level="M" />
                          </div>
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => setActiveQrBooking(b)}
                              title="Generate and view unique booking QR code for client device scanning"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#142854] hover:bg-[#1f3d7d] text-[#d4af37] font-bold text-[10px] border border-[#2b4c91] transition-colors shadow"
                            >
                              <QrCode className="w-3 h-3" />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleExportQrPng(b)}
                              title="Export QR code as PNG file for offline printing"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[10px] border border-emerald-500/40 transition-colors shadow"
                            >
                              <Download className="w-3 h-3" />
                              <span>PNG</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleExportPdf(b)}
                              title="Export individual booking as branded PDF document"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1d356c] hover:bg-[#274889] text-[#f3e5ab] font-bold text-[10px] border border-[#d4af37]/40 transition-colors shadow"
                            >
                              <Printer className="w-3 h-3 text-[#d4af37]" />
                              <span>PDF</span>
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* View Voucher / Modal Action */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveModalBooking(b);
                          }}
                          className="p-1.5 text-slate-300 hover:text-white hover:bg-[#142956] rounded-md transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Booking Record Inspection Modal */}
      {activeModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setActiveModalBooking(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Voucher Header with Official Logo & Bilingual Branding */}
            <div className="flex items-start justify-between pb-4 border-b border-[#1b3469] gap-4">
              <div className="flex items-start gap-3">
                <img
                  src={COMPANY_LOGO}
                  alt={COMPANY_NAME}
                  className="h-12 w-auto rounded-lg border border-[#d4af37]/60 bg-[#070e22] p-1 object-contain shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm sm:text-base font-extrabold text-white font-display">
                      {COMPANY_NAME}
                    </span>
                    <span className="text-xs text-[#d4af37] font-bold">
                      {COMPANY_NAME_AR}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#f3e5ab] font-display mt-0.5">
                    Official Voucher · Ref #{activeModalBooking.id}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Logged: {activeModalBooking.createdAt} · Channel:{' '}
                    <strong className="text-white">
                      {activeModalBooking.portalType === 'agent' ? 'B2B Travel Agent' : 'Direct Customer'}
                    </strong>
                  </p>
                  <p className="text-[10px] text-amber-300/90 pt-0.5">
                    📍 Head Office: {OFFICE_LOCATION}
                  </p>
                </div>
              </div>

              <span
                className={`text-xs font-bold px-3 py-1 rounded-full border ${
                  activeModalBooking.status === 'Confirmed'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
              >
                {activeModalBooking.status}
              </span>
            </div>

            {/* Client & Agency Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-1">
                <span className="text-slate-400 font-semibold">Client Name:</span>
                <p className="text-sm font-bold text-white">{activeModalBooking.clientName}</p>
                <p className="text-slate-300 font-mono">WhatsApp: {activeModalBooking.whatsappNumber}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0c1836] border border-[#1b3469] space-y-1">
                <span className="text-slate-400 font-semibold">Channel / Agency:</span>
                <p className="text-sm font-bold text-white">
                  {activeModalBooking.agentAgencyName || 'Direct Booking'}
                </p>
                {activeModalBooking.agentCode && (
                  <p className="text-[#d4af37] font-mono">Agent Code: {activeModalBooking.agentCode}</p>
                )}
              </div>
            </div>

            {/* Service Specific Details */}
            <div className="p-4 rounded-xl bg-[#0d1d40] border border-[#223f7c] space-y-3 text-xs">
              <span className="font-bold text-[#f3e5ab] uppercase tracking-wider">
                Full Service Specifications:
              </span>
              <p className="text-sm font-semibold text-white">{activeModalBooking.summary}</p>

              {/* Visa Details */}
              {activeModalBooking.visaDetails && (
                <div className="grid grid-cols-2 gap-2 text-slate-300 pt-2 border-t border-[#1b3469]">
                  <div>
                    <span className="text-slate-400">Visa Type:</span>{' '}
                    <span className="font-semibold text-white">{activeModalBooking.visaDetails.visaType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Nationality:</span>{' '}
                    <span>{activeModalBooking.visaDetails.nationality}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Passport Number:</span>{' '}
                    <span className="font-mono">{activeModalBooking.visaDetails.passportNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Applicants:</span>{' '}
                    <span className="font-mono">{activeModalBooking.visaDetails.applicantsCount} Pax</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Passport File:</span>{' '}
                    <span className="text-emerald-400">{activeModalBooking.visaDetails.passportFileName || 'Attached'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Photo File:</span>{' '}
                    <span className="text-emerald-400">{activeModalBooking.visaDetails.photoFileName || 'Attached'}</span>
                  </div>
                </div>
              )}

              {/* Hotel Details */}
              {activeModalBooking.hotelDetails && (
                <div className="grid grid-cols-2 gap-2 text-slate-300 pt-2 border-t border-[#1b3469]">
                  <div>
                    <span className="text-slate-400">City & Class:</span>{' '}
                    <span className="font-semibold text-white">
                      {activeModalBooking.hotelDetails.city} ({activeModalBooking.hotelDetails.classTier})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Duration:</span>{' '}
                    <span className="font-mono">{activeModalBooking.hotelDetails.nightsCount} Nights</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Check-In / Out:</span>{' '}
                    <span className="font-mono">
                      {activeModalBooking.hotelDetails.checkInDate} to {activeModalBooking.hotelDetails.checkOutDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Rooms & Meals:</span>{' '}
                    <span>
                      {activeModalBooking.hotelDetails.roomCount} Rooms ({activeModalBooking.hotelDetails.mealPlan})
                    </span>
                  </div>
                </div>
              )}

              {/* Transport Details */}
              {activeModalBooking.transportDetails && (
                <div className="grid grid-cols-1 gap-2 text-slate-300 pt-2 border-t border-[#1b3469]">
                  <div>
                    <span className="text-slate-400">Pickup:</span>{' '}
                    <span className="font-semibold text-white">{activeModalBooking.transportDetails.pickupLocation}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Destination:</span>{' '}
                    <span className="font-semibold text-white">{activeModalBooking.transportDetails.dropoffDestination}</span>
                  </div>
                  <div className="flex gap-4">
                    <span>
                      Date: <strong className="font-mono">{activeModalBooking.transportDetails.travelDate}</strong>
                    </span>
                    <span>
                      Time: <strong className="font-mono">{activeModalBooking.transportDetails.travelTime}</strong>
                    </span>
                    <span>
                      Pax: <strong className="font-mono">{activeModalBooking.transportDetails.passengersCount}</strong>
                    </span>
                  </div>
                </div>
              )}

              {/* Tour Details */}
              {activeModalBooking.tourDetails && (
                <div className="grid grid-cols-2 gap-2 text-slate-300 pt-2 border-t border-[#1b3469]">
                  <div>
                    <span className="text-slate-400">Tour Date:</span>{' '}
                    <span className="font-mono">{activeModalBooking.tourDetails.tourDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Group Size:</span>{' '}
                    <span className="font-mono">{activeModalBooking.tourDetails.groupSize} Pax</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Guide Language:</span>{' '}
                    <span>{activeModalBooking.tourDetails.guideLanguage}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Pickup Point:</span>{' '}
                    <span>{activeModalBooking.tourDetails.hotelPickupLocation}</span>
                  </div>
                </div>
              )}

              {activeModalBooking.specialNotes && (
                <div className="pt-2 border-t border-[#1b3469] text-slate-300">
                  <span className="text-slate-400">Special Notes:</span>
                  <p className="italic text-slate-200 mt-0.5">{activeModalBooking.specialNotes}</p>
                </div>
              )}
            </div>

            {/* Price Total */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#0c1836] border border-[#1b3469]">
              <span className="text-xs font-bold text-slate-300">Total Calculated Booking Value:</span>
              <span className="text-xl font-extrabold text-[#d4af37] font-mono tabular-nums">
                {formatSar(activeModalBooking.estimatedPriceSar)}
              </span>
            </div>

            {/* Official Dispatch Signatories */}
            <div className="p-3 rounded-xl bg-[#08122c] border border-[#182f5d] text-[11px] text-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 font-medium">Reservations Desk:</span>{' '}
                <strong className="text-white">{RESERVATIONS_MANAGER_NAME}</strong>
                <br />
                <span className="text-slate-400">Mob:</span> {RESERVATIONS_MANAGER_PHONE} | <span className="text-slate-400">Hotline:</span> {CONTACT_WHATSAPP}
                <br />
                <span className="text-slate-400">Email:</span> {RESERVATIONS_MANAGER_EMAIL}
              </div>
              <div>
                <span className="text-slate-400 font-medium">Operations:</span>{' '}
                <strong className="text-white">Saad Saddique</strong> (+966597076775)
                <br />
                <span className="text-slate-400">Dispatch Office:</span> Makkah Al-Mukarramah, KSA
              </div>
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <a
                href={createWhatsAppUrl(
                  generateBookingLogWhatsAppMessage({
                    id: activeModalBooking.id,
                    category: activeModalBooking.category,
                    clientName: activeModalBooking.clientName,
                    whatsappNumber: activeModalBooking.whatsappNumber,
                    summary: activeModalBooking.summary,
                    estimatedPriceSar: activeModalBooking.estimatedPriceSar,
                    portalType: activeModalBooking.portalType,
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-lg cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                <span>WhatsApp Hotline ({WHATSAPP_HOTLINE})</span>
              </a>

              <a
                href={createWhatsAppUrl(
                  generateBookingLogWhatsAppMessage({
                    id: activeModalBooking.id,
                    category: activeModalBooking.category,
                    clientName: activeModalBooking.clientName,
                    whatsappNumber: activeModalBooking.whatsappNumber,
                    summary: activeModalBooking.summary,
                    estimatedPriceSar: activeModalBooking.estimatedPriceSar,
                    portalType: activeModalBooking.portalType,
                  }),
                  '966597076775'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-[#142956] hover:bg-[#1f3d7d] text-white font-semibold text-xs border border-[#274889] flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>Notify Operations (Saad Saddique)</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-3 rounded-xl bg-[#0d1c3d] hover:bg-[#162f63] text-[#f3e5ab] font-bold text-xs border border-[#d4af37]/50 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>Print Official Voucher</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Scanner & Check-In Modal */}
      {isScannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setIsScannerOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 pb-3 border-b border-[#1b3469]">
              <div className="p-2.5 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#d4af37]">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white font-display">
                  Admin QR Code Check-In Scanner
                </h3>
                <p className="text-xs text-slate-300">
                  Scan customer digital booking confirmation QR or select from quick presets for instant record lookup and check-in.
                </p>
              </div>
            </div>

            {/* Mode selection tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#0d1c3d] border border-[#1b3469]">
              <button
                type="button"
                onClick={() => setScannerMode('simulate')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  scannerMode === 'simulate'
                    ? 'bg-[#d4af37] text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Quick Presets
              </button>
              <button
                type="button"
                onClick={() => setScannerMode('camera')}
                className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                  scannerMode === 'camera'
                    ? 'bg-[#d4af37] text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Live Camera</span>
              </button>
              <button
                type="button"
                onClick={() => setScannerMode('upload')}
                className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                  scannerMode === 'upload'
                    ? 'bg-[#d4af37] text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload QR Image</span>
              </button>
            </div>

            {scanError && (
              <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs">
                {scanError}
              </div>
            )}

            {/* Simulated / Quick Presets Mode */}
            {scannerMode === 'simulate' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#f3e5ab]">
                  Select a recent booking confirmation below to simulate scanning:
                </p>
                <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                  {bookings.slice(0, 10).map((b) => (
                    <div
                      key={b.id}
                      onClick={() => handleDetectedCode(b.id)}
                      className="p-3 rounded-xl bg-[#0c1836] hover:bg-[#142956] border border-[#1b3469] hover:border-[#d4af37] flex items-center justify-between cursor-pointer transition-all"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#d4af37] text-xs">{b.id}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">
                            {b.category}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-white">{b.clientName} ({b.whatsappNumber})</p>
                        <p className="text-[11px] text-slate-300 line-clamp-1">{b.summary}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-bold text-[#f3e5ab]">{formatSar(b.estimatedPriceSar)}</span>
                        <ChevronRight className="w-4 h-4 text-[#d4af37]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Camera Mode */}
            {scannerMode === 'camera' && (
              <div className="space-y-3">
                <div id="reader-qr-container" className="w-full rounded-xl overflow-hidden bg-black min-h-[240px] flex items-center justify-center border border-[#1b3469]">
                  <div className="text-center p-6 text-slate-400 text-xs space-y-2">
                    <Camera className="w-8 h-8 mx-auto text-[#d4af37] animate-pulse" />
                    <p>Initializing camera for QR code scanning...</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 text-center">
                  Position the customer's digital booking QR code inside the camera frame.
                </p>
              </div>
            )}

            {/* Upload QR Image Mode */}
            {scannerMode === 'upload' && (
              <div className="space-y-4 py-4 text-center">
                <div className="border-2 border-dashed border-[#234385] hover:border-[#d4af37] rounded-2xl p-6 bg-[#0c1836]/60 transition-colors">
                  <Upload className="w-10 h-10 mx-auto text-[#d4af37] mb-2" />
                  <p className="text-xs font-bold text-white">Upload QR Code Image or Screenshot</p>
                  <p className="text-[11px] text-slate-400 mt-1">Select PNG, JPG, or JPEG file of customer booking confirmation</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="mt-4 text-xs text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#d4af37] file:text-slate-950 hover:file:brightness-110 file:cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Unique Booking QR Code Preview Modal */}
      {activeQrBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="bg-[#091533] border border-[#d4af37] rounded-2xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl relative text-center">
            <button
              type="button"
              onClick={() => setActiveQrBooking(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-center gap-2">
              <div className="p-2 rounded-xl bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40">
                <QrCode className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-white font-display">
                Unique Booking QR Code
              </h3>
            </div>

            <p className="text-xs text-slate-300">
              Staff can scan this code from the client's device to instantly pull up booking confirmation details.
            </p>

            {/* QR Code Graphic / SVG Matrix representation */}
            <div className="p-4 bg-white rounded-2xl shadow-inner inline-block mx-auto border-4 border-[#d4af37]">
              <QRCodeSVG value={activeQrBooking.id} size={160} level="H" includeMargin={true} />
              <p className="text-[11px] font-mono font-bold text-slate-800 mt-2 tracking-wider">
                {activeQrBooking.id}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#0c1836] border border-[#1b3469] text-left text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Client:</span>
                <span className="font-bold text-white">{activeQrBooking.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Category:</span>
                <span className="font-semibold capitalize text-[#d4af37]">{activeQrBooking.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount:</span>
                <span className="font-mono font-bold text-emerald-400">{formatSar(activeQrBooking.estimatedPriceSar)}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModalBooking(activeQrBooking);
                  setActiveQrBooking(null);
                }}
                className="py-2.5 rounded-xl bg-[#142854] hover:bg-[#1f3d7d] text-white font-bold text-xs border border-[#2b4c91] transition-colors"
              >
                Voucher
              </button>
              <button
                type="button"
                onClick={() => handleExportQrPng(activeQrBooking)}
                className="py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs border border-emerald-500/40 transition-colors flex items-center justify-center gap-1 shadow"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-slate-950 font-bold text-xs transition-transform hover:scale-105 shadow"
              >
                Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
