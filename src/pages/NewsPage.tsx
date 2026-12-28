import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Check, Share2, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { MediaFrame } from '../components/MediaFrame';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import { InteractiveCard } from '../components/MotionPrimitives';
import type { NewsArticle } from '../types/association';

export function NewsPage() {
  const { news } = useSite();
  const [selected, setSelected] = useState<NewsArticle | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const handleShare = async (article: NewsArticle) => {
    const shareUrl = `${window.location.origin}/news`;
    const shareData = {
      title: article.title,
      text: article.summary,
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // Fallback to clipboard
    }

    try {
      await navigator.clipboard.writeText(`${article.title}\n${article.summary}\n${shareUrl}`);
      setCopiedId(article.id);
      window.setTimeout(() => setCopiedId(null), 2400);
    } catch {
      // Ignore silently
    }
  };

  return (
    <div className="bg-white">
      <SeoHead
        title="الأخبار والمستجدات"
        description="آخر أخبار وإعلانات ومستجدات جمعية نافع للأعمال الخيرية التي يقع مقرها في مدينة لعيون وتخدم عموم موريتانيا."
      />
      <PageHeader
        eyebrow="المركز الإعلامي"
        title="الأخبار والمستجدات"
        description="تابع بيانات الجمعية، إعلاناتها الرسمية، وآخر مستجدات مبادراتها الخيرية والاجتماعية."
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {news.length > 0 ? (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-7 ${
              news.length >= 3 ? 'lg:grid-cols-3' : 'max-w-4xl mx-auto'
            }`}
          >
            {news.map((article, idx) => (
              <Reveal key={article.id} delayMs={idx * 55}>
                <InteractiveCard className="group h-full bg-white rounded-3xl border border-[#DCE6E0] shadow-[0_14px_38px_-24px_rgba(3,43,30,0.2)] hover:border-[#C89B3C]/65">
                  <article className="relative z-10 h-full flex flex-col">
                    <div className="aspect-[4/3] overflow-hidden">
                      <MediaFrame
                        src={article.imageUrl}
                        alt={article.title}
                        category={article.category || 'أخبار الجمعية'}
                        title={article.title}
                        className="w-full h-full"
                        imgClassName="group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6 sm:p-7 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-[#587066] mb-2 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#C89B3C]" />
                        <span>{article.publishDate}</span>
                        {article.category && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#065F46] font-medium">{article.category}</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-display text-2xl font-bold text-[#032B1E] mb-2.5 leading-snug">
                        {article.title}
                      </h2>
                      <p className="text-sm text-[#475E50] leading-relaxed flex-1 mb-6 line-clamp-3">
                        {article.summary}
                      </p>
                      <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#EDF3F0]">
                        <button
                          type="button"
                          onClick={() => setSelected(article)}
                          className="text-sm font-semibold text-[#065F46] hover:text-[#032B1E] cursor-pointer"
                        >
                          قراءة الخبر
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(article)}
                          aria-label={`مشاركة خبر ${article.title}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#587066] hover:text-[#032B1E] cursor-pointer"
                        >
                          {copiedId === article.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#065F46]" />
                              <span className="text-[#065F46]">تم النسخ</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="w-3.5 h-3.5" />
                              <span>مشاركة</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                </InteractiveCard>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="surface-ivory-silk rounded-3xl border border-[#DCE6E0] p-14 text-center max-w-2xl mx-auto">
              <div aria-hidden="true" className="mx-auto w-14 h-[2px] gold-hairline mb-6" />
              <h2 className="font-display text-3xl font-bold text-[#032B1E] mb-3">
                لا توجد أخبار منشورة حالياً
              </h2>
              <p className="text-sm sm:text-base text-[#475E50] leading-[1.85]">
                تُنشر في هذه الصفحة البيانات الرسمية والإعلانات والأخبار المعتمدة لجمعية نافع للأعمال الخيرية فور إضافتها من لوحة الإدارة.
              </p>
            </div>
          </Reveal>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.button
              type="button"
              aria-label="إغلاق الخبر"
              onClick={() => setSelected(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032B1E]/65 backdrop-blur-sm cursor-pointer"
            />
            <motion.article
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-[#DCE6E0] shadow-2xl"
            >
              <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-[#EDF3F0] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#9A7220] tabular-nums">
                    {selected.publishDate}
                    {selected.category ? ` · ${selected.category}` : ''}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#032B1E] truncate">
                    {selected.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="إغلاق النافذة"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#475E50] hover:bg-[#EDF3F0] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 sm:p-8 space-y-6">
                {selected.imageUrl && (
                  <div className="aspect-[16/9] rounded-2xl overflow-hidden">
                    <MediaFrame src={selected.imageUrl} alt={selected.title} className="w-full h-full" />
                  </div>
                )}
                <p className="text-base font-medium text-[#032B1E] leading-relaxed">
                  {selected.summary}
                </p>
                <div className="h-px bg-[#EDF3F0]" aria-hidden="true" />
                <div className="text-base text-[#2D443B] leading-[1.95] whitespace-pre-line">
                  {selected.content}
                </div>
                <div className="pt-4 border-t border-[#EDF3F0] flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => handleShare(selected)}
                    className="btn-luxe-emerald inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-white text-sm font-medium cursor-pointer"
                  >
                    {copiedId === selected.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>تم نسخ رابط الخبر</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>مشاركة الخبر</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.article>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
