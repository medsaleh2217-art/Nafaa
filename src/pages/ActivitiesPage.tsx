import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { MediaFrame } from '../components/MediaFrame';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import { InteractiveCard } from '../components/MotionPrimitives';
import { groupActivitiesByYear } from '../utils/association';
import type { Activity } from '../types/association';

export function ActivitiesPage() {
  const { activities } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState('الكل');
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['الكل']);
    activities.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set);
  }, [activities]);

  const yearGroups = useMemo(
    () => groupActivitiesByYear(activities, activeCategory),
    [activities, activeCategory]
  );

  useEffect(() => {
    const openId = searchParams.get('open');
    if (openId) {
      const found = activities.find((a) => a.id === openId);
      if (found) setSelectedActivity(found);
    }
  }, [searchParams, activities]);

  useEffect(() => {
    if (!selectedActivity) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const openModal = (activity: Activity) => {
    setSelectedActivity(activity);
    setSearchParams({ open: activity.id });
  };

  const closeModal = () => {
    setSelectedActivity(null);
    if (searchParams.has('open')) {
      searchParams.delete('open');
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <div className="bg-white">
      <SeoHead
        title="أنشطتنا وإنجازاتنا"
        description="الأرشيف الزمني لأنشطة ومبادرات جمعية نافع للأعمال الخيرية مصنفاً حسب السنوات والمجالات."
      />
      <PageHeader
        eyebrow="الأرشيف الزمني"
        title="أنشطتنا وإنجازاتنا"
        description="سجل منظم لأنشطة الجمعية ومبادراتها الميدانية عبر السنوات، موثق بالصور والتفاصيل الفعلية."
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="تصنيف الأنشطة"
            className="flex flex-wrap items-center gap-2 mb-12 p-1.5 bg-[#F4F8F6] rounded-2xl border border-[#DCE6E0] w-fit max-w-full"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative px-5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active ? 'text-white' : 'text-[#475E50] hover:text-[#032B1E]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activityFilterActive"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#032B1E]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        )}

        {yearGroups.length > 0 ? (
          <div className="space-y-16">
            {yearGroups.map((group) => (
              <section key={group.year} aria-labelledby={`year-${group.year}`}>
                <div className="flex items-center gap-4 mb-7">
                  <h2
                    id={`year-${group.year}`}
                    className="font-display text-4xl font-bold text-[#032B1E] tabular-nums"
                  >
                    {group.year}
                  </h2>
                  <div aria-hidden="true" className="h-[2px] flex-1 gold-hairline" />
                </div>

                <div className="space-y-6">
                  {group.items.map((activity, idx) => (
                    <Reveal key={activity.id} delayMs={idx * 50}>
                      <InteractiveCard className="bg-white rounded-3xl border border-[#DCE6E0] shadow-[0_14px_38px_-24px_rgba(3,43,30,0.2)] hover:border-[#C89B3C]/65 transition-colors">
                        <article className="relative z-10 grid grid-cols-1 md:grid-cols-12">
                          <div className="md:col-span-4 aspect-[4/3] md:aspect-auto overflow-hidden">
                            <MediaFrame
                              src={activity.imageUrls?.[0]}
                              alt={activity.title}
                              category={activity.category}
                              title={activity.title}
                              className="w-full h-full min-h-[190px]"
                            />
                          </div>
                          <div className="md:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#587066] mb-2.5 tabular-nums">
                                <Calendar className="w-3.5 h-3.5 text-[#C89B3C]" />
                                <span>{activity.date}</span>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#065F46] font-semibold">{activity.category}</span>
                              </div>
                              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#032B1E] mb-2.5">
                                {activity.title}
                              </h3>
                              <p className="text-sm sm:text-base text-[#475E50] leading-relaxed">
                                {activity.summary}
                              </p>
                            </div>
                            <div className="mt-6">
                              <button
                                type="button"
                                onClick={() => openModal(activity)}
                                className="text-sm font-semibold text-[#065F46] border-b-2 border-[#C89B3C]/70 pb-0.5 hover:text-[#032B1E] cursor-pointer"
                              >
                                مشاهدة تفاصيل النشاط والصور
                              </button>
                            </div>
                          </div>
                        </article>
                      </InteractiveCard>
                    </Reveal>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="surface-ivory-silk rounded-3xl border border-[#DCE6E0] p-14 text-center max-w-2xl mx-auto">
              <div aria-hidden="true" className="mx-auto w-14 h-[2px] gold-hairline mb-6" />
              <h2 className="font-display text-3xl font-bold text-[#032B1E] mb-3">
                الأرشيف قيد التحديث
              </h2>
              <p className="text-sm sm:text-base text-[#475E50] leading-[1.85]">
                لم تُنشر أنشطة مؤرشفة بعد. ستظهر هنا الأنشطة والمبادرات الموثقة مصنفة حسب السنوات بمجرد إضافتها من لوحة تحكم الإدارة.
              </p>
            </div>
          </Reveal>
        )}
      </div>

      <AnimatePresence>
        {selectedActivity && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`تفاصيل نشاط ${selectedActivity.title}`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.button
              type="button"
              aria-label="إغلاق النافذة"
              onClick={closeModal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032B1E]/65 backdrop-blur-sm cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-[#DCE6E0] shadow-2xl"
            >
              <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-[#EDF3F0] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#9A7220] tabular-nums">
                    {selectedActivity.date} · {selectedActivity.category}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#032B1E] truncate">
                    {selectedActivity.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="إغلاق تفاصيل النشاط"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#475E50] hover:bg-[#EDF3F0] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 sm:p-8 space-y-6">
                {selectedActivity.imageUrls && selectedActivity.imageUrls.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedActivity.imageUrls.map((url, idx) => (
                      <div key={idx} className="aspect-[4/3] rounded-2xl overflow-hidden">
                        <MediaFrame
                          src={url}
                          alt={`${selectedActivity.title} - صورة ${idx + 1}`}
                          className="w-full h-full"
                        />
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-base text-[#2D443B] leading-[1.9] whitespace-pre-line">
                  {selectedActivity.details || selectedActivity.summary}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
