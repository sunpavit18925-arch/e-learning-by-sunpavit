'use client';

import { useEffect, useState } from 'react';

const DISMISS_KEY = 'elearning-wake-banner-dismissed';

function isOutsideActiveHours(): boolean {
  try {
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Bangkok',
      hour: '2-digit',
      hour12: false,
    }).format(new Date());
    const hour = Number(hourStr);
    if (Number.isNaN(hour)) return false;
    return hour < 8 || hour >= 20;
  } catch {
    return false;
  }
}

export default function ServerWakeBanner() {
  const [dismissed, setDismissed] = useState(false);
  const [offHours, setOffHours] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1') {
        setDismissed(true);
        return;
      }
    } catch {}
    setOffHours(isOutsideActiveHours());
    const timer = setInterval(() => setOffHours(isOutsideActiveHours()), 60_000);
    return () => clearInterval(timer);
  }, []);

  if (dismissed) return null;

  const isAlert = offHours === true;

  function handleDismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {}
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={
        isAlert
          ? 'border-b border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/70 text-amber-900 dark:text-amber-100'
          : 'border-b border-sky-200 dark:border-sky-900 bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-100'
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-start justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-start gap-2.5 min-w-0">
          <i
            className={`fa-solid ${isAlert ? 'fa-clock text-amber-600 dark:text-amber-400' : 'fa-circle-info text-sky-600 dark:text-sky-400'} mt-0.5 shrink-0`}
            aria-hidden="true"
          />
          <div className="space-y-0.5 leading-snug">
            <p className="font-medium">
              แจ้งเตือน: เนื่องจากระบบใช้งานบน Free Tier เซิร์ฟเวอร์อาจใช้เวลาปลุกประมาณ 10–15 วินาที นอกช่วงเวลา 08.00–20.00 น. (เวลาประเทศไทย)
            </p>
            <p className="opacity-85 text-[11px] sm:text-xs">
              Notice: Since this service runs on a free tier, the server may take 10–15 seconds to wake up outside 08:00–20:00 (ICT, GMT+7).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="ปิดการแจ้งเตือน / Dismiss notice"
          className="shrink-0 p-1 rounded-lg opacity-70 hover:opacity-100 transition"
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
