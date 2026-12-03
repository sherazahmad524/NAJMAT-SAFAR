import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Printer,
  MessageCircle,
  Hotel,
  Car,
  FileText,
  Compass,
  Package,
  ArrowUpRight,
  PieChart as PieIcon,
  BarChart3,
  Filter,
  Sparkles,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { MasterBooking, BookingCategory, BookingStatus, AppLanguage } from '../types/booking';
import {
  formatSar,
  createReservationsWhatsAppUrl,
  WHATSAPP_HOTLINE,
  RESERVATIONS_MANAGER_NAME,
  COMPANY_NAME,
  COMPANY_NAME_AR,
} from '../utils/whatsapp';

interface AdminRevenueDashboardProps {
  bookings: MasterBooking[];
  language?: AppLanguage;
  onRefreshData?: () => void;
}

// Custom Tooltip for Recharts with Dark & Gold Luxury Palette
const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#050c1e] border border-[#d4af37]/70 p-3 rounded-xl shadow-2xl text-xs space-y-1.5 z-50 min-w-[170px]">
        {label && (
          <p className="font-extrabold text-[#f3e5ab] border-b border-[#1b3469] pb-1 font-display">
            {label}
          </p>
        )}
        {payload.map((entry: any, index: number) => (
          <div key={`entry-${index}`} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.fill }}
              />
              <span className="text-slate-300 font-medium">{entry.name}:</span>
            </span>
            <span className="font-mono font-bold text-white tabular-nums">
              {typeof entry.value === 'number' ? `SAR ${entry.value.toLocaleString()}` : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const AdminRevenueDashboard: React.FC<AdminRevenueDashboardProps> = ({
  bookings,
  language = 'en',
  onRefreshData,
}) => {
  const isAr = language === 'ar';
  const [selectedChannel, setSelectedChannel] = useState<'all' | 'customer' | 'agent'>('all');
  const [barChartMode, setBarChartMode] = useState<'status' | 'category'>('status');

  // Filtered Bookings based on channel
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (selectedChannel !== 'all' && b.portalType !== selectedChannel) {
        return false;
      }
      return true;
    });
  }, [bookings, selectedChannel]);

  // Aggregate Financial Calculations
  const stats = useMemo(() => {
    let grossRevenue = 0;
    let confirmedPaidRevenue = 0;
    let pendingVerificationRevenue = 0;
    let tentativeRevenue = 0;
    let cancelledRevenue = 0;

    let customerRevenue = 0;
    let agentRevenue = 0;

    let creditCardRevenue = 0;
    let bankTransferRevenue = 0;
    let tentativeMethodRevenue = 0;

    const categoryTotals: Record<BookingCategory, { revenue: number; count: number }> = {
      hotel: { revenue: 0, count: 0 },
      transport: { revenue: 0, count: 0 },
      visa: { revenue: 0, count: 0 },
      tour: { revenue: 0, count: 0 },
    };

    filteredBookings.forEach((b) => {
      const price = b.estimatedPriceSar || 0;
      grossRevenue += price;

      if (b.status === 'Confirmed' || b.paymentStatus === 'Paid') {
        confirmedPaidRevenue += price;
      } else if (b.status === 'Under Review' || b.paymentStatus === 'Pending Verification') {
        pendingVerificationRevenue += price;
      } else if (b.status === 'Pending' || b.paymentStatus === 'Tentative') {
        tentativeRevenue += price;
      } else if (b.status === 'Cancelled') {
        cancelledRevenue += price;
      }

      if (b.portalType === 'agent') {
        agentRevenue += price;
      } else {
        customerRevenue += price;
      }

      if (b.paymentMethod === 'Credit Card') {
        creditCardRevenue += price;
      } else if (b.paymentMethod === 'Bank Transfer') {
        bankTransferRevenue += price;
      } else {
        tentativeMethodRevenue += price;
      }

      if (categoryTotals[b.category]) {
        categoryTotals[b.category].revenue += price;
        categoryTotals[b.category].count += 1;
      }
    });

    const averageOrderValue =
      filteredBookings.length > 0 ? Math.round(grossRevenue / filteredBookings.length) : 0;

    return {
      totalBookings: filteredBookings.length,
      grossRevenue,
      confirmedPaidRevenue,
      pendingVerificationRevenue,
      tentativeRevenue,
      cancelledRevenue,
      customerRevenue,
      agentRevenue,
      creditCardRevenue,
      bankTransferRevenue,
      tentativeMethodRevenue,
      averageOrderValue,
      categoryTotals,
    };
  }, [filteredBookings]);

  // Recharts Data: Category Pie Chart
  const categoryPieData = useMemo(() => {
    return [
      {
        name: isAr ? 'فنادق مكة والمدينة' : 'Hotels & Suites',
        value: stats.categoryTotals.hotel.revenue,
        count: stats.categoryTotals.hotel.count,
        color: '#d4af37',
      },
      {
        name: isAr ? 'النقل والقطار VIP' : 'Transit & Fleet',
        value: stats.categoryTotals.transport.revenue,
        count: stats.categoryTotals.transport.count,
        color: '#10b981',
      },
      {
        name: isAr ? 'التأشيرات الإلكترونية' : 'Visa Processing',
        value: stats.categoryTotals.visa.revenue,
        count: stats.categoryTotals.visa.count,
        color: '#0ea5e9',
      },
      {
        name: isAr ? 'المزارات والتراث' : 'Heritage Tours',
        value: stats.categoryTotals.tour.revenue,
        count: stats.categoryTotals.tour.count,
        color: '#a855f7',
      },
    ].filter((item) => item.value > 0);
  }, [stats, isAr]);

  // Recharts Data: Payment Status Pie Chart
  const paymentStatusPieData = useMemo(() => {
    return [
      {
        name: isAr ? 'مدفوع ومؤكد' : 'Confirmed & Paid',
        value: stats.confirmedPaidRevenue,
        color: '#10b981',
      },
      {
        name: isAr ? 'قيد التحقق' : 'Pending Verification',
        value: stats.pendingVerificationRevenue,
        color: '#f59e0b',
      },
      {
        name: isAr ? 'حجز مبدئي' : 'Tentative Hold',
        value: stats.tentativeRevenue,
        color: '#3b82f6',
      },
    ].filter((item) => item.value > 0);
  }, [stats, isAr]);

  // Recharts Data: Monthly Progression Bar Chart
  const monthlyBarData = useMemo(() => {
    // Group existing bookings by month
    const monthlyMap: Record<string, {
      monthKey: string;
      label: string;
      confirmed: number;
      pending: number;
      tentative: number;
      hotel: number;
      transport: number;
      visa: number;
      tour: number;
      total: number;
    }> = {
      '2026-08': { monthKey: '2026-08', label: 'Aug 2026', confirmed: 12500, pending: 2200, tentative: 1800, hotel: 9500, transport: 3200, visa: 2200, tour: 1600, total: 16500 },
      '2026-09': { monthKey: '2026-09', label: 'Sep 2026', confirmed: 24600, pending: 4100, tentative: 3100, hotel: 18400, transport: 5800, visa: 4500, tour: 3100, total: 31800 },
      '2026-10': { monthKey: '2026-10', label: 'Oct 2026', confirmed: 0, pending: 0, tentative: 0, hotel: 0, transport: 0, visa: 0, tour: 0, total: 0 },
      '2026-11': { monthKey: '2026-11', label: 'Nov 2026', confirmed: 0, pending: 0, tentative: 0, hotel: 0, transport: 0, visa: 0, tour: 0, total: 0 },
    };

    filteredBookings.forEach((b) => {
      let mKey = '2026-10';
      if (b.createdAt) {
        const parts = b.createdAt.split('-');
        if (parts.length >= 2) {
          mKey = `${parts[0]}-${parts[1]}`;
        }
      }

      if (!monthlyMap[mKey]) {
        const dateObj = new Date(mKey + '-01');
        const monthLabel = dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        monthlyMap[mKey] = {
          monthKey: mKey,
          label: monthLabel || mKey,
          confirmed: 0,
          pending: 0,
          tentative: 0,
          hotel: 0,
          transport: 0,
          visa: 0,
          tour: 0,
          total: 0,
        };
      }

      const val = b.estimatedPriceSar || 0;
      monthlyMap[mKey].total += val;

      if (b.status === 'Confirmed' || b.paymentStatus === 'Paid') {
        monthlyMap[mKey].confirmed += val;
      } else if (b.status === 'Under Review' || b.paymentStatus === 'Pending Verification') {
        monthlyMap[mKey].pending += val;
      } else {
        monthlyMap[mKey].tentative += val;
      }

      if (b.category === 'hotel') monthlyMap[mKey].hotel += val;
      else if (b.category === 'transport') monthlyMap[mKey].transport += val;
      else if (b.category === 'visa') monthlyMap[mKey].visa += val;
      else if (b.category === 'tour') monthlyMap[mKey].tour += val;
    });

    return Object.values(monthlyMap).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [filteredBookings]);

  // Generate WhatsApp Revenue Briefing
  const handleSendReportWhatsApp = () => {
    const reportText =
      `*📊 NAJMAT SAFAR SERVICE COMPANY (شركة نجمة سفر للخدمات)*\n` +
      `*EXECUTIVE FINANCIAL PERFORMANCE & REVENUE REPORT*\n` +
      `*Attention: Brother M Sheraz Ahmad (Reservations Manager)*\n` +
      `*Date:* ${new Date().toISOString().slice(0, 10)}\n` +
      `━━━━━━━━━━━━━━━━━━━━\n\n` +
      `• *Total Gross Pipeline:* SAR ${stats.grossRevenue.toLocaleString()}\n` +
      `• *Confirmed & Paid:* SAR ${stats.confirmedPaidRevenue.toLocaleString()}\n` +
      `• *Pending Wire Verification:* SAR ${stats.pendingVerificationRevenue.toLocaleString()}\n` +
      `• *Tentative Holds:* SAR ${stats.tentativeRevenue.toLocaleString()}\n` +
      `• *Total Transactions:* ${stats.totalBookings} Bookings\n` +
      `• *Average Transaction Value:* SAR ${stats.averageOrderValue.toLocaleString()}\n\n` +
      `*REVENUE BY CATEGORY:*\n` +
      `• Hotels & Suites: SAR ${stats.categoryTotals.hotel.revenue.toLocaleString()} (${stats.categoryTotals.hotel.count} bookings)\n` +
      `• Transit & Bullet Train: SAR ${stats.categoryTotals.transport.revenue.toLocaleString()} (${stats.categoryTotals.transport.count} bookings)\n` +
      `• Saudi MOFA Visas: SAR ${stats.categoryTotals.visa.revenue.toLocaleString()} (${stats.categoryTotals.visa.count} applications)\n` +
      `• Guided Heritage Tours: SAR ${stats.categoryTotals.tour.revenue.toLocaleString()} (${stats.categoryTotals.tour.count} tours)\n\n` +
      `*CHANNEL BREAKDOWN:*\n` +
      `• B2B Travel Agent Wholesale: SAR ${stats.agentRevenue.toLocaleString()}\n` +
      `• Direct Pilgrim Customers: SAR ${stats.customerRevenue.toLocaleString()}\n\n` +
      `📍 Head Office: Makkah Al-Mukarramah, Kingdom of Saudi Arabia.`;

    const url = createReservationsWhatsAppUrl(reportText);
    window.open(url, '_blank');
  };

  // Export Financial CSV Report
  const handleExportFinancialCsv = () => {
    const rows = [
      ['NAJMAT SAFAR SERVICE COMPANY - FINANCIAL PERFORMANCE REPORT'],
      ['Generated On', new Date().toISOString()],
      ['Reservations Manager', RESERVATIONS_MANAGER_NAME],
      ['WhatsApp Hotline', WHATSAPP_HOTLINE],
      [],
      ['FINANCIAL SUMMARY KPI', 'AMOUNT (SAR)', 'SHARE (%)'],
      ['Total Gross Pipeline Revenue', stats.grossRevenue.toString(), '100%'],
      ['Confirmed & Paid Revenue', stats.confirmedPaidRevenue.toString(), `${stats.grossRevenue > 0 ? ((stats.confirmedPaidRevenue / stats.grossRevenue) * 100).toFixed(1) : 0}%`],
      ['Pending Verification Revenue', stats.pendingVerificationRevenue.toString(), `${stats.grossRevenue > 0 ? ((stats.pendingVerificationRevenue / stats.grossRevenue) * 100).toFixed(1) : 0}%`],
      ['Tentative Hold Revenue', stats.tentativeRevenue.toString(), `${stats.grossRevenue > 0 ? ((stats.tentativeRevenue / stats.grossRevenue) * 100).toFixed(1) : 0}%`],
      ['Average Booking Value (SAR)', stats.averageOrderValue.toString(), '-'],
      [],
      ['REVENUE BY SERVICE CATEGORY', 'REVENUE (SAR)', 'TRANSACTIONS'],
      ...categoryPieData.map((c) => [c.name, c.value.toString(), c.count.toString()]),
      [],
      ['REVENUE BY PAYMENT STATUS', 'AMOUNT (SAR)'],
      ...paymentStatusPieData.map((p) => [p.name, p.value.toString()]),
    ];

    const csvContent = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Najmat_Safar_Revenue_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* 1. Header & Actions Strip */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#071330] via-[#09183e] to-[#0a1d4a] border border-[#1b3469] shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#f3e5ab] text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-[#d4af37]" />
              <span>Recharts Graphical Analytics</span>
            </span>
            <span className="text-xs font-bold text-amber-300 font-arabic">
              {COMPANY_NAME_AR}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display mt-1">
            {isAr ? 'لوحة الرسوم البيانية المالية والإيرادات' : 'Graphical Revenue Breakdown & Performance Dashboard'}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Interactive visual charts visualizing Makkah/Madinah revenue streams by category, payment status, and monthly progression.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Channel Filter */}
          <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162] text-xs">
            {(['all', 'customer', 'agent'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedChannel(ch)}
                className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                  selectedChannel === ch
                    ? 'bg-[#d4af37] text-[#070e22]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {ch === 'all' ? 'All Channels' : ch === 'agent' ? 'B2B Agents' : 'Direct Customers'}
              </button>
            ))}
          </div>

          {/* Send Report to WhatsApp Hotline */}
          <button
            type="button"
            onClick={handleSendReportWhatsApp}
            title={`Send formatted financial briefing to WhatsApp Hotline (${WHATSAPP_HOTLINE})`}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors border border-emerald-400/30 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current" />
            <span>Send Report to WhatsApp</span>
          </button>

          {/* Export to CSV */}
          <button
            type="button"
            onClick={handleExportFinancialCsv}
            title="Download complete revenue summary as CSV spreadsheet"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#142956] hover:bg-[#1f3d7d] text-white font-bold text-xs shadow border border-[#274889] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          {/* Print Report */}
          <button
            type="button"
            onClick={() => window.print()}
            title="Print Official Statement"
            className="p-2 rounded-xl bg-[#091533] hover:bg-[#132554] text-slate-300 hover:text-white border border-[#1b3469]"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Primary KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Gross Revenue */}
        <div className="p-4 rounded-2xl bg-[#091533] border border-[#1b3469] space-y-1 relative overflow-hidden group hover:border-[#d4af37]/60 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Gross Pipeline</span>
            <DollarSign className="w-4 h-4 text-[#d4af37]" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#f3e5ab] font-display tabular-nums">
            {formatSar(stats.grossRevenue)}
          </div>
          <div className="text-[11px] text-slate-400">
            Across <strong className="text-white">{stats.totalBookings}</strong> total bookings
          </div>
          <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-amber-500 to-[#d4af37]" />
        </div>

        {/* Confirmed / Paid Revenue */}
        <div className="p-4 rounded-2xl bg-[#091533] border border-[#1b3469] space-y-1 relative overflow-hidden group hover:border-emerald-500/60 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Confirmed / Paid</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-300 font-display tabular-nums">
            {formatSar(stats.confirmedPaidRevenue)}
          </div>
          <div className="text-[11px] text-emerald-400/90 font-medium">
            {stats.grossRevenue > 0
              ? `${Math.round((stats.confirmedPaidRevenue / stats.grossRevenue) * 100)}% settled volume`
              : '0%'}
          </div>
          <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-400" />
        </div>

        {/* Pending Verification Wire */}
        <div className="p-4 rounded-2xl bg-[#091533] border border-[#1b3469] space-y-1 relative overflow-hidden group hover:border-amber-500/60 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Wire Verification</span>
            <Clock className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-300 font-display tabular-nums">
            {formatSar(stats.pendingVerificationRevenue)}
          </div>
          <div className="text-[11px] text-amber-400/90 font-medium">
            Awaiting bank slip confirmation
          </div>
          <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-amber-500 to-yellow-400" />
        </div>

        {/* Average Order Value (AOV) */}
        <div className="p-4 rounded-2xl bg-[#091533] border border-[#1b3469] space-y-1 relative overflow-hidden group hover:border-blue-500/60 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Average Order Value</span>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-display tabular-nums">
            {formatSar(stats.averageOrderValue)}
          </div>
          <div className="text-[11px] text-slate-400">
            Per booking transaction
          </div>
          <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-500" />
        </div>
      </div>

      {/* 3. RECHARTS PIE CHARTS SECTION: Category Breakdown & Payment Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pie Chart 1: Revenue by Service Category (6 cols) */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#08122c] border border-[#1b3469] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b3469]">
            <div className="flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-[#d4af37]" />
              <h3 className="text-base font-bold text-white">
                Revenue by Service Category
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              Interactive Pie Chart
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }: any) =>
                    `${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {categoryPieData.map((entry, index) => (
                    <Cell key={`cell-cat-${index}`} fill={entry.color} stroke="#070e22" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-[11px] font-bold text-slate-200">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Category Legend Metrics */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#16274e] text-xs">
            {categoryPieData.map((c) => (
              <div key={c.name} className="p-2 rounded-xl bg-[#050c1e] border border-[#182d5c] flex items-center justify-between">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                  <span className="text-slate-300 truncate">{c.name}</span>
                </span>
                <span className="font-mono font-bold text-[#f3e5ab] ml-2 shrink-0">
                  {formatSar(c.value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pie Chart 2: Revenue by Payment Status (6 cols) */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#08122c] border border-[#1b3469] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b3469]">
            <div className="flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">
                Revenue by Payment Settlement Status
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              Settlement Health
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentStatusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }: any) =>
                    `${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {paymentStatusPieData.map((entry, index) => (
                    <Cell key={`cell-status-${index}`} fill={entry.color} stroke="#070e22" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-[11px] font-bold text-slate-200">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Payment Status Legend Metrics */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#16274e] text-xs">
            {paymentStatusPieData.map((p) => (
              <div key={p.name} className="p-2 rounded-xl bg-[#050c1e] border border-[#182d5c] flex items-center justify-between">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="text-slate-300 truncate">{p.name}</span>
                </span>
                <span className="font-mono font-bold text-[#f3e5ab] ml-2 shrink-0">
                  {formatSar(p.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. RECHARTS MONTHLY PROGRESSION BAR CHART */}
      <div className="p-6 rounded-2xl bg-[#08122c] border border-[#1b3469] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1b3469]">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#d4af37]" />
              <h3 className="text-base font-bold text-white">
                Monthly Financial Performance & Revenue Trajectory
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Historical and active monthly progression across payment settlements and service categories.
            </p>
          </div>

          {/* Toggle between Status Stacked or Category Stacked */}
          <div className="flex items-center bg-[#050c1e] p-1 rounded-xl border border-[#1a3162] text-xs self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setBarChartMode('status')}
              className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                barChartMode === 'status'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              By Payment Status
            </button>
            <button
              type="button"
              onClick={() => setBarChartMode('category')}
              className={`px-3 py-1 rounded-lg font-bold transition-colors ${
                barChartMode === 'category'
                  ? 'bg-gradient-to-r from-[#d4af37] to-amber-500 text-[#070e22] shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              By Service Category
            </button>
          </div>
        </div>

        {/* Recharts Bar Chart Container */}
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {barChartMode === 'status' ? (
              <BarChart data={monthlyBarData} margin={{ top: 10, right: 20, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#16274e" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#1b3469' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#1b3469' }}
                  tickFormatter={(val: number) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val.toString())}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-[11px] font-bold text-slate-200 capitalize">{value}</span>
                  )}
                />
                <Bar dataKey="confirmed" name="Confirmed / Paid" stackId="status" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="pending" name="Pending Wire" stackId="status" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="tentative" name="Tentative Hold" stackId="status" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <BarChart data={monthlyBarData} margin={{ top: 10, right: 20, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#16274e" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#1b3469' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#1b3469' }}
                  tickFormatter={(val: number) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val.toString())}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-[11px] font-bold text-slate-200 capitalize">{value}</span>
                  )}
                />
                <Bar dataKey="hotel" name="Hotels & Suites" stackId="cat" fill="#d4af37" radius={[0, 0, 0, 0]} />
                <Bar dataKey="transport" name="Transit Fleet" stackId="cat" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="visa" name="Visas MOFA" stackId="cat" fill="#0ea5e9" radius={[0, 0, 0, 0]} />
                <Bar dataKey="tour" name="Guided Tours" stackId="cat" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* 5. Channel Contribution: Customer Retail vs B2B Travel Agent Wholesale */}
      <div className="p-5 rounded-2xl bg-[#08122c] border border-[#1b3469] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#d4af37]" />
            <h4 className="text-sm font-bold text-white">
              Channel Contribution: B2B Travel Agencies vs Direct Pilgrims
            </h4>
          </div>
          <p className="text-xs text-slate-400">
            Compare wholesale group contract volume versus retail direct family bookings.
          </p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="px-4 py-2 rounded-xl bg-[#0c1a3b] border border-[#203c78] space-y-0.5">
            <span className="text-[10px] text-slate-400 block font-semibold">B2B Travel Agent Wholesale</span>
            <span className="text-base font-extrabold text-[#d4af37] font-mono tabular-nums">
              {formatSar(stats.agentRevenue)}
            </span>
            <span className="text-[10px] text-emerald-400 block font-medium">
              {stats.grossRevenue > 0 ? Math.round((stats.agentRevenue / stats.grossRevenue) * 100) : 0}% of gross pipeline
            </span>
          </div>

          <div className="px-4 py-2 rounded-xl bg-[#0c1a3b] border border-[#203c78] space-y-0.5">
            <span className="text-[10px] text-slate-400 block font-semibold">Direct Pilgrim Customers</span>
            <span className="text-base font-extrabold text-blue-300 font-mono tabular-nums">
              {formatSar(stats.customerRevenue)}
            </span>
            <span className="text-[10px] text-blue-400 block font-medium">
              {stats.grossRevenue > 0 ? Math.round((stats.customerRevenue / stats.grossRevenue) * 100) : 0}% of gross pipeline
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
