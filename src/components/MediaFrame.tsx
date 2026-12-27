import { useEffect, useState } from 'react';
import {
  BookOpen,
  FileText,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  Newspaper,
  PackageCheck,
  Users,
} from 'lucide-react';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';

interface MediaFrameProps {
  src?: string;
  alt: string;
  category?: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  variant?: 'card' | 'hero' | 'compact';
  showLogoWhenEmpty?: boolean;
}

function getProgramStyle(category?: string) {
  switch (category) {
    case 'رعاية الأيتام':
      return {
        Icon: HeartHandshake,
        bg: 'from-[#032B1E] via-[#065F46] to-[#0A7B5A]',
      };
    case 'التعليم':
      return {
        Icon: GraduationCap,
        bg: 'from-[#043D2B] via-[#075B43] to-[#042E21]',
      };
    case 'التعليم الشرعي':
      return {
        Icon: BookOpen,
        bg: 'from-[#022016] via-[#043D2B] to-[#065F46]',
      };
    case 'الإغاثة والتكافل':
      return {
        Icon: HandHeart,
        bg: 'from-[#054A36] via-[#032B1E] to-[#065F46]',
      };
    case 'التكافل الأسري':
      return {
        Icon: Users,
        bg: 'from-[#032B1E] via-[#04523A] to-[#022318]',
      };
    case 'توثيق رسمي':
      return {
        Icon: FileText,
        bg: 'from-[#054A33] via-[#0A6642] to-[#043624]',
      };
    case 'تغطية صحفية':
      return {
        Icon: Newspaper,
        bg: 'from-[#043D2B] via-[#0A6642] to-[#064A30]',
      };
    default:
      return {
        Icon: PackageCheck,
        bg: 'from-[#043D2B] via-[#032B1E] to-[#0A6E50]',
      };
  }
}

export function MediaFrame({
  src,
  alt,
  category,
  className = '',
  imgClassName = '',
  objectPosition = 'object-[50%_22%]',
  variant = 'card',
  showLogoWhenEmpty = false,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const hasValidSrc = Boolean(src && src.trim().length > 0 && !failed);

  if (hasValidSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#EDF3F0] ${className}`}>
        <img
          src={src}
          alt={alt}
          loading={variant === 'hero' ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${objectPosition} transition-transform duration-700 ease-out ${imgClassName}`}
        />
      </div>
    );
  }

  const { Icon, bg } = getProgramStyle(category);

  if (variant === 'hero' || showLogoWhenEmpty) {
    return (
      <div
        className={`relative overflow-hidden bg-white rounded-3xl flex flex-col items-center justify-center p-10 text-center shadow-[0_30px_80px_-24px_rgba(3,43,30,0.45)] ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(200,155,60,0.12),transparent_60%)]"
        />
        <img
          src={OFFICIAL_LOGO_PATH}
          alt="شعار جمعية نافع للأعمال الخيرية"
          className="relative w-44 h-44 sm:w-56 sm:h-56 object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${bg} flex items-center justify-center p-6 text-white ${className}`}
      aria-label={alt}
    >
      {/* Architectural lattice texture */}
      <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-85" />

      {/* Warm golden halo behind medallion */}
      <div
        aria-hidden="true"
        className="absolute w-44 h-44 rounded-full bg-[radial-gradient(circle,rgba(230,199,120,0.28),transparent_70%)] transition-transform duration-700 group-hover:scale-125"
      />

      {/* Inner curved frame lines */}
      <div
        aria-hidden="true"
        className="absolute inset-3.5 rounded-2xl border border-[#E6C778]/25 pointer-events-none transition-colors duration-500 group-hover:border-[#E6C778]/55"
      />

      {/* Concentric ornamental gold rings */}
      <div
        aria-hidden="true"
        className="relative flex items-center justify-center w-28 h-28 rounded-full border border-dashed border-[#E6C778]/40 transition-transform duration-700 group-hover:rotate-12"
      >
        <div
          className="absolute inset-2.5 rounded-full border border-[#E6C778]/30"
          aria-hidden="true"
        />
        <div className="relative w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm border border-[#E6C778]/50 flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-105">
          <Icon className="w-7 h-7 text-[#E6C778]" strokeWidth={1.6} />
        </div>
      </div>
    </div>
  );
}
