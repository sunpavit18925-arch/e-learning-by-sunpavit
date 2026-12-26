'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    YT?: {
      Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
    __ytApiPromise?: Promise<void>;
  }
}

interface YTPlayer {
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  destroy: () => void;
}

const REQUIRED_RATIO = 0.8; // 80% watched required to complete
const SEEK_TOLERANCE_SEC = 3;

function loadYouTubeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (window.__ytApiPromise) return window.__ytApiPromise;

  window.__ytApiPromise = new Promise<void>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return window.__ytApiPromise;
}

export default function TrackedVideoPlayer({
  videoId,
  title,
  completed,
  onComplete,
}: {
  videoId: string;
  title: string;
  completed: boolean;
  onComplete: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(completed);
  const onCompleteRef = useRef(onComplete);
  const maxWatchedRef = useRef(0);
  const lastTimeRef = useRef(0);

  const [progressPct, setProgressPct] = useState(completed ? 100 : 0);
  const [seekWarning, setSeekWarning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    completedRef.current = completed;
    if (completed) setProgressPct(100);
  }, [completed]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    let mounted = true;
    let player: YTPlayer | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let warnTimer: ReturnType<typeof setTimeout> | undefined;

    loadYouTubeApi().then(() => {
      if (!mounted || !containerRef.current || !window.YT?.Player) return;

      const mountEl = document.createElement('div');
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(mountEl);

      player = new window.YT.Player(mountEl, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onStateChange(event: { data: number }) {
            const states = window.YT?.PlayerState;
            if (!states) return;
            setIsPlaying(event.data === states.PLAYING);

            if (event.data === states.ENDED && !completedRef.current) {
              setProgressPct(100);
              completedRef.current = true;
              onCompleteRef.current();
            }
          },
        },
      });

      timer = setInterval(() => {
        if (!player || !mounted) return;
        const duration = player.getDuration?.() || 0;
        const current = player.getCurrentTime?.() || 0;
        if (duration <= 0) return;

        // Ignore tracking while tab is hidden (prevents passive background watching)
        if (document.hidden) return;

        // Anti-seek: prevent skipping ahead beyond watched range until lesson is completed
        if (!completedRef.current && current > maxWatchedRef.current + SEEK_TOLERANCE_SEC) {
          player.seekTo(maxWatchedRef.current, true);
          setSeekWarning(true);
          if (warnTimer) clearTimeout(warnTimer);
          warnTimer = setTimeout(() => setSeekWarning(false), 3500);
          return;
        }

        // Only advance maxWatched for normal playback progression
        const delta = current - lastTimeRef.current;
        if (delta > 0 && delta <= 2.5) {
          maxWatchedRef.current = Math.max(maxWatchedRef.current, current);
        }
        lastTimeRef.current = current;

        if (!completedRef.current) {
          const pct = Math.min(100, Math.round((maxWatchedRef.current / duration) * 100));
          setProgressPct(pct);
          if (maxWatchedRef.current / duration >= REQUIRED_RATIO) {
            completedRef.current = true;
            setProgressPct(100);
            onCompleteRef.current();
          }
        }
      }, 1000);
    });

    return () => {
      mounted = false;
      if (timer) clearInterval(timer);
      if (warnTimer) clearTimeout(warnTimer);
      try {
        player?.destroy();
      } catch {}
    };
  }, [videoId]);

  return (
    <div className="space-y-3">
      <div className="relative w-full overflow-hidden rounded-2xl bg-black aspect-video max-w-3xl mx-auto">
        <div ref={containerRef} title={title} className="w-full h-full" />
      </div>

      <div className="max-w-3xl mx-auto space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            {completed ? (
              <>
                <i className="fa-solid fa-circle-check text-emerald-500" aria-hidden="true" />
                รับชมครบตามเกณฑ์แล้ว
              </>
            ) : (
              <>
                <i
                  className={`fa-solid ${isPlaying && !tabHidden ? 'fa-play text-indigo-500' : 'fa-pause text-slate-400'}`}
                  aria-hidden="true"
                />
                {tabHidden
                  ? 'หยุดนับเวลาชั่วคราว (สลับแท็บอยู่)'
                  : `รับชมจริง ${progressPct}% (ครบ 80% เพื่อบันทึกว่าเรียนจบ)`}
              </>
            )}
          </span>
          <span className="text-slate-400">ป้องกันการกรอข้าม</span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              completed ? 'bg-emerald-500' : 'bg-indigo-600'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {seekWarning && (
          <p
            role="status"
            className="text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2"
          >
            <i className="fa-solid fa-shield-halved mr-1.5" aria-hidden="true" />
            กรุณารับชมวิดีโอตามลำดับ ระบบป้องกันการกรอข้ามช่วงที่ยังไม่ได้ดู
          </p>
        )}
      </div>
    </div>
  );
}
