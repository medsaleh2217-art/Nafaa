import { type ReactNode, type MouseEvent } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: 'right center' }}
      className="fixed top-0 inset-x-0 h-[3px] z-[60] pointer-events-none bg-gradient-to-l from-[#065F46] via-[#C89B3C] to-[#E6C778]"
    />
  );
}

interface InteractiveCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Interactive pointer-reactive spotlight card with subtle spring lift.
 */
export function InteractiveCard({ children, className = '' }: InteractiveCardProps) {
  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--spot-x', `${x}%`);
    e.currentTarget.style.setProperty('--spot-y', `${y}%`);
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={`spotlight-surface ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface WaveDividerProps {
  topColor?: string;
  bottomColor?: string;
  flip?: boolean;
  accentLine?: boolean;
}

export function WaveDivider({
  bottomColor = '#FFFFFF',
  flip = false,
  accentLine = false,
}: WaveDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none pointer-events-none -mt-px ${
        flip ? 'rotate-180' : ''
      }`}
    >
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        className="w-full h-[38px] sm:h-[58px] lg:h-[72px] block"
      >
        <path
          d="M0,48 C280,92 520,2 820,46 C1080,84 1280,18 1440,52 L1440,84 L0,84 Z"
          fill={bottomColor}
        />
        {accentLine && (
          <path
            d="M0,48 C280,92 520,2 820,46 C1080,84 1280,18 1440,52"
            fill="none"
            stroke="#C89B3C"
            strokeWidth="1.75"
            strokeOpacity="0.65"
          />
        )}
      </svg>
    </div>
  );
}

const AMBIENT_MOTES = [
  { top: '16%', right: '10%', size: 5, delay: '0s', dur: '7s' },
  { top: '34%', right: '24%', size: 3, delay: '1.2s', dur: '6.2s' },
  { top: '62%', right: '16%', size: 4, delay: '2.1s', dur: '8.1s' },
  { top: '20%', right: '72%', size: 6, delay: '0.6s', dur: '7.4s' },
  { top: '55%', right: '86%', size: 3, delay: '1.7s', dur: '6.6s' },
  { top: '78%', right: '52%', size: 4, delay: '0.9s', dur: '7.9s' },
];

export function AtmosphericMotes() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {AMBIENT_MOTES.map((m, idx) => (
        <span
          key={idx}
          className="absolute rounded-full bg-[#E6C778]/75 animate-mote"
          style={
            {
              top: m.top,
              right: m.right,
              width: m.size,
              height: m.size,
              '--mote-delay': m.delay,
              '--mote-dur': m.dur,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function AnimatedPage({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
