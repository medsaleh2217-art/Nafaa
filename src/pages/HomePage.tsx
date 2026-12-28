import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Calendar,
  ChevronLeft,
  Heart,
  Home,
  Star,
  Users,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';
import { MediaFrame } from '../components/MediaFrame';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';

const HERO_SLIDES = [
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_17.25.32__2__7ab57101.jpeg',
    alt: 'تلاميذ خلال مبادرة توزيع الحقائب المدرسية - جمعية نافع للأعمال الخيرية',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_18.32.33__1__7aca43f6.jpeg',
    alt: 'طلبة المحاظر يحملون ألواح القرآن الكريم',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_18.32.18_1b6b6e98.jpeg',
    alt: 'مشهد جوي لمنطقة القرية والمساحات الخضراء في موريتانيا',
  },
];

const MISSION_PHOTO = '/assets/aistudio/WhatsApp_Image_2026-12-13_at_18.32.18_1b6b6e98.jpeg';

const SHORT_TITLES: Record<string, string> = {
  'orphan-sponsorship': 'كفالة الأيتام',
  'school-bags': 'الحقائب المدرسية',
  'mahadra-quran': 'تحفيظ القرآن',
  'social-aid': 'المساعدات الاجتماعية',
  'needy-families': 'دعم الأسر المتعففة',
  'humanitarian-initiatives': 'المبادرات الخيرية',
};

function getProjectBadgeIcon(idOrSlug: string) {
  switch (idOrSlug) {
    case 'school-bags':
      return Backpack;
    case 'mahadra-quran':
      return BookOpen;
    case 'social-aid':
      return Heart;
    case 'orphan-sponsorship':
      return Users;
    case 'needy-families':
      return Home;
    default:
      return Star;
  }
}

