import { motion } from 'framer-motion';
import { AtmosphericMotes, WaveDivider } from './MotionPrimitives';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  bottomColor?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  bottomColor = '#FFFFFF',
}: PageHeaderProps) {
  return (
    <section className="relative surface-emerald-banner text-white overflow-hidden pt-12 sm:pt-16">
      <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-60" />
      <AtmosphericMotes />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
        {eyebrow && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="text-xs sm:text-sm font-medium text-[#E6C778] mb-5 tracking-wide"
          >
            {eyebrow}
          </motion.p>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.36] max-w-3xl"
        >
          {title}
        </motion.h1>
        {description && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 text-base sm:text-lg text-[#D8E7DF] max-w-2xl leading-[1.85]"
          >
            {description}
          </motion.p>
        )}
      </div>

      <WaveDivider bottomColor={bottomColor} accentLine />
    </section>
  );
}
