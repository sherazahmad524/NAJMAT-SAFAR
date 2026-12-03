import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  X,
  Info,
  Zap,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AndroidInstallBannerProps {
  onDismiss?: () => void;
  language?: 'en' | 'ar';
}

export const AndroidInstallBanner: React.FC<AndroidInstallBannerProps> = ({
  language = 'en',
}) => {
  const {
    isInstallable,
    isInstalled,
    isStandalone,
    isEmbeddedIframe,
    showManualGuide,
    setShowManualGuide,
    installSuccessToast,
    install,
  } = usePWAInstall();

  const [dismissed, setDismissed] = useState<boolean>(false);
  const [isInstalling, setIsInstalling] = useState<boolean>(false);
  const isAr = language === 'ar';

  const handleInstallClick = async () => {
    if (!isInstallable) {
      setShowManualGuide(true);
      return;
    }
    setIsInstalling(true);
    try {
      await install();
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <>
      {/* Standalone / Installed Indicator */}
      {(isStandalone || isInstalled) && !dismissed && (
        <div className="no-print bg-gradient-to-r from-emerald-950/80 via-emerald-900/60 to-slate-950 border-b border-emerald-500/30 px-4 py-1.5 text-xs">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-300">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-medium">
                {isAr
                  ? 'تطبيق نجمة سفر مثبت ويعمل كرمز هاتف مستقل مع تشفير البيانات دون اتصال'
                  : 'Android App Installed • Active Standalone Mode with Encrypted Offline Storage'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="text-slate-400 hover:text-white p-1 rounded transition"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Install Announcement Banner */}
      {!isStandalone && !isInstalled && !dismissed && (
        <aside
          aria-label="App installation announcement"
          className="no-print relative bg-gradient-to-r from-amber-950/90 via-slate-900/95 to-indigo-950/90 border-b border-amber-500/30 shadow-lg"
        >
          <div className="max-w-7xl mx-auto px-4 py-2 sm:py-2.5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              {/* Left badge & details */}
              <div className="flex items-center gap-3">
                <div className="relative shrink-0 w-11 h-11 rounded-xl bg-slate-800/90 border border-amber-500/40 p-1.5 shadow-inner flex items-center justify-center">
                  <img
                    src="/pwa-192x192.png"
                    alt="Najmat Safar Icon"
                    className="w-full h-full object-contain rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/icon.svg';
                    }}
                  />
                  <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-black text-[9px] font-bold px-1 rounded-full border border-slate-900">
                    APK
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
                      {isAr ? 'تثبيت تطبيق نجمة سفر للأندرويد' : 'Install Najmat Safar Android App'}
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        <Zap className="w-2.5 h-2.5" />
                        1-Tap Direct
                      </span>
                    </h2>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5 max-w-xl line-clamp-1 sm:line-clamp-none">
                    {isAr
                      ? 'تثبيت فوري ومباشر على الشاشة الرئيسية بدون متجر • تشفير كامل دون اتصال بالإنترنت'
                      : 'Direct one-tap install from browser to home screen • Works offline with secure encrypted bookings vault.'}
                  </p>
                </div>
              </div>

              {/* Right actions */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowManualGuide(true)}
                  className="text-xs text-slate-300 hover:text-white px-2.5 py-2 rounded-lg bg-slate-800/70 border border-slate-700/80 hover:bg-slate-700/60 transition flex items-center gap-1.5"
                  title="Installation instructions"
                >
                  <Info className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">{isAr ? 'طريقة التثبيت' : 'Guide'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleInstallClick}
                  disabled={isInstalling}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-md hover:shadow-amber-500/20 transition active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {isInstalling
                      ? (isAr ? 'جاري التثبيت...' : 'Installing...')
                      : (isAr ? 'تثبيت على الهاتف بنقرة واحدة' : 'Install to Home Screen')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800/60 transition"
                  aria-label="Dismiss banner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Manual Installation Guide Modal (accessible even if top banner is dismissed) */}
      {showManualGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowManualGuide(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              aria-label="Close installation guide"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? 'تثبيت التطبيق على جهازك' : 'Install Najmat Safar to Home Screen'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? 'خطوات التثبيت المباشر على الجوال والكمبيوتر' : 'Direct Browser to Mobile & Desktop Installation'}
                </p>
              </div>
            </div>

            {!isInstallable && (
              <div className="mb-3.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                {isEmbeddedIframe
                  ? (isAr
                      ? 'التثبيت التلقائي بنقرة واحدة يتفعل عند فتح التطبيق مباشرة في متصفح Chrome أو Safari خارج نافذة المعاينة المدمجة.'
                      : '1-tap browser install activates when this app is opened directly in Chrome or Safari outside an embedded preview window.')
                  : (isAr
                      ? 'متصفحك الحالي يتطلب التثبيت اليدوي من قائمة المتصفح أدناه.'
                      : 'Your current browser requires adding to Home Screen via the browser menu steps below.')}
              </div>
            )}

            <div className="space-y-3.5 text-xs text-slate-300">
              {/* Android Card */}
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between text-amber-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
                    Android (Chrome / Samsung Internet)
                  </span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">
                    Recommended
                  </span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-300 pl-1">
                  <li>
                    Open this app URL directly in Chrome on your phone or desktop.
                  </li>
                  <li>
                    Tap the browser&apos;s <strong>three dots (⋮)</strong> menu at top right.
                  </li>
                  <li>
                    Choose <strong>&ldquo;Install app&rdquo;</strong> or <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                  </li>
                  <li>
                    Confirm <strong>&ldquo;Install&rdquo;</strong> — the app appears on your home screen.
                  </li>
                </ol>
              </div>

              {/* iOS Card */}
              <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/50 space-y-2">
                <div className="flex items-center text-slate-300 font-semibold">
                  <span>Apple iOS (Safari on iPhone / iPad)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-400 pl-1">
                  <li>Tap the <strong>Share</strong> button (square with arrow) in Safari.</li>
                  <li>Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.</li>
                  <li>Tap <strong>&ldquo;Add&rdquo;</strong> at top right to finalize.</li>
                </ol>
              </div>

              {/* Security feature summary */}
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-[11px] text-emerald-200">
                  <strong>Security Guarantee:</strong> All bookings, pilgrim passport details, and manager records are stored safely on your device.
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              {isInstallable && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  disabled={isInstalling}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  {isAr ? 'تثبيت التطبيق الآن' : 'Install Now'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowManualGuide(false)}
                className={`${isInstallable ? 'px-4' : 'w-full'} py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer`}
              >
                {isAr ? 'إغلاق' : 'Close Guide'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {installSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-xl bg-emerald-600 text-white shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <div className="text-xs">
            <p className="font-bold">App Installed Successfully!</p>
            <p className="text-emerald-100">Najmat Safar is now available directly on your phone home screen.</p>
          </div>
        </div>
      )}
    </>
  );
};
