import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';

const INTRO_SESSION_KEY = 'nafe_intro_seen_v4';
const INTRO_DURATION_MS = 4000;

interface IntroSplashProps {
  logoUrl?: string;
  onFinish: () => void;
}

export function shouldShowIntro(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    markIntroSeen();
    return false;
  }
  if (params.get('greeting') === '1') {
    return false;
  }
  if (window.location.pathname !== '/') return false;
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // Ignore sessionStorage restrictions
  }
}

/**
 * 4-second interactive splash matching the user's attached reference:
 * full-bleed emerald top half sweeping down via a gold-edged convex curve
 * into a pure white bottom half, with the centered official Nafe emblem
 * inside an animated orbital squircle frame and a slim progress bar below.
 */
export function IntroSplash({ logoUrl = OFFICIAL_LOGO_PATH, onFinish }: IntroSplashProps) {
  const [exiting, setExiting] = useState(false);
  const finishedRef = useRef(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Interactive pointer tilt & parallax for the centered emblem
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 100, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 100, damping: 20 });
  const logoX = useTransform(smoothX, [-1, 1], [-14, 14]);
  const logoY = useTransform(smoothY, [-1, 1], [-10, 10]);
  const rotateY = useTransform(smoothX, [-1, 1], [-12, 12]);
  const rotateX = useTransform(smoothY, [-1, 1], [10, -10]);
  const ringX = useTransform(smoothX, [-1, 1], [8, -8]);
  const ringY = useTransform(smoothY, [-1, 1], [6, -6]);

  const dismiss = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    markIntroSeen();
    setExiting(true);
    window.setTimeout(onFinish, reducedMotion ? 120 : 650);
  }, [onFinish, reducedMotion]);

  useEffect(() => {
    const timer = window.setTimeout(dismiss, reducedMotion ? 900 : INTRO_DURATION_MS);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dismiss, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    pointerX.set(x);
    pointerY.set(y);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="جمعية نافع للأعمال الخيرية"
      onPointerMove={handlePointerMove}
      onClick={dismiss}
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-[100] flex flex-col overflow-hidden bg-white select-none cursor-pointer ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Top Emerald Section with Seamless Gold-Edged Convex Bottom Cutout */}
      <motion.section
        initial={{ y: reducedMotion ? 0 : -14, opacity: reducedMotion ? 1 : 0.92 }}
        animate={exiting ? { y: '-12%', opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full h-[63%] sm:h-[66%] shrink-0 overflow-hidden flex items-center justify-center pb-14 sm:pb-20"
        style={{
          background:
            'linear-gradient(175deg, #034B31 0%, #076643 38%, #0E8458 76%, #149664 100%)',
        }}
      >
        {/* Subtle luminous emerald glow directly behind emblem */}
        <motion.div
          aria-hidden="true"
          style={reducedMotion ? undefined : { x: ringX, y: ringY }}
          className="pointer-events-none absolute top-[54%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] rounded-full bg-[radial-gradient(circle,rgba(167,237,205,0.22),rgba(19,150,100,0.08)_50%,transparent_72%)]"
        />

        {/* Centered Interactive Official Logo with Concentric Orbital Arcs */}
        <div className="relative z-10 mt-10 sm:mt-12 flex items-center justify-center">
          <motion.div
            style={
              reducedMotion
                ? undefined
                : { x: logoX, y: logoY, rotateX, rotateY, transformPerspective: 900 }
            }
            initial={reducedMotion ? { opacity: 1 } : { scale: 0.64, opacity: 0 }}
            animate={exiting ? { scale: 1.08, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{
              duration: exiting ? 0.38 : 0.9,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative flex items-center justify-center"
          >
            {/* Outer delicate pulsing ring */}
            <motion.span
              aria-hidden="true"
              animate={
                reducedMotion
                  ? undefined
                  : { scale: [0.96, 1.04, 0.96], opacity: [0.2, 0.36, 0.2] }
              }
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute w-[274px] h-[274px] sm:w-[366px] sm:h-[366px] rounded-full border border-white/25"
            />

            {/* Orbiting Mint-White Top Arc & Champagne-Gold Bottom Arc */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              className="absolute w-[236px] h-[236px] sm:w-[314px] sm:h-[314px]"
            >
              <path
                d="M 84 15 A 110 110 0 0 1 156 15"
                fill="none"
                stroke="#B6EAD1"
                strokeWidth="4.2"
                strokeLinecap="round"
                opacity="0.94"
              />
              <path
                d="M 156 225 A 110 110 0 0 1 84 225"
                fill="none"
                stroke="#DEC05A"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </motion.svg>

            {/* Secondary subtle counter-rotating thin orbit */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 280 280"
              animate={reducedMotion ? undefined : { rotate: -360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="absolute w-[262px] h-[262px] sm:w-[348px] sm:h-[348px]"
            >
              <circle
                cx="140"
                cy="140"
                r="134"
                fill="none"
                stroke="#E5C967"
                strokeWidth="1"
                strokeOpacity="0.35"
                strokeDasharray="6 14"
              />
            </motion.svg>

            {/* Crisp rounded-square white medallion preserving official Nafe logo unaltered */}
            <motion.div
              animate={
                reducedMotion
                  ? undefined
                  : {
                      y: [0, -5, 0],
                      boxShadow: [
                        '0 18px 46px -12px rgba(2,42,27,0.5), 0 0 0 3.5px rgba(255,255,255,0.92)',
                        '0 24px 56px -10px rgba(2,42,27,0.56), 0 0 0 4.5px rgba(233,200,93,0.72)',
                        '0 18px 46px -12px rgba(2,42,27,0.5), 0 0 0 3.5px rgba(255,255,255,0.92)',
                      ],
                    }
              }
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="relative bg-white rounded-[30px] sm:rounded-[34px] p-3.5 sm:p-5"
            >
              <img
                src={logoUrl || OFFICIAL_LOGO_PATH}
                alt="شعار جمعية نافع للأعمال الخيرية"
                className="w-28 h-28 sm:w-36 sm:h-36 object-contain"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Seamless Crisp White Bottom Cutout Carving the Gold-Edged Convex Arc */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="absolute -bottom-px inset-x-0 w-full h-[64px] sm:h-[96px] lg:h-[112px] pointer-events-none block z-20"
        >
          <path
            d="M0,18 C400,116 1040,116 1440,18 L1440,120 L0,120 Z"
            fill="#FFFFFF"
          />
          <motion.path
            d="M0,18 C400,116 1040,116 1440,18"
            fill="none"
            stroke="#DFC163"
            strokeWidth="3.5"
            initial={{ pathLength: reducedMotion ? 1 : 0, opacity: 0.45 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          />
        </svg>
      </motion.section>

      {/* Bottom Pure White Area with Slim 4-Second Emerald-to-Gold Progress Rail */}
      <div className="relative flex-1 bg-white flex flex-col items-center justify-end pb-14 sm:pb-16 px-6">
        <div className="w-40 sm:w-48 h-1.5 rounded-full bg-[#E8EFEA] overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: reducedMotion ? 0.85 : INTRO_DURATION_MS / 1000,
              ease: 'linear',
            }}
            style={{ transformOrigin: 'right center' }}
            className="h-full rounded-full bg-gradient-to-l from-[#0A6642] via-[#1B9062] to-[#DEC05A]"
          />
        </div>
      </div>
    </motion.div>
  );
}
