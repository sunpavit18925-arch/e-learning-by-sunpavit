'use client';

import { useEffect, useState } from 'react';

const SHOW_DELAY_MS = 800;
const RETRY_INTERVAL_MS = 2500;
const REQUEST_TIMEOUT_MS = 15000;
const ALLOW_DISMISS_AFTER_MS = 20000;
const MAX_WAIT_SECONDS = 90;

export default function ServerWakeBanner() {
  const [visible, setVisible] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [canDismiss, setCanDismiss] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let ready = false;
    let startedAt = Date.now();
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    let tickTimer: ReturnType<typeof setInterval> | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let activeController: AbortController | undefined;

    const cleanupTimers = () => {
      if (showTimer) clearTimeout(showTimer);
      if (tickTimer) clearInterval(tickTimer);
      if (retryTimer) clearTimeout(retryTimer);
      if (activeController) activeController.abort();
    };

    const markReady = () => {
      ready = true;
      cleanupTimers();
      if (!cancelled) {
        setVisible(false);
        setTimedOut(false);
      }
    };

    const ping = async () => {
      if (cancelled || ready) return;
      const controller = new AbortController();
      activeController = controller;
      const reqTimeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const res = await fetch('/api/health', {
          cache: 'no-store',
          signal: controller.signal,
        });
        clearTimeout(reqTimeout);
        if (res.ok) {
          markReady();
          return;
        }
        // Misconfigured proxy (e.g. missing BACKEND_URL on Vercel returns 404 immediately)
        if (res.status === 404) {
          setCanDismiss(true);
          setTimedOut(true);
          return;
        }
      } catch {
        clearTimeout(reqTimeout);
      }

      if (cancelled || ready) return;
      const ms = Date.now() - startedAt;
      if (ms >= ALLOW_DISMISS_AFTER_MS) setCanDismiss(true);
      if (ms / 1000 >= MAX_WAIT_SECONDS) {
        setTimedOut(true);
        return;
      }
      retryTimer = setTimeout(ping, RETRY_INTERVAL_MS);
    };

    // Show the wake modal only if the backend does not respond promptly.
    showTimer = setTimeout(() => {
      if (!cancelled && !ready) {
        setVisible(true);
        setElapsed(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
        tickTimer = setInterval(() => {
          if (cancelled || ready) return;
          setElapsed(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
        }, 1000);
      }
    }, SHOW_DELAY_MS);

    ping();

    return () => {
      cancelled = true;
      cleanupTimers();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wake-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-md"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 px-6 sm:px-8 py-8 text-center">
        {/* Spinner */}
        <div className="flex justify-center mb-5" aria-hidden="true">
          <div className="w-12 h-12 rounded-full border-4 border-blue-100 dark:border-blue-900/60 border-t-blue-600 dark:border-t-blue-400 animate-spin" />
        </div>

        {/* Heading */}
        <h2
          id="wake-modal-title"
          className="text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight"
        >
          กำลังปลุกเซิร์ฟเวอร์ Backend...
        </h2>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          {timedOut
            ? 'ใช้เวลานานกว่าปกติ สามารถกดปิดและลองใหม่อีกครั้งได้'
            : `กำลังเชื่อมต่อ (${elapsed} วินาที)...`}
        </p>

        {/* Info Box */}
        <div className="mt-6 text-left rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5 text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2 font-bold text-blue-600 dark:text-blue-400 text-sm">
            <i className="fa-solid fa-circle-info shrink-0" aria-hidden="true" />
            <span>แจ้งเตือน Render Free Tier (Cold Start)</span>
          </div>
          <p>
            เนื่องจาก Backend ใช้ <strong className="font-semibold text-slate-800 dark:text-slate-100">Render Free Tier</strong>{' '}
            การโหลดครั้งแรกหลังจากที่ไม่ได้ใช้งานนาน อาจใช้เวลาปลุกระบบประมาณ{' '}
            <strong className="font-semibold text-slate-800 dark:text-slate-100">10–15 วินาที</strong>{' '}
            (เปิดใช้งานทันทีในช่วง 08:00 – 20:00 น.)
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            The backend runs on the <strong className="font-semibold text-slate-700 dark:text-slate-200">Render Free Tier</strong>.
            Outside 08:00 – 20:00 ICT, the first request after inactivity may take{' '}
            <strong className="font-semibold text-slate-700 dark:text-slate-200">10–15 seconds</strong> to wake up.
          </p>
        </div>

        {canDismiss && (
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="mt-5 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition"
          >
            ปิดหน้าต่าง / Close
          </button>
        )}
      </div>
    </div>
  );
}
