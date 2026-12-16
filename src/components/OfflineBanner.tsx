import { useEffect, useRef, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

/**
 * Offline indicator: a slim banner while the device is offline (lessons and
 * stories keep working from the service-worker cache), plus a brief
 * "back online" confirmation when the connection returns.
 */
export function OfflineBanner() {
  const { t } = useSettings();
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  const [showBackOnline, setShowBackOnline] = useState(false);
  const wasOffline = useRef(false);

  useEffect(() => {
    const goOffline = () => {
      wasOffline.current = true;
      setShowBackOnline(false);
      setOnline(false);
    };
    const goOnline = () => {
      setOnline(true);
      if (wasOffline.current) {
        wasOffline.current = false;
        setShowBackOnline(true);
      }
    };
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  useEffect(() => {
    if (!showBackOnline) return;
    const timer = window.setTimeout(() => setShowBackOnline(false), 3500);
    return () => window.clearTimeout(timer);
  }, [showBackOnline]);

  if (online && !showBackOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+6.5rem)] z-[70] mx-auto flex max-w-md items-center gap-2.5 rounded-2xl border p-3.5 shadow-2xl backdrop-blur md:bottom-5 md:left-5 md:right-auto md:mx-0 ${
        online
          ? 'border-jade/30 bg-[rgba(10,18,15,.97)] text-jade'
          : 'border-amber-300/30 bg-[rgba(20,16,8,.97)] text-amber-200'
      }`}
    >
      {online ? <Wifi size={16} aria-hidden="true" /> : <WifiOff size={16} aria-hidden="true" />}
      <p className="text-xs leading-relaxed">
        {online
          ? t('Back online. Your progress will sync again.')
          : t('You are offline. Lessons and stories still work from this device.')}
      </p>
    </div>
  );
}
