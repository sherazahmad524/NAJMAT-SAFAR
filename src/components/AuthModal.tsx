import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Building2,
  Lock,
  Mail,
  Phone,
  Globe,
  Award,
  CheckCircle2,
  LogIn,
  UserPlus,
  ShieldCheck,
  Building,
  AlertCircle,
  Crown,
  KeyRound,
  Eye,
  EyeOff,
  TrendingUp,
  TableProperties,
} from 'lucide-react';
import { UserAccount, AppLanguage } from '../types/booking';

export type AuthAccountRole = 'customer' | 'agent' | 'admin';

export const ADMIN_USERNAME = 'sheraz.ahmad.5241';
export const ADMIN_EMAIL = 'sheraz.ahmad.5241@gmail.com';
export const ADMIN_REMEMBER_KEY = 'najmat_safar_admin_remember_token_v1';
export const ADMIN_AUTH_TOKEN_VALUE = 'authorized_sheraz_ahmad_2026';
const ADMIN_PASS_SHA256 = '225865305abb273276339e5e1dfed8ba6c4bede26de194d3b0f384bbb4a7994b';

async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal pure-TS SHA-256 fallback for insecure local contexts without crypto.subtle
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const utf8 = unescape(encodeURIComponent(input));
  const l = utf8.length * 8;
  const words: number[] = [];
  for (let i = 0; i < utf8.length; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | (utf8.charCodeAt(i) << (24 - (i % 4) * 8));
  }
  words[l >> 5] = (words[l >> 5] || 0) | (0x80 << (24 - (l % 32)));
  words[(((l + 64) >> 9) << 4) + 15] = l;
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < words.length; i += 16) {
    const w = new Array<number>(64);
    for (let t = 0; t < 16; t++) w[t] = words[i + t] || 0;
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onLoginSuccess: (user: UserAccount) => void;
  onLogout: () => void;
  noticeMessage?: string;
  initialRole?: AuthAccountRole;
  isAdminAuthenticated?: boolean;
  onAdminLoginSuccess?: () => void;
  onLockAdmin?: () => void;
  targetFeatureName?: string;
  language?: AppLanguage;
  onOpenAgentHub?: () => void;
  onNavigateToAdminTab?: (tab: 'admin' | 'masterlog') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onLogout,
  noticeMessage,
  initialRole = 'customer',
  isAdminAuthenticated = false,
  onAdminLoginSuccess,
  onLockAdmin,
  targetFeatureName = 'Admin Rates & Inventory Panel',
  language = 'en',
  onOpenAgentHub,
  onNavigateToAdminTab,
}) => {
  const isAr = language === 'ar';
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [selectedRole, setSelectedRole] = useState<AuthAccountRole>(initialRole);
  const [showSwitchAccountForm, setShowSwitchAccountForm] = useState(false);

  // Common customer / agent fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [country, setCountry] = useState('Saudi Arabia');

  // Agent specific fields
  const [agencyName, setAgencyName] = useState('');
  const [city, setCity] = useState('');
  const [licenseOrIata, setLicenseOrIata] = useState('');
  const [yearlyVolume, setYearlyVolume] = useState('100 - 500 Pilgrims/year');

  // Admin specific fields
  const [adminIdentifier, setAdminIdentifier] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminRememberMe, setAdminRememberMe] = useState(true);
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState(false);

  const [notification, setNotification] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedRole(initialRole);
      setErrorMessage(null);
      setNotification(null);
      setShowPassword(false);
      if (initialRole === 'admin') {
        setAuthMode('signin');
        setShowSwitchAccountForm(true);
      } else {
        setShowSwitchAccountForm(false);
      }
      try {
        const savedAdminUser = localStorage.getItem('najmat_safar_admin_saved_user');
        if (savedAdminUser) setAdminIdentifier(savedAdminUser);
      } catch {
        // ignore
      }
    }
  }, [isOpen, initialRole]);

  useEffect(() => {
    if (selectedRole === 'admin' && authMode === 'signup') {
      setAuthMode('signin');
    }
    setErrorMessage(null);
  }, [selectedRole, authMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (selectedRole === 'admin') {
      setIsVerifyingAdmin(true);
      const cleanUser = adminIdentifier.trim().toLowerCase();
      const cleanPass = adminPassword.trim();
      const isUserValid =
        cleanUser === ADMIN_USERNAME.toLowerCase() ||
        cleanUser === ADMIN_EMAIL.toLowerCase() ||
        cleanUser === 'reservations@najmatsafar.com';

      const passHash = await sha256Hex(cleanPass);
      const isPassValid = passHash === ADMIN_PASS_SHA256;

      if (isUserValid && isPassValid) {
        try {
          if (adminRememberMe) {
            localStorage.setItem(ADMIN_REMEMBER_KEY, ADMIN_AUTH_TOKEN_VALUE);
            localStorage.setItem('najmat_safar_admin_saved_user', adminIdentifier.trim());
          } else {
            localStorage.removeItem(ADMIN_REMEMBER_KEY);
          }
        } catch {
          // ignore
        }
        setIsVerifyingAdmin(false);
        setAdminPassword('');
        setNotification(
          isAr
            ? 'تم تسجيل دخول الإدارة بنجاح! مرحباً م. شيراز أحمد.'
            : 'Administrator access unlocked! Welcome, M Sheraz Ahmad.'
        );
        setTimeout(() => {
          setNotification(null);
          onAdminLoginSuccess?.();
          onClose();
        }, 500);
      } else {
        setIsVerifyingAdmin(false);
        setErrorMessage(
          isAr
            ? 'بيانات الدخول غير صحيحة. صلاحية الإدارة مخصصة للمشرف المعتمد فقط.'
            : 'Incorrect credentials. Administrator access is restricted strictly to M Sheraz Ahmad (Username: sheraz.ahmad.5241).'
        );
      }
      return;
    }

    const userRole = selectedRole === 'agent' ? 'agent' : 'customer';

    if (authMode === 'signin') {
      const existingName = email.split('@')[0] || 'Valued User';
      const resolvedRole = email.toLowerCase().includes('agent') ? 'agent' : userRole;

      const user: UserAccount = {
        id: `user-${Date.now()}`,
        role: resolvedRole,
        fullName: fullName || (resolvedRole === 'agent' ? 'Al-Madinah Travel Group' : existingName),
        email,
        whatsappNumber: whatsappNumber || '+92 329 4457498',
        country: country || 'Saudi Arabia',
        agencyName: resolvedRole === 'agent' ? agencyName || 'Global Umrah Partners' : undefined,
        licenseOrIata: resolvedRole === 'agent' ? licenseOrIata || 'IATA-98421' : undefined,
        createdAt: new Date().toISOString(),
      };

      onLoginSuccess(user);
      setNotification(
        `Welcome back, ${user.fullName}! Logged in as ${
          user.role === 'agent' ? 'B2B Travel Agent' : 'Direct Customer'
        }.`
      );
      setTimeout(() => {
        setNotification(null);
        onClose();
      }, 900);
    } else {
      const user: UserAccount = {
        id: `user-${Date.now()}`,
        role: userRole,
        fullName,
        email,
        whatsappNumber: whatsappNumber || '+92 329 4457498',
        country,
        city: userRole === 'agent' ? city : undefined,
        agencyName: userRole === 'agent' ? agencyName : undefined,
        licenseOrIata: userRole === 'agent' ? licenseOrIata : undefined,
        yearlyVolume: userRole === 'agent' ? yearlyVolume : undefined,
        createdAt: new Date().toISOString(),
      };

      onLoginSuccess(user);
      setNotification('Account registered successfully! Welcome to NAJMAT SAFAR.');
      setTimeout(() => {
        setNotification(null);
        onClose();
      }, 1000);
    }
  };

  const showActiveProfileOverview =
    !showSwitchAccountForm && (Boolean(currentUser) || (isAdminAuthenticated && initialRole === 'admin'));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-[#091533] border border-[#d4af37]/60 rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl relative my-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {showActiveProfileOverview ? (
          <div className="space-y-5 text-center">
            {currentUser ? (
              <>
                <div className="w-16 h-16 rounded-full bg-[#142956] text-[#d4af37] border-2 border-[#d4af37] flex items-center justify-center mx-auto text-2xl font-bold">
                  {currentUser.fullName.charAt(0).toUpperCase()}
                </div>

                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#142956] border border-[#274889] text-[#f3e5ab]">
                    {currentUser.role === 'agent' ? (
                      <>
                        <Building2 className="w-3.5 h-3.5 text-[#d4af37]" />
                        <span>Verified B2B Travel Agent</span>
                      </>
                    ) : (
                      <>
                        <User className="w-3.5 h-3.5 text-blue-400" />
                        <span>Direct Pilgrim / Customer</span>
                      </>
                    )}
                  </span>
                  <h2 className="text-xl font-bold text-white font-display pt-2">
                    {currentUser.fullName}
                  </h2>
                  <p className="text-xs text-slate-300">{currentUser.email}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#0c1836] border border-[#1e3a73] text-left text-xs space-y-2 text-slate-200">
                  <div className="flex justify-between">
                    <span className="text-slate-400">WhatsApp / Mobile:</span>
                    <span className="font-mono text-emerald-400 font-bold">
                      {currentUser.whatsappNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Country:</span>
                    <span>{currentUser.country}</span>
                  </div>
                  {currentUser.agencyName && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">Travel Agency:</span>
                      <span className="font-bold text-[#f3e5ab]">{currentUser.agencyName}</span>
                    </div>
                  )}
                  {currentUser.licenseOrIata && (
                    <div className="flex justify-between">
                      <span className="text-slate-400">License / IATA:</span>
                      <span className="font-mono">{currentUser.licenseOrIata}</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <div className="w-16 h-16 rounded-2xl bg-[#142956] text-[#d4af37] border-2 border-[#d4af37] flex items-center justify-center mx-auto">
                  <Crown className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-bold text-white font-display">
                  Administrator Session Active
                </h2>
                <p className="text-xs text-slate-300">
                  Signed in as M Sheraz Ahmad (sheraz.ahmad.5241)
                </p>
              </div>
            )}

            {currentUser?.role === 'agent' && onOpenAgentHub && (
              <button
                type="button"
                onClick={onOpenAgentHub}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#d4af37] to-amber-500 hover:brightness-110 text-[#070e22] font-extrabold text-xs shadow flex items-center justify-center gap-2 cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                <span>
                  {isAr ? 'حاسبة أرباح B2B والأسعار' : 'B2B Wholesale Hub & Margin Calc'}
                </span>
              </button>
            )}

            {isAdminAuthenticated && (
              <div className="p-3 rounded-xl bg-[#0e1e45] border border-[#d4af37]/50 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 font-bold text-[#f3e5ab]">
                    <Crown className="w-4 h-4 text-[#d4af37]" />
                    <span>{isAr ? 'جلسة الإدارة مفعّلة' : 'Admin Access Unlocked'}</span>
                  </span>
                  {onLockAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onLockAdmin();
                        onClose();
                      }}
                      className="px-3 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 text-rose-200 font-bold border border-rose-700/50 cursor-pointer"
                    >
                      {isAr ? 'قفل الإدارة' : 'Lock Admin'}
                    </button>
                  )}
                </div>
                {onNavigateToAdminTab && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateToAdminTab('admin')}
                      className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{isAr ? 'لوحة الأسعار' : 'Admin Panel'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateToAdminTab('masterlog')}
                      className="py-2 px-3 rounded-lg bg-[#142854] hover:bg-[#1f3e82] text-[#f3e5ab] font-bold border border-[#274889] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <TableProperties className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>{isAr ? 'سجل الحجوزات' : 'Master Log DB'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="pt-1 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowSwitchAccountForm(true);
                  setSelectedRole(isAdminAuthenticated ? 'customer' : 'admin');
                }}
                className="w-full py-2.5 rounded-xl bg-[#0e1f47] hover:bg-[#16306c] text-[#f3e5ab] font-bold text-xs border border-[#d4af37]/40 transition-colors cursor-pointer"
              >
                {isAr
                  ? 'تبديل الحساب (عميل / وكيل B2B / الإدارة)'
                  : 'Switch Role / Open Admin & B2B Sign In'}
              </button>

              <div className="flex gap-3">
                {currentUser && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-200 font-bold text-xs border border-rose-800/50 transition-colors cursor-pointer"
                  >
                    {isAr ? 'تسجيل الخروج' : 'Sign Out'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl bg-[#142956] hover:bg-[#1f3f80] text-white font-bold text-xs border border-[#274889] transition-colors cursor-pointer"
                >
                  {isAr ? 'إغلاق' : 'Close & Return'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center space-y-1 pr-6">
              <h2 className="text-lg sm:text-xl font-extrabold text-white font-display">
                {isAr ? 'بوابة الدخول والتسجيل الموحدة' : 'Unified Portal Sign In & Sign Up'}
              </h2>
              <p className="text-xs text-slate-300">
                {isAr
                  ? 'عميل مباشر · وكيل سفر B2B · دخول الإدارة في مكان واحد'
                  : 'Customer, Travel Agent B2B & Admin Login in one place'}
              </p>
            </div>

            {noticeMessage && (
              <div className="p-3.5 rounded-xl bg-amber-950/70 border border-[#d4af37]/60 text-amber-200 text-xs flex items-start gap-2.5 shadow-md">
                <AlertCircle className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-bold text-[#f3e5ab] block">Account Required</span>
                  <span>{noticeMessage}</span>
                </div>
              </div>
            )}

            {notification && (
              <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{notification}</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 3-Role Selector: Customer | Travel Agent B2B | Admin */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
                {isAr ? 'اختر نوع الحساب:' : 'Select Account Type:'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole('customer')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedRole === 'customer'
                      ? 'bg-[#0f2249] border-blue-500 text-white shadow-md'
                      : 'bg-[#0a1636] border-[#182e5b] text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="text-xs font-bold truncate">
                      {isAr ? 'عميل' : 'Customer'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    {isAr ? 'حجوزات التجزئة' : 'Direct bookings'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('agent')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedRole === 'agent'
                      ? 'bg-[#1e1c0e] border-[#d4af37] text-white shadow-md'
                      : 'bg-[#0a1636] border-[#182e5b] text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Building2 className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span className="text-xs font-bold text-[#f3e5ab] truncate">
                      {isAr ? 'وكيل B2B' : 'Agent B2B'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    {isAr ? 'أسعار الجملة' : 'Wholesale -10 SAR'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('admin')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedRole === 'admin'
                      ? 'bg-gradient-to-br from-[#2a1215] to-[#1a160a] border-[#d4af37] text-white shadow-md'
                      : 'bg-[#0a1636] border-[#182e5b] text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <Crown className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                    <span className="text-xs font-bold text-[#f3e5ab] truncate">
                      {isAr ? 'الإدارة' : 'Admin'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    {isAr ? 'تحكم الأسعار' : 'Rates & Master DB'}
                  </p>
                </button>
              </div>
            </div>

            {/* Sign In / Sign Up Switcher (Customer & Travel Agent B2B only) */}
            {selectedRole !== 'admin' && (
              <div className="flex rounded-xl bg-[#060e22] p-1 border border-[#172b54]">
                <button
                  type="button"
                  onClick={() => setAuthMode('signin')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    authMode === 'signin'
                      ? 'bg-[#142956] text-[#f3e5ab] shadow-sm border border-[#234283]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تسجيل الدخول' : 'Sign In'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    authMode === 'signup'
                      ? 'bg-[#142956] text-[#f3e5ab] shadow-sm border border-[#234283]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تسجيل جديد' : 'Register / Sign Up'}</span>
                </button>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {selectedRole === 'admin' ? (
                isAdminAuthenticated ? (
                  <div className="p-4 rounded-xl bg-[#0c1a3b] border border-[#d4af37]/60 text-center space-y-3">
                    <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Administrator session active (M Sheraz Ahmad)</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onAdminLoginSuccess?.();
                          onClose();
                        }}
                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#b8860b] to-[#d4af37] text-[#070e22] font-bold text-xs cursor-pointer"
                      >
                        Open {targetFeatureName}
                      </button>
                      {onLockAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            onLockAdmin();
                            onClose();
                          }}
                          className="px-4 py-2.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 text-rose-200 font-bold text-xs border border-rose-700/50 cursor-pointer"
                        >
                          Lock Admin
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="p-3 rounded-xl bg-[#0c1a3b] border border-[#d4af37]/40 text-xs text-slate-300">
                      <span className="font-bold text-[#f3e5ab] block">
                        M Sheraz Ahmad — Administrator Gate
                      </span>
                      <span className="text-[11px] text-slate-300">
                        Sign in to access <strong className="text-white">{targetFeatureName}</strong>.
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-1">
                        <User className="w-3.5 h-3.5 text-[#d4af37]" />
                        <span>Admin Username / Email *</span>
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={adminIdentifier}
                        onChange={(e) => setAdminIdentifier(e.target.value)}
                        placeholder="e.g. sheraz.ahmad.5241"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5 mb-1">
                        <KeyRound className="w-3.5 h-3.5 text-[#d4af37]" />
                        <span>Admin Password *</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="Enter admin password"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#050c1e] border border-[#1d3a74] text-white text-xs placeholder-slate-500 focus:outline-none focus:border-[#d4af37] pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={adminRememberMe}
                          onChange={(e) => setAdminRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded bg-[#070e22] border-[#224383] accent-[#d4af37] cursor-pointer"
                        />
                        <span className="text-xs text-slate-300 font-medium">
                          Remember me on this device
                        </span>
                      </label>
                      <span className="text-[10px] text-[#d4af37] font-mono">KSA Makkah Desk</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isVerifyingAdmin}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-[#b8860b] to-[#d4af37] hover:brightness-110 text-[#070e22] font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#d4af37]/20 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        {isVerifyingAdmin ? 'Verifying Credentials...' : 'Unlock Administrator Access'}
                      </span>
                    </button>
                  </div>
                )
              ) : (
                <>
                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        {selectedRole === 'agent'
                          ? 'Agent Representative Full Name *'
                          : 'Full Name *'}
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Tariq Mehmood"
                          className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                        />
                      </div>
                    </div>
                  )}

                  {authMode === 'signup' && selectedRole === 'agent' && (
                    <div className="space-y-3 p-3.5 rounded-xl bg-[#0c1836] border border-[#d4af37]/30">
                      <span className="text-[11px] font-bold text-[#d4af37] uppercase tracking-wider block">
                        B2B Agency Credentials
                      </span>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Travel Agency / Company Name *
                        </label>
                        <div className="relative">
                          <Building className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            required
                            value={agencyName}
                            onChange={(e) => setAgencyName(e.target.value)}
                            placeholder="e.g. Al-Farooq Travels & Tours"
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            Operating City *
                          </label>
                          <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. London / Lahore"
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">
                            IATA / Tourism License #
                          </label>
                          <div className="relative">
                            <Award className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              type="text"
                              value={licenseOrIata}
                              onChange={(e) => setLicenseOrIata(e.target.value)}
                              placeholder="e.g. IATA-48291"
                              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Expected Yearly Pilgrim Capacity
                        </label>
                        <select
                          value={yearlyVolume}
                          onChange={(e) => setYearlyVolume(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                        >
                          <option value="Under 100 Pilgrims/year">Under 100 Pilgrims / year</option>
                          <option value="100 - 500 Pilgrims/year">100 - 500 Pilgrims / year</option>
                          <option value="500 - 2,000 Pilgrims/year">500 - 2,000 Pilgrims / year</option>
                          <option value="2,000+ Pilgrims/year (Wholesale Group)">
                            2,000+ Pilgrims / year (Bulk Wholesale)
                          </option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@najmatsafar.com"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-9 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {authMode === 'signup' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          WhatsApp Number (with code) *
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400" />
                          <input
                            type="tel"
                            required
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value)}
                            placeholder="+92 329 4457498"
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Country of Residence / HQ
                        </label>
                        <div className="relative">
                          <Globe className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            placeholder="Saudi Arabia, UK, Pakistan..."
                            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#0e1d3f] border border-[#1e3a73] text-white focus:outline-none focus:border-[#d4af37]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {authMode === 'signin' ? (
                        <>
                          <LogIn className="w-4 h-4" />
                          <span>
                            Sign In to{' '}
                            {selectedRole === 'agent' ? 'B2B Agent Portal' : 'Customer Account'}
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-[#d4af37]" />
                          <span>
                            Register & Unlock{' '}
                            {selectedRole === 'agent' ? 'B2B Wholesale Rates' : 'Customer Account'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </form>

            {currentUser && showSwitchAccountForm && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowSwitchAccountForm(false)}
                  className="text-xs text-[#f3e5ab] hover:underline cursor-pointer"
                >
                  {isAr ? 'العودة إلى ملف الحساب النشط' : 'Back to Active Profile'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
