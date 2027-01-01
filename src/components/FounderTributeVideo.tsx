import { Film } from 'lucide-react';
import { FOUNDER_TRIBUTE_VIDEO } from '../data/defaults';

interface FounderTributeVideoProps {
  compact?: boolean;
}

export function FounderTributeVideo({ compact = false }: FounderTributeVideoProps) {
  return (
    <section
      aria-labelledby="founder-tribute-video-title"
      className="surface-emerald-sanctuary rounded-3xl overflow-hidden text-white shadow-[0_24px_60px_-24px_rgba(3,43,30,0.45)] border border-[#E6C778]/35"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-0">
        <div className="lg:col-span-7 bg-[#021E14] flex items-center justify-center">
          <video
            controls
            playsInline
            preload="metadata"
            poster={FOUNDER_TRIBUTE_VIDEO.poster}
            aria-label={FOUNDER_TRIBUTE_VIDEO.title}
            className="w-full aspect-video object-contain bg-[#021E14] block"
          >
            <source src={FOUNDER_TRIBUTE_VIDEO.src} type="video/mp4" />
            متصفحك لا يدعم تشغيل الفيديو.
          </video>
        </div>

        <div className={`lg:col-span-5 ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-7'} space-y-3`}>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E6C778] tracking-wide">
            <Film className="w-4 h-4 shrink-0" />
            <span>{FOUNDER_TRIBUTE_VIDEO.subtitle}</span>
          </div>

          <h3
            id="founder-tribute-video-title"
            className="font-display text-xl sm:text-2xl font-bold leading-[1.38] text-white"
          >
            {FOUNDER_TRIBUTE_VIDEO.title}
          </h3>

          <p className="text-sm text-[#DCE9E2] leading-[1.82]">
            {FOUNDER_TRIBUTE_VIDEO.caption}
          </p>

          {!compact && (
            <div className="pt-2.5 border-t border-white/15">
              <p className="text-xs text-[#F5E1A4] font-medium leading-[1.75]">
                وَلَعَمْرِي، لَئِنْ وَارَى الثَّرَى شَخْصَهُ، فَمَا وَارَى فَضْلَهُ — وَاللَّهُ لَا يُضِيعُ أَجْرَ مَنْ أَحْسَنَ عَمَلًا.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
