import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronDown, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { ORPHANS_FAQ } from '../data/defaults';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import { InteractiveCard } from '../components/MotionPrimitives';
import { formatPhoneHref, formatWhatsAppLink } from '../utils/association';

export function OrphansGuidePage() {
  const { contact } = useSite();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const waLink = formatWhatsAppLink(contact.whatsapp);

  return (
    <div className="bg-white">
      <SeoHead
        title="دليل الأيتام وأسرهم"
        description="دليل تعريفي إنساني يوضح برامج كفالة الأيتام، الخدمات المتاحة، وكيفية الاستفسار عبر القنوات الرسمية لجمعية نافع."
      />
      <PageHeader
        eyebrow="رعاية وكرامة"
        title="دليل الأيتام وأسرهم"
        description="مساحة تعريفية واضحة مخصصة للأيتام وأسرهم للتعريف ببرامج الجمعية وكيفية التواصل المباشر للاستفسار عن الخدمات."
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        <Reveal>
          <div className="surface-ivory-silk border border-[#CFE0D5] rounded-3xl p-6 sm:p-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#032B1E] text-[#E6C778] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[#032B1E] text-base mb-1.5">
                تنبيه مهم حول الخصوصية
              </h2>
              <p className="text-sm text-[#2D443B] leading-[1.85]">
                هذا الموقع تعريفي وإعلامي فقط، وليس نظاماً لتسجيل الأيتام أو إدارة الكفالات. حرصاً على خصوصية الأطفال وكرامة أسرهم، لا نطلب عبر الموقع أي بيانات شخصية للأطفال أو وثائق أو مستندات أسرية.
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <section className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#9A7220] mb-2">أوجه العناية</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#032B1E]">
                برامج كفالة الأيتام والخدمات الموجهة لهم
              </h2>
              <p className="mt-3 text-base text-[#475E50] leading-[1.9] max-w-3xl">
                تولي جمعية نافع للأعمال الخيرية عناية خاصة بالأيتام وأسرهم في عموم موريتانيا انطلاقاً من مقرها الرئيسي في مدينة لعيون، وتسعى إلى مساندتهم ضمن إمكانياتها المتاحة وبصورة تحفظ الكرامة والخصوصية.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'الرعاية الاجتماعية',
                  desc: 'مؤازرة أسر الأيتام ومتابعة أوضاعهم المعيشية والاجتماعية ضمن برامج التكافل الموسمية والدورية.',
                },
                {
                  title: 'دعم التمدرس',
                  desc: 'تشجيع الأيتام على مواصلة التعليم عبر مبادرات الحقائب والمستلزمات المدرسية في المواسم الدراسية.',
                },
                {
                  title: 'التوجيه والتربية',
                  desc: 'تشجيع الأبناء على حفظ القرآن الكريم والالتحاق بحلقات التعليم والمحاظر والأنشطة التربوية الهادفة.',
                },
              ].map((card) => (
                <InteractiveCard
                  key={card.title}
                  className="bg-white rounded-3xl border border-[#DCE6E0] p-7 shadow-[0_14px_38px_-24px_rgba(3,43,30,0.2)] hover:border-[#C89B3C]/65"
                >
                  <div className="relative z-10">
                    <div aria-hidden="true" className="w-10 h-[2px] gold-hairline mb-4" />
                    <h3 className="font-display text-2xl font-bold text-[#032B1E] mb-2.5">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#475E50] leading-[1.85]">{card.desc}</p>
                  </div>
                </InteractiveCard>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="surface-emerald-sanctuary text-white rounded-3xl p-8 sm:p-11 relative overflow-hidden">
            <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-45" />
            <div className="relative z-10">
              <h2 className="font-display text-3xl font-bold mb-6">
                كيفية الاستفسار عن الاستفادة من خدمات الجمعية
              </h2>
              <ol className="space-y-4 text-sm sm:text-base text-[#DCE9E2] leading-relaxed mb-9">
                <li className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#E6C778]/20 text-[#E6C778] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                    1
                  </span>
                  <span>الاطلاع على القنوات الرسمية للتواصل أو موقع مقر الجمعية في مدينة لعيون.</span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#E6C778]/20 text-[#E6C778] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                    2
                  </span>
                  <span>التواصل المباشر مع إدارة الجمعية للاستفسار عن الشروط والإجراءات المعتمدة والأوقات المتاحة للمراجعة.</span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-full bg-[#E6C778]/20 text-[#E6C778] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                    3
                  </span>
                  <span>تقديم أي استفسار عام عبر صفحة «تواصل معنا» دون إرسال وثائق أو بيانات شخصية للأطفال عبر الإنترنت.</span>
                </li>
              </ol>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/contact?subject=الاستفسار عن خدمات الأيتام"
                  className="btn-luxe-gold inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-sm font-semibold"
                >
                  <span>الاستفسار عن خدمات الأيتام</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/25 bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>التواصل عبر واتساب</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        </Reveal>

        {/* Smooth Animated FAQ Accordion */}
        <Reveal>
          <section className="bg-white rounded-3xl border border-[#DCE6E0] p-7 sm:p-10">
            <h2 className="font-display text-3xl font-bold text-[#032B1E] mb-6">
              الأسئلة الشائعة
            </h2>
            <div className="divide-y divide-[#EDF3F0]">
              {ORPHANS_FAQ.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-right font-semibold text-base text-[#032B1E] py-1.5 cursor-pointer"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#C89B3C] shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="mt-2.5 text-sm sm:text-base text-[#475E50] leading-[1.9] pl-8">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="surface-ivory-silk rounded-3xl border border-[#DCE6E0] p-7 sm:p-9">
            <h2 className="font-display text-2xl font-bold text-[#032B1E] mb-5">
              معلومات التواصل المباشر
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm text-[#2D443B]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#032B1E] mb-1">الموقع</p>
                  <p>{contact.locationText || 'مدينة لعيون، موريتانيا'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#032B1E] mb-1">الهاتف</p>
                  {contact.phones && contact.phones.length > 0 ? (
                    <a
                      href={formatPhoneHref(contact.phones[0])}
                      dir="ltr"
                      className="inline-block hover:text-[#065F46] tabular-nums"
                    >
                      {contact.phones[0]}
                    </a>
                  ) : (
                    <p className="text-[#587066]">يُضاف من لوحة الإدارة</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#032B1E] mb-1">البريد الإلكتروني</p>
                  {contact.email ? (
                    <a href={`mailto:${contact.email}`} className="hover:text-[#065F46] break-all">
                      {contact.email}
                    </a>
                  ) : (
                    <p className="text-[#587066]">يُضاف من لوحة الإدارة</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
