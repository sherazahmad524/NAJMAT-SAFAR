import { useEffect, useState, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PWAInstallSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
  isStandalone: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  isEmbeddedIframe: boolean;
  showManualGuide: boolean;
  installSuccessToast: boolean;
}

const listeners = new Set<() => void>();
let initialized = false;

const state: PWAInstallSnapshot = {
  deferredPrompt: null,
  isInstalled: false,
  isStandalone: false,
  isAndroid: false,
  isIOS: false,
  isEmbeddedIframe: false,
  showManualGuide: false,
  installSuccessToast: false,
};

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function initGlobalListeners() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const standaloneCheck =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.includes('android-app://');

  const ua = navigator.userAgent.toLowerCase();
  let embedded = false;
  try {
    embedded = window.self !== window.top;
  } catch {
    embedded = true;
  }

  state.isStandalone = standaloneCheck;
  state.isInstalled = standaloneCheck;
  state.isAndroid = /android/.test(ua);
  state.isIOS = /iphone|ipad|ipod/.test(ua);
  state.isEmbeddedIframe = embedded;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    state.deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    state.isInstalled = true;
    state.isStandalone = true;
    state.deferredPrompt = null;
    state.showManualGuide = false;
    state.installSuccessToast = true;
    notifyListeners();
    window.setTimeout(() => {
      state.installSuccessToast = false;
      notifyListeners();
    }, 5000);
  });
}

function setShowManualGuideGlobal(open: boolean) {
  state.showManualGuide = open;
  notifyListeners();
}

export function usePWAInstall() {
  const [, setVersion] = useState(0);

  useEffect(() => {
    initGlobalListeners();
    const listener = () => setVersion((v) => v + 1);
    listeners.add(listener);
    // Sync initial state detected during initGlobalListeners
    listener();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    if (!state.deferredPrompt) {
      setShowManualGuideGlobal(true);
      return false;
    }

    try {
      await state.deferredPrompt.prompt();
      const choice = await state.deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        state.isInstalled = true;
        state.deferredPrompt = null;
        state.showManualGuide = false;
        notifyListeners();
        return true;
      }
      return false;
    } catch (err) {
      console.warn('[PWA] Direct install prompt error:', err);
      setShowManualGuideGlobal(true);
      return false;
    }
  }, []);

  return {
    isInstallable: !!state.deferredPrompt,
    isInstalled: state.isInstalled,
    isStandalone: state.isStandalone,
    isAndroid: state.isAndroid,
    isIOS: state.isIOS,
    isEmbeddedIframe: state.isEmbeddedIframe,
    showManualGuide: state.showManualGuide,
    setShowManualGuide: setShowManualGuideGlobal,
    installSuccessToast: state.installSuccessToast,
    install,
  };
}
