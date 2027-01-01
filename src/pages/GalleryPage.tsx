import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Film, Images, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { FIELD_VIDEO_2024 } from '../data/defaults';
import { MediaFrame } from '../components/MediaFrame';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import { extractUniqueYears, filterGalleryPhotos } from '../utils/association';
import { FounderTributeVideo } from '../components/FounderTributeVideo';

export function GalleryPage() {
  const { gallery } = useSite();
  const [yearFilter, setYearFilter] = useState<number | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('الكل');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const years = useMemo(() => extractUniqueYears(gallery.map((g) => g.year)), [gallery]);

  const categories = useMemo(() => {
    const set = new Set<string>(['الكل']);
    gallery.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [gallery]);

  const filtered = useMemo(
    () => filterGalleryPhotos(gallery, yearFilter, categoryFilter),
    [gallery, yearFilter, categoryFilter]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filtered.length]);

  const activePhoto = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div className="bg-white">
      <SeoHead
        title="معرض الصور والمرئيات"
        description="معرض الصور والمقاطع المرئية الأصلية لأنشطة ومبادرات جمعية نافع للأعمال الخيرية في مدينة لعيون، موريتانيا."
      />
      <PageHeader
        eyebrow="التوثيق المرئي"
        title="معرض الصور والمرئيات"
        description="صور ومقاطع أصلية وموثقة من أنشطة ومبادرات الجمعية، مصنفة حسب المجال والسنة."
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
        {/* Narrated Founder Tribute Documentary Video */}
        <Reveal>
          <FounderTributeVideo />
        </Reveal>

        {/* Featured Real Field Video */}
        <Reveal>
          <section
            aria-labelledby="featured-video-title"
            className="surface-emerald-sanctuary rounded-3xl overflow-hidden text-white shadow-[0_24px_60px_-24px_rgba(3,43,30,0.45)] border border-[#E6C778]/25"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-0">
              <div className="lg:col-span-7 bg-black">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={FIELD_VIDEO_2024.poster}
                  aria-label={FIELD_VIDEO_2024.title}
                  className="w-full aspect-video object-cover"
                >
                  <source src={FIELD_VIDEO_2024.src} type="video/mp4" />
                  متصفحك لا يدعم تشغيل الفيديو.
                </video>
              </div>
              <div className="lg:col-span-5 p-7 sm:p-10 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E6C778] tracking-wide">
                  <Film className="w-4 h-4" />
                  <span>{FIELD_VIDEO_2024.date} · توثيق مرئي</span>
                </div>
                <h2
                  id="featured-video-title"
                  className="font-display text-2xl sm:text-3xl font-bold leading-[1.4]"
                >
                  {FIELD_VIDEO_2024.title}
                </h2>
                <p className="text-sm sm:text-base text-[#DCE9E2] leading-[1.85]">
                  {FIELD_VIDEO_2024.caption}
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Photo Gallery Filter & Grid */}
        <section aria-label="ألبوم الصور الميدانية">
          {gallery.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
              <div
                className="flex flex-wrap items-center gap-2 p-1.5 bg-[#F4F8F6] rounded-2xl border border-[#DCE6E0]"
                role="tablist"
                aria-label="تصنيف الصور"
              >
                {categories.map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setCategoryFilter(cat);
                        setActiveIndex(null);
                      }}
                      className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active ? 'text-white' : 'text-[#475E50] hover:text-[#032B1E]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="galleryFilterActive"
                          className="absolute inset-0 rounded-xl bg-[#032B1E]"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              {years.length > 0 && (
                <div className="flex items-center gap-2">
                  <label htmlFor="gallery-year-select" className="text-sm text-[#475E50] whitespace-nowrap">
                    السنة:
                  </label>
                  <select
                    id="gallery-year-select"
                    value={yearFilter === 'all' ? 'all' : String(yearFilter)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setYearFilter(val === 'all' ? 'all' : Number(val));
                      setActiveIndex(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-white border border-[#DCE6E0] text-sm text-[#032B1E] tabular-nums"
                  >
                    <option value="all">جميع السنوات</option>
                    {years.map((y) => (
                      <option key={y} value={String(y)}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((photo, idx) => (
                <figure
                  key={photo.id}
                  className="bg-white rounded-3xl border border-[#DCE6E0] overflow-hidden group shadow-[0_14px_38px_-24px_rgba(3,43,30,0.2)] hover:border-[#C89B3C]/65 transition-all duration-300 hover:-translate-y-1 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`عرض صورة ${photo.title} بحجم أكبر`}
                    className="flex flex-col flex-1 w-full text-right cursor-pointer"
                  >
                    <div className="overflow-hidden w-full">
                      <MediaFrame
                        src={photo.imageUrl}
                        alt={photo.title}
                        category={photo.category}
                        title={photo.title}
                        className="w-full aspect-[4/3]"
                        imgClassName="group-hover:scale-105"
                      />
                    </div>
                    <figcaption className="p-5 mt-auto">
                      <p className="font-semibold text-sm text-[#032B1E] leading-snug">
                        {photo.title}
                      </p>
                      <p className="text-xs text-[#587066] mt-1 tabular-nums">
                        {photo.year} · {photo.category}
                      </p>
                    </figcaption>
                  </button>
                </figure>
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="surface-ivory-silk rounded-3xl border border-[#DCE6E0] p-14 text-center max-w-2xl mx-auto">
                <div className="w-16 h-16 rounded-2xl bg-[#032B1E] text-[#E6C778] flex items-center justify-center mx-auto mb-5">
                  <Images className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <h2 className="font-display text-3xl font-bold text-[#032B1E] mb-3">
                  لا توجد صور مطابقة للفلتر
                </h2>
                <p className="text-sm sm:text-base text-[#475E50] leading-[1.85]">
                  جرّب اختيار سنة أو تصنيف آخر لاستعراض الصور المتاحة.
                </p>
              </div>
            </Reveal>
          )}
        </section>
      </div>

      <AnimatePresence>
        {activePhoto && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`معاينة ${activePhoto.title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#021C14]/94 backdrop-blur-sm p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="إغلاق المعاينة"
              className="absolute top-5 left-5 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length)}
                  aria-label="الصورة السابقة"
                  className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % filtered.length)}
                  aria-label="الصورة التالية"
                  className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-4xl w-full flex flex-col items-center"
            >
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
              />
              <div className="mt-5 text-center text-white max-w-2xl">
                <p className="font-display text-2xl font-bold">{activePhoto.title}</p>
                <p className="text-xs text-[#E6C778] mt-1 tabular-nums">
                  {activePhoto.year} · {activePhoto.category}
                  {activePhoto.activityTitle ? ` · ${activePhoto.activityTitle}` : ''}
                </p>
                {activePhoto.caption && (
                  <p className="text-sm text-[#DCE9E2] mt-2 leading-relaxed">{activePhoto.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
