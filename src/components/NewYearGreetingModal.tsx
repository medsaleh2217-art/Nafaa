import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, X } from 'lucide-react';
import { markNewYearGreetingSeen } from '../utils/greeting';

const VIDEO_SRC = '/assets/newyear-2027.mp4';
const VIDEO_POSTER = '/assets/newyear-2027-poster.jpg';

interface NewYearGreetingModalProps {
  logoUrl?: string;
  persistSeen?: boolean;
  onClose: () => void;
}

export function NewYearGreetingModal({
  persistSeen = true,
  onClose,
}: NewYearGreetingModalProps) {
  const [exiting, setExiting] = useState(false);
  const [needsPlayTap, setNeedsPlayTap] = useState(false);
  const closedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const dismiss = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
    }
    if (persistSeen) {
      markNewYearGreetingSeen();
    }
    setExiting(true);
    window.setTimeout(onClose, reducedMotion ? 120 : 420);
  }, [onClose, persistSeen, reducedMotion]);

  // Lock page scroll while greeting popup is visible and allow Escape to close
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dismiss]);

  // Autoplay immediately on mount:
  // 1) Try unmuted autoplay first so sound plays straight away whenever permitted.
  // 2) If a strict browser blocks unmuted autoplay before any user gesture,
  //    immediately fall back to muted autoplay so the video plays right away with NO play button needed,
  //    and silently unmute on the very first touch/click/key anywhere.
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');

    let cancelled = false;
    let cleanupGesture: (() => void) | null = null;

    const attachAutoUnmute = () => {
      const unlockSound = () => {
        const el = videoRef.current;
        if (!el || closedRef.current) {
          cleanupGesture?.();
          cleanupGesture = null;
          return;
        }
        el.muted = false;
        el.volume = 1;
        if (el.paused) {
          void el.play().then(() => {
            if (!cancelled) setNeedsPlayTap(false);
          }).catch(() => {});
        }
        if (!el.muted) {
          cleanupGesture?.();
          cleanupGesture = null;
        }
      };

      const events: Array<keyof WindowEventMap> = [
        'pointerdown',
        'touchstart',
        'touchend',
        'click',
        'keydown',
      ];
      events.forEach((evt) => window.addEventListener(evt, unlockSound, { capture: true, passive: true }));
      cleanupGesture = () => {
        events.forEach((evt) => window.removeEventListener(evt, unlockSound, { capture: true }));
      };
    };

    const startPlayback = async () => {
      // Attempt 1: play immediately with full Arabic sound
      try {
        vid.muted = false;
        vid.volume = 1;
        await vid.play();
        if (!cancelled) {
          setNeedsPlayTap(false);
        }
        return;
      } catch {
        // Unmuted autoplay blocked by browser policy before first user gesture
      }

      // Attempt 2: immediately play muted so animation starts automatically with zero button press required
      try {
        vid.muted = true;
        await vid.play();
        if (!cancelled) {
          setNeedsPlayTap(false);
          attachAutoUnmute();
        }
      } catch {
        // Ultra-rare strict mode (e.g. battery saver blocking even muted video autoplay)
        if (!cancelled) {
          setNeedsPlayTap(true);
          attachAutoUnmute();
        }
      }
    };

    void startPlayback();

    return () => {
      cancelled = true;
      cleanupGesture?.();
    };
  }, []);

  const handleTapVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = false;
    vid.volume = 1;
    if (vid.paused) {
      void vid.play().then(() => {
        setNeedsPlayTap(false);
      }).catch(() => {});
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="فيديو تهنئة جمعية نافع بمناسبة العام الجديد 2027"
      dir="rtl"
      initial={{ opacity: 0 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: reducedMotion ? 0.12 : 0.38, ease: [0.16, 1, 0.3, 1] }}
      onClick={dismiss}
      className={`fixed inset-0 z-[95] flex items-center justify-center p-5 sm:p-8 bg-[#031F14]/56 backdrop-blur-[4px] select-none ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Compact floating video frame keeping the Home Page clearly visible around it */}
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 18 }}
        animate={
          exiting
            ? { opacity: 0, scale: 0.95, y: 10 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: reducedMotion ? 0.12 : 0.5, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[344px] sm:max-w-[600px] lg:max-w-[740px]"
      >
        {/* Crisp circular close button floating gracefully above the top-left corner */}
        <button
          type="button"
          onClick={dismiss}
          aria-label="إغلاق التهنئة والدخول إلى الموقع"
          className="absolute -top-11 start-0 z-20 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#063A26]/85 hover:bg-[#E9C85D] text-white hover:text-[#053A26] border border-[#E9C85D]/45 shadow-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Refined 16:9 gold-rimmed floating video surface */}
        <div
          onClick={handleTapVideo}
          className="relative w-full aspect-video rounded-[18px] sm:rounded-[22px] overflow-hidden border border-[#E9C85D]/60 bg-[#032518] shadow-[0_28px_75px_-16px_rgba(2,24,15,0.72),0_0_0_1px_rgba(255,255,255,0.12)] cursor-pointer"
        >
          <video
            ref={videoRef}
            src={VIDEO_SRC}
            poster={VIDEO_POSTER}
            autoPlay
            playsInline
            preload="auto"
            onPlay={() => setNeedsPlayTap(false)}
            onEnded={dismiss}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration > 1 && v.currentTime >= v.duration - 0.08) {
                dismiss();
              }
            }}
            onError={dismiss}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Shown ONLY in rare strict device modes where even muted video autoplay is blocked */}
        {needsPlayTap && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleTapVideo}
              aria-label="تشغيل الفيديو"
              className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#E9C85D] hover:bg-[#f2d677] text-[#053A26] border border-white/40 shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition-transform hover:scale-105 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current ms-0.5" />
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
