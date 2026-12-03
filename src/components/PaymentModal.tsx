import React, { useState } from 'react';
import {
  CreditCard,
  Building2,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
  X,
  Lock,
  ArrowRight,
  FileCheck,
  MessageCircle,
  Receipt,
  Sparkles,
} from 'lucide-react';
import { UserAccount, MasterBooking, AppLanguage } from '../types/booking';
import {
  COMPANY_NAME,
  COMPANY_NAME_AR,
  CONTACT_WHATSAPP,
  CONTACT_WHATSAPP_DIGITS,
  RESERVATIONS_MANAGER_NAME,
  createWhatsAppUrl,
  formatSar,
} from '../utils/whatsapp';

export interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: AppLanguage;
  bookingData: {
    title: string;
    category: string;
    summary: string;
    totalAmountSar: number;
    details?: Record<string, unknown>;
  };
  currentUser?: UserAccount | null;
  booking?: MasterBooking | null;
  onPaymentSuccess: (paymentResult: {
    method: 'Credit Card' | 'Bank Transfer' | 'Tentative / Pay on Arrival';
    status: 'Paid' | 'Pending Verification' | 'Tentative';
    reference: string;
    cardLast4?: string;
    notes?: string;
  }) => boolean | void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  bookingData,
  currentUser,
  booking,
  onPaymentSuccess,
}) => {
  const isAr = language === 'ar';
  const [paymentTab, setPaymentTab] = useState<'card' | 'bank' | 'tentative'>('card');
  const [copiedIban, setCopiedIban] = useState<string | null>(null);

  const clientDisplayName = booking?.clientName || currentUser?.fullName || 'Valued Pilgrim';
  const clientContactPhone = booking?.contactPhone || currentUser?.whatsappNumber || CONTACT_WHATSAPP;

  // Credit Card Form State
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(clientDisplayName);
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardError, setCardError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentDone, setPaymentDone] = useState<{
    reference: string;
    method: 'Credit Card' | 'Bank Transfer' | 'Tentative / Pay on Arrival';
    status: 'Paid' | 'Pending Verification' | 'Tentative';
  } | null>(null);

  // Bank Transfer Form State
  const [selectedBank, setSelectedBank] = useState<'alrajhi' | 'snb' | 'riyad'>('alrajhi');
  const [bankTransferRef, setBankTransferRef] = useState('');
  const [bankDepositorName, setBankDepositorName] = useState(clientDisplayName);

  if (!isOpen) return null;

  // Detect card network brand
  const getCardBrand = (number: string) => {
    const clean = number.replace(/\s+/g, '');
    if (clean.startsWith('4')) return 'Visa';
    if (clean.startsWith('5')) return 'Mastercard';
    if (clean.startsWith('3')) return 'AMEX';
    if (clean.startsWith('5888') || clean.startsWith('4008') || clean.startsWith('4847')) return 'mada';
    return 'mada';
  };

  // Format card number with spaces (4-4-4-4)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
    setCardError('');
  };

  // Format expiry MM/YY
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2, 4)}`;
    }
    setExpiryDate(raw);
    setCardError('');
  };

  const handleCopyIban = (iban: string, bankKey: string) => {
    navigator.clipboard.writeText(iban);
    setCopiedIban(bankKey);
    setTimeout(() => setCopiedIban(null), 2500);
  };

  const handleProcessCreditCard = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = cardNumber.replace(/\s+/g, '');
    if (cleanNum.length < 15) {
      setCardError(isAr ? 'يرجى إدخال رقم بطاقة صالح (15-16 رقماً).' : 'Please enter a valid 15 or 16-digit credit/debit card number.');
      return;
    }
    if (!cardHolder || cardHolder.trim().length < 2) {
      setCardError(isAr ? 'يرجى إدخال اسم حامل البطاقة.' : 'Please enter the cardholder full name.');
      return;
    }
    const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(expiryDate);
    if (!expiryMatch) {
      setCardError(isAr ? 'يرجى إدخال تاريخ انتهاء صالح بصيغة MM/YY.' : 'Please enter a valid expiry date (MM/YY).');
      return;
    }
    const expMonth = parseInt(expiryMatch[1], 10);
    const expYear = parseInt(expiryMatch[2], 10);
    const now = new Date();
    const curYear = now.getFullYear() % 100;
    const curMonth = now.getMonth() + 1;
    if (expMonth < 1 || expMonth > 12 || expYear < curYear || (expYear === curYear && expMonth < curMonth)) {
      setCardError(isAr ? 'تاريخ انتهاء البطاقة غير صالح أو منتهي الصلاحية.' : 'Card expiry month/year is invalid or already expired.');
      return;
    }
    if (!cvv || cvv.length < 3) {
      setCardError(isAr ? 'يرجى إدخال رمز الأمان CVV المكون من 3 أو 4 أرقام.' : 'Please enter a valid 3 or 4-digit CVV.');
      return;
    }

    setIsProcessing(true);
    setCardError('');

    // Simulate 3D Secure Verification
    setTimeout(() => {
      const generatedRef = `TXN-NS-${Math.floor(100000 + Math.random() * 900000)}`;
      const result = {
        method: 'Credit Card' as const,
        status: 'Paid' as const,
        reference: generatedRef,
        cardLast4: cleanNum.slice(-4),
      };
      const accepted = onPaymentSuccess(result);
      setIsProcessing(false);
      if (accepted === false) {
        setCardError(isAr ? 'تعذر حفظ الحجز. يرجى مراجعة البيانات المدخلة.' : 'Booking validation failed. Please review your reservation details and try again.');
        return;
      }
      setPaymentDone(result);
    }, 1000);
  };

  const handleProcessBankTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankTransferRef.trim()) {
      setCardError(isAr ? 'يرجى إدخال رقم مرجع التحويل البنكي.' : 'Please enter your Bank Deposit / Wire Transfer Reference Number.');
      return;
    }
    if (!bankDepositorName.trim() || bankDepositorName.trim().length < 2) {
      setCardError(isAr ? 'يرجى إدخال اسم المحوّل.' : 'Please enter the depositor name on the wire receipt.');
      return;
    }

    setIsProcessing(true);
    setCardError('');
    setTimeout(() => {
      const generatedRef = `BANK-${bankTransferRef.trim().toUpperCase()}`;
      const result = {
        method: 'Bank Transfer' as const,
        status: 'Pending Verification' as const,
        reference: generatedRef,
        notes: `Depositor: ${bankDepositorName} | Bank: ${selectedBank.toUpperCase()}`,
      };
      const accepted = onPaymentSuccess(result);
      setIsProcessing(false);
      if (accepted === false) {
        setCardError(isAr ? 'تعذر حفظ الحجز. يرجى مراجعة البيانات المدخلة.' : 'Booking validation failed. Please review your reservation details and try again.');
        return;
      }
      setPaymentDone(result);
    }, 600);
  };

  const handleProcessTentative = () => {
    setIsProcessing(true);
    setCardError('');
    setTimeout(() => {
      const generatedRef = `TNT-NS-${Math.floor(100000 + Math.random() * 900000)}`;
      const result = {
        method: 'Tentative / Pay on Arrival' as const,
        status: 'Tentative' as const,
        reference: generatedRef,
      };
      const accepted = onPaymentSuccess(result);
      setIsProcessing(false);
      if (accepted === false) {
        setCardError(isAr ? 'تعذر حفظ الحجز. يرجى مراجعة البيانات المدخلة.' : 'Booking validation failed. Please review your reservation details and try again.');
        return;
      }
      setPaymentDone(result);
    }, 500);
  };

  const cardBrand = getCardBrand(cardNumber);

  return (
    <div className="print-modal-root fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="print-voucher-card relative w-full max-w-xl bg-[#08122c] border-2 border-[#d4af37]/80 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6 max-h-[92vh] overflow-y-auto no-scrollbar">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment dialog"
          className="no-print absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-[#142854] rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
              ✓ {currentUser ? `Verified User: ${currentUser.fullName} (${currentUser.role === 'agent' ? 'Travel Agent' : 'Pilgrim'})` : `Pilgrim Guest: ${clientDisplayName}`}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display">
            {isAr ? 'تأكيد الحجز والدفع الآمن' : 'Secure Payment & Booking Confirmation'}
          </h3>
          <p className="text-xs text-slate-300">
            {COMPANY_NAME} ({COMPANY_NAME_AR}) · Official Pilgrimage Checkout
          </p>
        </div>

        {/* Booking Order Summary Card */}
        <div className="p-4 rounded-2xl bg-[#050c1e] border border-[#1b3469] space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37]">
                {bookingData.category}
              </span>
              <p className="text-sm font-bold text-white">{bookingData.title}</p>
              <p className="text-xs text-slate-400">{bookingData.summary}</p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] text-slate-400 block">Total Due:</span>
              <span className="text-xl font-extrabold text-[#d4af37] font-mono tabular-nums">
                {formatSar(bookingData.totalAmountSar)}
              </span>
            </div>
          </div>
        </div>

        {/* Once Completed View */}
        {paymentDone ? (
          <div className="p-6 rounded-2xl bg-[#09183d] border-2 border-emerald-500/80 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-600/20 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="text-lg font-bold text-white">
                {paymentDone.status === 'Paid'
                  ? 'Payment Processed Successfully!'
                  : paymentDone.status === 'Pending Verification'
                  ? 'Bank Transfer Submitted for Verification'
                  : 'Tentative Booking Confirmed!'}
              </h4>
              <p className="text-xs text-slate-300">
                Booking Reference Code:{' '}
                <strong className="font-mono text-[#d4af37] text-sm">{paymentDone.reference}</strong>
              </p>
              <p className="text-[11px] text-slate-400">
                Client: {clientDisplayName} · {clientContactPhone}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-xs text-slate-300 space-y-1 text-left">
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-bold text-white">{paymentDone.method}</span>
              </div>
              <div className="flex justify-between">
                <span>Amount:</span>
                <span className="font-bold text-[#d4af37] font-mono">
                  {formatSar(bookingData.totalAmountSar)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-emerald-400 font-bold">{paymentDone.status}</span>
              </div>
            </div>

            {/* Direct WhatsApp Confirmation Button */}
            <a
              href={createWhatsAppUrl(
                `*Assalam-o-Alaikum Brother M Sheraz Ahmad (Reservations Manager - Najmat Safar)* 🌟\n` +
                `I have completed booking submission:\n\n` +
                `• *Booking Ref:* ${paymentDone.reference}\n` +
                `• *Service:* ${bookingData.title}\n` +
                `• *Total SAR:* ${formatSar(bookingData.totalAmountSar)}\n` +
                `• *Payment Method:* ${paymentDone.method}\n` +
                `• *Payment Status:* ${paymentDone.status}\n` +
                `• *Client Name:* ${clientDisplayName}\n` +
                `• *Phone/WhatsApp:* ${clientContactPhone}\n\n` +
                `Please issue my official booking voucher and confirmation document. Shukran!`,
                CONTACT_WHATSAPP_DIGITS
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="no-print w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Send Confirmation to WhatsApp Hotline ({CONTACT_WHATSAPP})</span>
            </a>

            {/* Printable Voucher Button */}
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print w-full py-2.5 px-4 rounded-xl bg-[#11244d] hover:bg-[#183168] text-[#f3e5ab] font-bold text-xs flex items-center justify-center gap-2 border border-[#2b4d8c] transition-all cursor-pointer"
            >
              <Receipt className="w-4 h-4 text-[#d4af37]" />
              <span>Print Official Booking Voucher</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="no-print w-full py-2.5 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
            >
              Close and Return to Portal
            </button>
          </div>
        ) : (
          /* Payment Methods Selector */
          <div className="space-y-5">
            {/* Payment Method Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#050c1e] border border-[#1b3469]">
              <button
                type="button"
                onClick={() => setPaymentTab('card')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  paymentTab === 'card'
                    ? 'bg-gradient-to-r from-[#b8860b] to-[#d4af37] text-[#070e22] shadow'
                    : 'text-slate-300 hover:text-white hover:bg-[#0c1836]'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Credit Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentTab('bank')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  paymentTab === 'bank'
                    ? 'bg-gradient-to-r from-[#b8860b] to-[#d4af37] text-[#070e22] shadow'
                    : 'text-slate-300 hover:text-white hover:bg-[#0c1836]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Bank Transfer</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentTab('tentative')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  paymentTab === 'tentative'
                    ? 'bg-gradient-to-r from-[#b8860b] to-[#d4af37] text-[#070e22] shadow'
                    : 'text-slate-300 hover:text-white hover:bg-[#0c1836]'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Tentative / Pay Later</span>
              </button>
            </div>

            {/* Error Message */}
            {cardError && (
              <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{cardError}</span>
              </div>
            )}

            {/* TAB 1: CREDIT / DEBIT CARD */}
            {paymentTab === 'card' && (
              <form onSubmit={handleProcessCreditCard} className="space-y-4">
                {/* Visual Card Mockup */}
                <div className="relative rounded-2xl bg-gradient-to-br from-[#0f2458] via-[#16367c] to-[#0a183d] border-2 border-[#d4af37]/60 p-5 shadow-2xl text-white space-y-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono tracking-wider font-bold text-[#f3e5ab]">
                      NAJMAT SAFAR SECURE PAY
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/10 backdrop-blur-sm text-xs font-bold text-[#f3e5ab] uppercase tracking-wider border border-white/20">
                      {cardBrand}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-lg sm:text-xl font-mono tracking-widest font-bold tabular-nums">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div>
                      <span className="text-[9px] uppercase text-slate-300 block">Cardholder</span>
                      <span className="font-bold tracking-wide uppercase truncate max-w-[180px] block">
                        {cardHolder || clientDisplayName}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase text-slate-300 block">Expires</span>
                      <span className="font-mono font-bold tracking-wider">{expiryDate || 'MM/YY'}</span>
                    </div>
                  </div>
                </div>

                {/* Input Fields */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Card Number (mada / Visa / Mastercard / AMEX)</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="4000 1234 5678 9010"
                      maxLength={19}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs font-mono tracking-wider focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Cardholder Full Name</label>
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Name as printed on card"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Expiry Date (MM/YY)</label>
                      <input
                        type="text"
                        required
                        value={expiryDate}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs font-mono text-center focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">CVV / Security Code</label>
                      <input
                        type="password"
                        required
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="3 or 4 digits"
                        maxLength={4}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs font-mono text-center focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Saudi Central Bank (SAMA) standard 256-bit encrypted checkout.</span>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:brightness-110 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Authorizing Payment with Card Issuer...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pay {formatSar(bookingData.totalAmountSar)} via Credit Card</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 2: BANK TRANSFER */}
            {paymentTab === 'bank' && (
              <form onSubmit={handleProcessBankTransfer} className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-300">Select Corporate Bank for Wire Transfer:</p>
                  
                  {/* Bank Accounts List */}
                  <div className="space-y-2">
                    {/* Al Rajhi Bank */}
                    <div
                      onClick={() => setSelectedBank('alrajhi')}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        selectedBank === 'alrajhi'
                          ? 'bg-[#0f2454] border-[#d4af37]'
                          : 'bg-[#050c1e] border-[#1d3a74]'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-1">
                        <span className="font-bold text-white text-xs">Al Rajhi Bank (مصرف الراجحي)</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyIban('SA4480000456608010123456', 'alrajhi');
                          }}
                          className="flex items-center gap-1 text-[10px] text-[#f3e5ab] hover:underline font-bold"
                        >
                          {copiedIban === 'alrajhi' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedIban === 'alrajhi' ? 'Copied!' : 'Copy IBAN'}</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono">IBAN: SA44 8000 0456 6080 1012 3456</p>
                      <p className="text-[10px] text-slate-400">Account: NAJMAT SAFAR SERVICE COMPANY</p>
                    </div>

                    {/* SNB AlAhli Bank */}
                    <div
                      onClick={() => setSelectedBank('snb')}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        selectedBank === 'snb'
                          ? 'bg-[#0f2454] border-[#d4af37]'
                          : 'bg-[#050c1e] border-[#1d3a74]'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-1">
                        <span className="font-bold text-white text-xs">SNB AlAhli (البنك الأهلي السعودي)</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyIban('SA1210000001234567890123', 'snb');
                          }}
                          className="flex items-center gap-1 text-[10px] text-[#f3e5ab] hover:underline font-bold"
                        >
                          {copiedIban === 'snb' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedIban === 'snb' ? 'Copied!' : 'Copy IBAN'}</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono">IBAN: SA12 1000 0001 2345 6789 0123</p>
                      <p className="text-[10px] text-slate-400">Account: NAJMAT SAFAR SERVICE COMPANY</p>
                    </div>

                    {/* Riyad Bank */}
                    <div
                      onClick={() => setSelectedBank('riyad')}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        selectedBank === 'riyad'
                          ? 'bg-[#0f2454] border-[#d4af37]'
                          : 'bg-[#050c1e] border-[#1d3a74]'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-1">
                        <span className="font-bold text-white text-xs">Riyad Bank (بنك الرياض)</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyIban('SA8820000001987654321098', 'riyad');
                          }}
                          className="flex items-center gap-1 text-[10px] text-[#f3e5ab] hover:underline font-bold"
                        >
                          {copiedIban === 'riyad' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedIban === 'riyad' ? 'Copied!' : 'Copy IBAN'}</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-300 font-mono">IBAN: SA88 2000 0001 9876 5432 1098</p>
                      <p className="text-[10px] text-slate-400">Account: NAJMAT SAFAR SERVICE COMPANY</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Bank Transfer Reference / Transaction ID</label>
                    <input
                      type="text"
                      required
                      value={bankTransferRef}
                      onChange={(e) => setBankTransferRef(e.target.value)}
                      placeholder="e.g. TXN-10984218 / Slip Number"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs font-mono focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Depositor Name on Wire Receipt</label>
                    <input
                      type="text"
                      required
                      value={bankDepositorName}
                      onChange={(e) => setBankDepositorName(e.target.value)}
                      placeholder="Account holder who made transfer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Submitting Transfer Slip...</span>
                  ) : (
                    <>
                      <FileCheck className="w-4 h-4" />
                      <span>Confirm Bank Wire Transfer ({formatSar(bookingData.totalAmountSar)})</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 3: TENTATIVE / PAY LATER */}
            {paymentTab === 'tentative' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#0b1c40] border border-[#234283] space-y-2">
                  <div className="flex items-center gap-2 text-[#f3e5ab] font-bold text-xs">
                    <Clock className="w-4 h-4 text-[#d4af37]" />
                    <span>24-Hour Courtesy Reservation Hold</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Place a tentative booking lock on the requested inventory. Your dates and rates are held while our Reservations Manager reviews your flight vouchers or visa documents.
                  </p>
                  <ul className="space-y-1 text-xs text-slate-300 pt-1">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>No immediate card charge required</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Pay balance upon arrival in Makkah / Madinah or via WhatsApp invoice</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={handleProcessTentative}
                  disabled={isProcessing}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#b8860b] to-[#d4af37] hover:brightness-110 active:scale-[0.99] text-[#070e22] font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#d4af37]/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Securing Tentative Hold...</span>
                  ) : (
                    <>
                      <Clock className="w-4 h-4" />
                      <span>Confirm Tentative Booking Request</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
