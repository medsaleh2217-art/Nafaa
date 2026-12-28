import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Check, ChevronLeft, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { MediaFrame } from '../components/MediaFrame';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import { InteractiveCard } from '../components/MotionPrimitives';
import { filterProjectsByCategory } from '../utils/association';
import type { Project } from '../types/association';

export function ProjectsPage() {
  const { projects, activities } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState('الكل');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['الكل']);
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [projects]);

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(projects, activeCategory),
    [projects, activeCategory]
  );

  useEffect(() => {
    const openParam = searchParams.get('open');
    if (openParam) {
      const found = projects.find((p) => p.slug === openParam || p.id === openParam);
      if (found) setSelectedProject(found);
    }
  }, [searchParams, projects]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const openModal = (project: Project) => {
    setSelectedProject(project);
    setSearchParams({ open: project.slug || project.id });
  };

  const closeModal = () => {
    setSelectedProject(null);
    if (searchParams.has('open')) {
      searchParams.delete('open');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const relatedActivities = useMemo(() => {
    if (!selectedProject) return [];
    return activities.filter(
      (a) =>
        a.projectId === selectedProject.id ||
        a.projectId === selectedProject.slug ||
        a.category === selectedProject.category
    );
  }, [activities, selectedProject]);

  return (
    <div className="bg-white">
      <SeoHead
        title="أعمالنا ومشاريعنا"
        description="تعرّف على برامج ومشاريع جمعية نافع للأعمال الخيرية في كفالة الأيتام، التعليم، المحاظر، والمساعدات الاجتماعية."
      />
      <PageHeader
        eyebrow="البرامج والمبادرات"
        title="أعمالنا ومشاريعنا"
        description="نعمل وفق محاور إنسانية وتعليمية واجتماعية منظمة تخدم الأيتام والأسر المتعففة وطلبة العلم في عموم موريتانيا."
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Sliding Framer Motion Filter Tabs */}
        <div
          role="tablist"
          aria-label="تصنيف المشاريع"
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
                className={`relative px-5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-white' : 'text-[#475E50] hover:text-[#032B1E]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="projectFilterActive"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#032B1E] shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        <AnimatePresence mode="wait">
          {filteredProjects.length > 0 ? (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
            >
              {filteredProjects.map((project, index) => (
                <Reveal key={project.id} delayMs={index * 50}>
                  <InteractiveCard className="group h-full bg-white rounded-3xl border border-[#DCE6E0] shadow-[0_14px_38px_-24px_rgba(3,43,30,0.2)] hover:border-[#C89B3C]/65 transition-colors">
                    <article className="relative z-10 h-full flex flex-col">
                      <div className="aspect-[4/3] overflow-hidden">
                        <MediaFrame
                          src={project.mainImageUrl}
                          alt={project.title}
                          category={project.category}
                          title={project.title}
                          className="w-full h-full"
                          imgClassName="group-hover:scale-105"
                        />
                      </div>
                      <div className="p-6 sm:p-7 flex-1 flex flex-col">
                        <p className="text-xs font-semibold text-[#9A7220] mb-2">
                          {project.category}
                        </p>
                        <h2 className="font-display text-2xl font-bold text-[#032B1E] mb-2.5">
                          {project.title}
                        </h2>
                        <p className="text-sm text-[#475E50] leading-relaxed mb-6 flex-1">
                          {project.summary}
                        </p>
                        <button
                          type="button"
                          onClick={() => openModal(project)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#065F46] hover:text-[#032B1E] transition-colors mt-auto self-start cursor-pointer"
                        >
                          <span>تفاصيل المشروع</span>
                          <ChevronLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1.5" />
                        </button>
                      </div>
                    </article>
                  </InteractiveCard>
                </Reveal>
              ))}
            </motion.div>
          ) : (
            <div className="surface-ivory-silk border border-[#DCE6E0] rounded-3xl p-12 text-center">
              <p className="text-[#475E50]">لا توجد مشاريع ضمن هذا التصنيف حالياً.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Animated Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`تفاصيل مشروع ${selectedProject.title}`}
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
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-[#DCE6E0] shadow-2xl"
            >
              <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-[#EDF3F0] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#9A7220]">{selectedProject.category}</p>
                  <h2 className="font-display text-2xl font-bold text-[#032B1E] truncate">
                    {selectedProject.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="إغلاق تفاصيل المشروع"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#475E50] hover:bg-[#EDF3F0] hover:text-[#032B1E] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-8">
                <div className="aspect-[16/9] rounded-2xl overflow-hidden">
                  <MediaFrame
                    src={selectedProject.mainImageUrl}
                    alt={selectedProject.title}
                    category={selectedProject.category}
                    title={selectedProject.title}
                    className="w-full h-full"
                  />
                </div>

                {selectedProject.galleryUrls && selectedProject.galleryUrls.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {selectedProject.galleryUrls.map((url, idx) => (
                      <div key={idx} className="aspect-[4/3] rounded-xl overflow-hidden">
                        <MediaFrame
                          src={url}
                          alt={`${selectedProject.title} - صورة ${idx + 1}`}
                          className="w-full h-full"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {selectedProject.executionDate && (
                  <div className="flex items-center gap-2 text-sm text-[#475E50] tabular-nums">
                    <Calendar className="w-4 h-4 text-[#C89B3C]" />
                    <span>تاريخ التنفيذ: {selectedProject.executionDate}</span>
                  </div>
                )}

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#032B1E] mb-3">
                    وصف المشروع
                  </h3>
                  <p className="text-base text-[#2D443B] leading-[1.9] whitespace-pre-line">
                    {selectedProject.description}
                  </p>
                </div>

                {selectedProject.goals && selectedProject.goals.length > 0 && (
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#032B1E] mb-4">
                      أهداف المشروع
                    </h3>
                    <ul className="space-y-3">
                      {selectedProject.goals.map((goal, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-[#2D443B]">
                          <span className="w-6 h-6 rounded-full bg-[#EDF3F0] flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3.5 h-3.5 text-[#065F46]" />
                          </span>
                          <span>{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#032B1E] mb-3">
                    الأنشطة المرتبطة
                  </h3>
                  {relatedActivities.length > 0 ? (
                    <ul className="divide-y divide-[#EDF3F0] border border-[#DCE6E0] rounded-2xl">
                      {relatedActivities.map((act) => (
                        <li key={act.id} className="p-4 flex items-center justify-between gap-4">
                          <div>
                            <p className="font-semibold text-sm text-[#032B1E]">{act.title}</p>
                            <p className="text-xs text-[#475E50] mt-0.5 tabular-nums">{act.date}</p>
                          </div>
                          <Link
                            to={`/activities?open=${encodeURIComponent(act.id)}`}
                            className="text-xs font-semibold text-[#065F46] hover:underline whitespace-nowrap"
                          >
                            عرض النشاط
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#587066]">
                      لا توجد أنشطة موثقة مرتبطة بهذا المشروع في الأرشيف بعد.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