export function HomePage() {
  const { settings, projects, activities } = useSite();
  const orderedProjects = [...projects].sort((a, b) => a.order - b.order).slice(0, 6);
  const latestActivities = activities.slice(0, 3);

  const slides = settings.heroImageUrl
    ? [{ src: settings.heroImageUrl, alt: 'جمعية نافع للأعمال الخيرية في مدينة لعيون' }, ...HERO_SLIDES.slice(1)]
    : HERO_SLIDES;

  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <div className="bg-white">
      <SeoHead
        title="الرئيسية"
        description="الموقع الرسمي لجمعية نافع للأعمال الخيرية ومقرها الرئيسي في مدينة لعيون لخدمة عموم موريتانيا — معاً نصنع أثراً يبقى."
      />

      {/* Full-Bleed Emerald Photo Hero Slider with Sweeping Gold/White Curve */}
      <section
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative bg-[#074E33] text-white overflow-hidden"
      >
        {/* Crossfading real association photography */}
        <div className="absolute inset-0">
          <AnimatePresence mode="sync">
            <motion.img
              key={slides[activeSlide].src}
              src={slides[activeSlide].src}
              alt={slides[activeSlide].alt}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[35%_22%]"
            />
          </AnimatePresence>

          {/* Signature RTL emerald gradient scrim matching mockup */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#05412A]/95 via-[#085A3A]/86 to-[#0A6642]/58 sm:from-[#064A30]/95 sm:via-[#0A6642]/80 sm:to-[#0A6642]/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#06442C]/55 via-transparent to-[#053A26]/25"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 lg:pt-24 pb-20 sm:pb-24 lg:pb-28 min-h-[420px] sm:min-h-[490px] lg:min-h-[540px] flex flex-col justify-center">
          <div className="max-w-2xl">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-bold text-white leading-[1.3] mb-4 drop-shadow-sm"
            >
              {settings.heroTitle || 'معاً نصنع أثراً يبقى'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-lg lg:text-xl text-[#EFF7F3] leading-[1.85] max-w-xl mb-8"
            >
              {settings.heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3.5"
            >
              <Link
                to="/projects"
                className="btn-luxe-gold inline-flex items-center gap-2 px-7 py-3 sm:py-3.5 rounded-full text-sm font-bold whitespace-nowrap"
              >
                <span>اكتشف أعمالنا</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 sm:py-3.5 rounded-full bg-[#085537]/45 backdrop-blur-sm text-white text-sm font-semibold border-2 border-white/85 hover:bg-white hover:text-[#074E33] transition-colors whitespace-nowrap"
              >
                <Users className="w-4 h-4" />
                <span>تعرف علينا</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Interactive Slider Indicator Dots centered above the wave */}
        <div
          className="absolute bottom-11 sm:bottom-14 inset-x-0 z-20 flex items-center justify-center gap-2.5"
          role="tablist"
          aria-label="شرائح العرض الرئيسية"
        >
          {slides.map((_, idx) => {
            const isCurrent = idx === activeSlide;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`الشريحة ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`w-3 h-3 rounded-full transition-all duration-300 cursor-pointer ${
                  isCurrent
                    ? 'bg-white scale-110 shadow-sm'
                    : 'bg-transparent border-2 border-white/80 hover:bg-white/40'
                }`}
              />
            );
          })}
        </div>

        {/* Signature Sweeping Gold + Emerald + White Ribbon Wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="absolute -bottom-px inset-x-0 w-full h-[54px] sm:h-[78px] lg:h-[96px] z-10 pointer-events-none block"
        >
          <path
            d="M0,44 C360,104 940,108 1440,20 L1440,110 L0,110 Z"
            fill="#FFFFFF"
          />
          <path
            d="M0,26 C360,92 940,98 1440,8 L1440,26 C940,108 360,104 0,44 Z"
            fill="#0A6642"
          />
          <path
            d="M0,12 C340,84 940,92 1440,0 L1440,12 C940,100 340,92 0,26 Z"
            fill="#E3BE52"
          />
        </svg>
      </section>

      {/* «أعمالنا ومشاريعنا» 6-Card Grid with Gold Flanked Heading */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex items-center justify-center gap-4 sm:gap-6 mb-10 sm:mb-12">
              <div aria-hidden="true" className="h-[2.5px] flex-1 max-w-[160px] gold-rule-right rounded-full" />
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#0A6642] text-center whitespace-nowrap">
                أعمالنا ومشاريعنا
              </h2>
              <div aria-hidden="true" className="h-[2.5px] flex-1 max-w-[160px] gold-rule-left rounded-full" />
            </div>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7">
            {orderedProjects.map((project, index) => {
              const Icon = getProjectBadgeIcon(project.slug || project.id);
              const shortTitle = SHORT_TITLES[project.slug] || SHORT_TITLES[project.id] || project.title;

              return (
                <Reveal key={project.id} delayMs={index * 45}>
                  <Link
                    to={`/projects?open=${encodeURIComponent(project.slug || project.id)}`}
                    className="group flex flex-col h-full rounded-2xl bg-[#EAF1EC] overflow-hidden shadow-[0_8px_24px_-16px_rgba(7,78,51,0.28)] border border-[#DCE7E0] hover:border-[#D6B248] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#DFEBE4]">
                      <MediaFrame
                        src={project.mainImageUrl}
                        alt={project.title}
                        category={project.category}
                        className="w-full h-full"
                        imgClassName="group-hover:scale-105"
                      />
                    </div>

                    {/* Signature soft-sage caption bar tucked over photo with emerald circular badge */}
                    <div className="relative -mt-4 mx-0 rounded-t-2xl bg-[#EAF1EC] px-3 sm:px-4 py-3 sm:py-3.5 flex items-center gap-2.5 sm:gap-3 flex-1">
                      <span
                        aria-hidden="true"
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#0A6642] text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-105"
                      >
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2} />
                      </span>
                      <h3 className="text-[13px] sm:text-base font-bold text-[#0D3827] leading-snug line-clamp-2">
                        {shortTitle}
                      </h3>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* «رسالتنا الإنسانية» Signature Curved Mint-Sage Feature Card */}
      <section className="py-6 sm:py-12 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] surface-sage-card border border-[#CCE2D6] shadow-[0_14px_38px_-24px_rgba(7,78,51,0.25)]">
              <div aria-hidden="true" className="absolute inset-0 geo-lattice-subtle opacity-65" />

              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-stretch">
                {/* Editorial Mission Text (Right in RTL) */}
                <div className="md:col-span-6 lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center items-start">
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0A6642] mb-4 leading-[1.35]">
                    رسالتنا الإنسانية
                  </h2>
                  <p className="text-sm sm:text-base lg:text-lg text-[#17362A] leading-[1.9] mb-7 max-w-xl">
                    {settings.missionHighlight}
                  </p>
                  <Link
                    to="/about"
                    className="btn-luxe-emerald inline-flex items-center gap-2 px-8 py-3 rounded-full text-white text-sm font-bold whitespace-nowrap"
                  >
                    <span>من نحن</span>
                  </Link>
                </div>

                {/* Curved Photo Frame with Signature Double Emerald + Gold Arc Cutout */}
                <div className="md:col-span-6 lg:col-span-5 relative min-h-[240px] sm:min-h-[280px] overflow-hidden">
                  <img
                    src={MISSION_PHOTO}
                    alt="جانب من الميدان والمبادرات المجتمعية لجمعية نافع"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  {/* Sweeping left/inner curved mask mimicking the mockup's arc ribbon */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 400"
                    preserveAspectRatio="none"
                    className="hidden md:block absolute inset-y-0 right-[-1px] h-full w-16 lg:w-20 pointer-events-none"
                  >
                    <path
                      d="M120,0 L82,0 C18,120 18,280 82,400 L120,400 Z"
                      fill="#DFEFE7"
                    />
                    <path
                      d="M82,0 C18,120 18,280 82,400"
                      fill="none"
                      stroke="#0A6642"
                      strokeWidth="9"
                    />
                    <path
                      d="M68,0 C4,120 4,280 68,400"
                      fill="none"
                      stroke="#E3BE52"
                      strokeWidth="6"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Real Archived Latest Activities Row */}
      {latestActivities.length > 0 && (
        <section className="py-14 sm:py-20 bg-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs font-semibold text-[#A67E1E] mb-2">
                    الأرشيف الميداني
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A6642]">
                    أحدث الأنشطة
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    to="/gallery"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6642] hover:text-[#074E33] transition-colors whitespace-nowrap"
                  >
                    <span>معرض الصور والمرئيات</span>
                    <ChevronLeft className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/activities"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A67E1E] hover:text-[#0A6642] transition-colors whitespace-nowrap"
                  >
                    <span>جميع الأنشطة</span>
                    <ChevronLeft className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestActivities.map((activity, idx) => (
                <Reveal key={activity.id} delayMs={idx * 60}>
                  <Link
                    to={`/activities?open=${encodeURIComponent(activity.id)}`}
                    className="group flex flex-col h-full rounded-2xl bg-[#F4F8F6] border border-[#DCE7E0] overflow-hidden hover:border-[#D6B248] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <MediaFrame
                        src={activity.imageUrls?.[0]}
                        alt={activity.title}
                        category={activity.category}
                        className="w-full h-full"
                        imgClassName="group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-[#526B5F] mb-2 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#D6B248]" />
                        <span>{activity.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0A6642] font-semibold">{activity.category}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#0F261D] leading-snug mb-2">
                        {activity.title}
                      </h3>
                      <p className="text-sm text-[#415C50] leading-relaxed line-clamp-2">
                        {activity.summary}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Signature Bottom Emerald CTA Banner matching Mockup */}
      <section className="px-4 sm:px-6 lg:px-8 pb-6 bg-white">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl surface-emerald-banner text-white px-6 sm:px-10 py-8 sm:py-10 shadow-[0_18px_40px_-20px_rgba(7,78,51,0.45)]">
              <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-45" />
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-right">
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
                  <div className="bg-white rounded-full p-1.5 ring-2 ring-[#E9C85D]/60 shadow-md shrink-0">
                    <img
                      src={settings.logoUrl || OFFICIAL_LOGO_PATH}
                      alt="شعار جمعية نافع للأعمال الخيرية"
                      className="w-14 h-14 sm:w-16 sm:h-16 object-contain"
                    />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-[1.35]">
                    {settings.ctaTitle || 'هل ترغب في معرفة المزيد عن أعمالنا؟'}
                  </h2>
                </div>

                <Link
                  to="/contact"
                  className="btn-luxe-gold inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-sm font-bold whitespace-nowrap shrink-0"
                >
                  <span>تواصل معنا</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
