import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  ExternalLink,
  FileText,
  MapPin,
  Scale,
  Users,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { OFFICIAL_RECORDS } from '../data/defaults';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import { InteractiveCard } from '../components/MotionPrimitives';
import { FounderTributeVideo } from '../components/FounderTributeVideo';

export function AboutPage() {
  const { about } = useSite();
  const {
    license,
    board2020Gazette,
    geographicScope,
    quranicInstitutions,
    seasonalActivities,
    sources,
    unverifiedNotes,
  } = OFFICIAL_RECORDS;

  return (
    <div className="bg-white">
      <SeoHead
        title="من نحن"
        description="التعريف الرسمي بجمعية نافع للأعمال الخيرية التي يقع مقرها الرئيسي بمدينة لعيون وتعمل في عموم موريتانيا، ترخيصها القانوني منذ 2007، إدارتها، أهدافها، والمصادر الموثقة."
      />
      <PageHeader
        eyebrow="الهوية المؤسسية والتوثيق"
        title="من نحن"
        description="جمعية خيرية موريتانية مرخصة منذ 12 نوفمبر 2007، مكتبها الرئيسي في مدينة لعيون بولاية الحوض الغربي، وتعمل لخدمة الأيتام والأسر المتعففة في عموم موريتانيا."
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-12">
        {/* General Definition */}
        <Reveal>
          <InteractiveCard className="surface-sage-card rounded-3xl border border-[#CCE2D6] p-7 sm:p-10">
            <div aria-hidden="true" className="absolute inset-0 geo-lattice-subtle opacity-50" />
            <div className="relative z-10">
              <p className="text-xs font-semibold text-[#A67E1E] mb-2">المعلومات العامة</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A6642] mb-4">
                التعريف بالجمعية
              </h2>
              <p className="text-base sm:text-lg text-[#17362A] leading-[1.95] whitespace-pre-line">
                {about.definition}
              </p>
            </div>
          </InteractiveCard>
        </Reveal>

        {/* Official Licensing Record (Distinguishing 821 vs 3000) */}
        <Reveal>
          <section className="rounded-3xl border border-[#DCE7E0] bg-white overflow-hidden shadow-[0_14px_38px_-26px_rgba(7,78,51,0.25)]">
            <div className="surface-emerald-banner text-white px-7 sm:px-10 py-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Scale className="w-6 h-6 text-[#E9C85D] shrink-0" />
                <div>
                  <p className="text-xs text-[#E9C85D] font-medium">الجريدة الرسمية الموريتانية</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    تاريخ التأسيس والترخيص الرسمي
                  </h2>
                </div>
              </div>
              <span className="text-xs sm:text-sm font-medium bg-white/15 border border-white/25 px-4 py-1.5 rounded-full">
                {license.gazetteIssue} · {license.gazetteDate}
              </span>
            </div>

            <div className="p-7 sm:p-10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-[#F4F8F6] border border-[#CFE2D7] p-6">
                  <p className="text-xs font-semibold text-[#0A6642] mb-2">الترخيص الأصلي للجمعية</p>
                  <p className="font-display text-3xl font-bold text-[#074E33] tabular-nums mb-1">
                    وصل رقم {license.originalReceiptNumber}
                  </p>
                  <p className="text-sm text-[#355246] flex items-center gap-2 mb-3">
                    <Calendar className="w-4 h-4 text-[#D6B248] shrink-0" />
                    <span>تاريخ الترخيص: {license.originalLicenseDate}</span>
                  </p>
                  <p className="text-sm text-[#415C50] leading-relaxed">
                    المقر المسجل: {license.registeredLocation}.
                    <br />
                    طبيعة الهدف: {license.registeredPurpose}.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FCF9F0] border border-[#EADCA8] p-6">
                  <p className="text-xs font-semibold text-[#9A7220] mb-2">
                    تغيير تشكيلة المكتب التنفيذي
                  </p>
                  <p className="font-display text-3xl font-bold text-[#6E5010] tabular-nums mb-1">
                    وصل رقم {license.boardChangeReceiptNumber}
                  </p>
                  <p className="text-sm text-[#5E4A1D] flex items-center gap-2 mb-3">
                    <Calendar className="w-4 h-4 text-[#C89B3C] shrink-0" />
                    <span>تاريخ الوصل: {license.boardChangeDate}</span>
                  </p>
                  <p className="text-sm text-[#5E4A1D] leading-relaxed">
                    مدة صلاحية الجمعية: <strong>{license.duration}</strong>.
                    <br />
                    يجب التمييز بين وصل الترخيص الأصلي رقم 821 ووصل تغيير المكتب التنفيذي رقم 3000.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Vision & Mission */}
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            <InteractiveCard className="surface-emerald-banner text-white rounded-3xl p-8 sm:p-10 shadow-xl">
              <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-40" />
              <div className="relative z-10">
                <p className="text-xs font-medium text-[#E9C85D] mb-2">إلى أين نتطلع</p>
                <h2 className="font-display text-3xl font-bold mb-4">الرؤية</h2>
                <p className="text-sm sm:text-base text-[#E2EFE8] leading-[1.9]">
                  {about.vision}
                </p>
              </div>
            </InteractiveCard>

            <InteractiveCard className="bg-white rounded-3xl border border-[#DCE7E0] p-8 sm:p-10 shadow-[0_14px_38px_-26px_rgba(7,78,51,0.2)]">
              <div className="relative z-10">
                <p className="text-xs font-semibold text-[#A67E1E] mb-2">لماذا نعمل</p>
                <h2 className="font-display text-3xl font-bold text-[#0A6642] mb-4">
                  الرسالة
                </h2>
                <p className="text-sm sm:text-base text-[#2D443B] leading-[1.9]">
                  {about.mission}
                </p>
              </div>
            </InteractiveCard>
          </div>
        </Reveal>

        {/* Founder, Current Management & Executive Board */}
        <Reveal>
          <section className="rounded-3xl border border-[#DCE7E0] bg-white overflow-hidden divide-y divide-[#E9F0EC]">
            <div className="p-7 sm:p-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A6642] mb-3">
                مرحلة التأسيس والمبادرات التاريخية
              </h2>
              <p className="text-base text-[#2D443B] leading-[1.9] whitespace-pre-line">
                {about.foundingStory}
              </p>
            </div>

            <div className="p-7 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 surface-sage-card">
              <div>
                <p className="text-xs font-semibold text-[#A67E1E] mb-1.5">رحمه الله</p>
                <h2 className="font-display text-2xl font-bold text-[#0A6642] mb-3">
                  المؤسس السابق للجمعية
                </h2>
                <p className="text-sm sm:text-base text-[#17362A] leading-[1.9] whitespace-pre-line">
                  {about.founder}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#0A6642] mb-1.5">منذ سنة 2019</p>
                <h2 className="font-display text-2xl font-bold text-[#0A6642] mb-3">
                  الإدارة الحالية وانتقال المسؤولية
                </h2>
                <p className="text-sm sm:text-base text-[#17362A] leading-[1.9] whitespace-pre-line">
                  {about.currentManagement}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 bg-[#F4F8F6]">
              <FounderTributeVideo />
            </div>

            <div className="p-7 sm:p-10 space-y-6">
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6 text-[#0A6642] shrink-0" />
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A6642]">
                  أعضاء المكتب التنفيذي
                </h2>
              </div>

              <div className="rounded-2xl border border-[#EADCA8] bg-[#FCF9F0] p-6 sm:p-8 max-w-2xl">
                <h3 className="font-bold text-[#6E5010] text-base mb-4">
                  الأسماء الواردة في الجريدة الرسمية (العدد 1472 — 2020)
                </h3>
                <ul className="space-y-3 text-sm sm:text-base">
                  {board2020Gazette.map((member) => (
                    <li
                      key={member.role}
                      className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EFE3BB] last:border-b-0 last:pb-0"
                    >
                      <span className="text-[#78612C] font-medium">{member.role}</span>
                      <span className="font-bold text-[#4A360A]">{member.name}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-[#78612C] leading-relaxed">
                  تعود هذه التشكيلة لإعلان تغيير المكتب التنفيذي بوصل رقم 3000 بتاريخ 22 أكتوبر 2020.
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Quranic Institutions */}
        <Reveal>
          <section className="space-y-5">
            <div className="flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-[#0A6642] shrink-0" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A6642]">
                المحاظر ومراكز تحفيظ القرآن الكريم المرتبطة بالجمعية
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {quranicInstitutions.map((inst) => (
                <article
                  key={inst.name}
                  className="rounded-3xl border border-[#DCE7E0] bg-white p-7 shadow-[0_10px_28px_-20px_rgba(7,78,51,0.22)]"
                >
                  <p className="text-xs font-semibold text-[#A67E1E] mb-2">{inst.status}</p>
                  <h3 className="font-display text-2xl font-bold text-[#074E33] mb-3 leading-snug">
                    {inst.name}
                  </h3>
                  <p className="text-sm sm:text-base text-[#355246] leading-[1.85]">
                    {inst.description}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Goals & Values */}
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            <section className="rounded-3xl border border-[#DCE7E0] bg-white p-7 sm:p-9">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A6642] mb-6">
                أهداف الجمعية
              </h2>
              <ul className="space-y-3.5">
                {(about.goals ?? []).map((goal, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#2D443B] leading-relaxed"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#EAF3EE] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 text-[#0A6642]" />
                    </span>
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="space-y-7">
              <section className="rounded-3xl border border-[#DCE7E0] bg-white p-7 sm:p-9">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A6642] mb-5">
                  النطاق الجغرافي
                </h2>
                <ul className="space-y-3.5">
                  {geographicScope.map((area) => (
                    <li key={area.name} className="flex items-start gap-3 text-sm sm:text-base">
                      <MapPin className="w-4 h-4 text-[#D6B248] shrink-0 mt-1" />
                      <div>
                        <span className="font-bold text-[#0D3827]">{area.name}</span>
                        <span className="text-[#526B5F] text-xs sm:text-sm block">{area.note}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-3xl border border-[#DCE7E0] bg-[#F4F8F6] p-7 sm:p-9">
                <h2 className="font-display text-2xl font-bold text-[#0A6642] mb-4">
                  الأنشطة الموسمية
                </h2>
                <ul className="space-y-2.5">
                  {seasonalActivities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#2D443B]">
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full bg-[#D6B248] mt-2 shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </Reveal>

        {/* Official Sources & References */}
        <Reveal>
          <section className="rounded-3xl border border-[#DCE7E0] bg-white p-7 sm:p-10">
            <div className="flex items-center gap-3 mb-6">
              <FileText className="w-6 h-6 text-[#0A6642] shrink-0" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A6642]">
                المصادر والمراجع الموثقة
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sources.map((src) => (
                <a
                  key={src.id}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl border border-[#DCE7E0] bg-[#F7FAF8] hover:border-[#D6B248] hover:bg-[#FCF9F0] p-5 transition-colors flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-sm sm:text-base text-[#0A6642] group-hover:text-[#074E33] leading-snug">
                      {src.title}
                    </h3>
                    <ExternalLink className="w-4 h-4 text-[#A67E1E] shrink-0 mt-0.5" />
                  </div>
                  <p className="text-xs font-medium text-[#A67E1E] tabular-nums">{src.date}</p>
                  <p className="text-xs sm:text-sm text-[#415C50] leading-relaxed">
                    {src.description}
                  </p>
                </a>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Transparency Note about Unverified Details */}
        <Reveal>
          <section className="rounded-3xl border border-[#E4E9E6] bg-[#F7F9F8] p-7 sm:p-9">
            <div className="flex items-start gap-3.5 mb-4">
              <AlertCircle className="w-5 h-5 text-[#A67E1E] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0F261D]">
                  تنويه حول الأمانة والتوثيق
                </h2>
                <p className="text-sm text-[#4B6359] mt-1 leading-relaxed">
                  التزاماً بالمصداقية، نقتصر في هذا الموقع على المعلومات الموثقة فقط. ولا تزال البنود التالية غير مؤكدة أو قيد الاستكمال:
                </p>
              </div>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 text-xs sm:text-sm text-[#4B6359] leading-relaxed pr-2">
              {unverifiedNotes.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <span aria-hidden="true" className="text-[#A67E1E] font-bold">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
