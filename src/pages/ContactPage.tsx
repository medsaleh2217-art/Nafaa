import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { OFFICIAL_FACEBOOK_NAME } from '../data/defaults';
import { submitContactMessage } from '../lib/firestoreService';
import { PageHeader } from '../components/PageHeader';
import { Reveal } from '../components/Reveal';
import { SeoHead } from '../components/SeoHead';
import {
  formatPhoneHref,
  formatWhatsAppLink,
  getFriendlyErrorMessage,
  isSafeHttpOrLocalUrl,
  isSafeMapEmbedUrl,
  validateContactForm,
} from '../utils/association';

export function ContactPage() {
  const { contact } = useSite();
  const [searchParams] = useSearchParams();

  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [subject, setSubject] = useState(searchParams.get('subject') || '');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const paramSub = searchParams.get('subject');
    if (paramSub) setSubject(paramSub);
  }, [searchParams]);

  const waLink = formatWhatsAppLink(contact.whatsapp);
  const safeFacebookUrl = isSafeHttpOrLocalUrl(contact.facebookUrl) ? contact.facebookUrl : '';
  const safeMapEmbed = isSafeMapEmbedUrl(contact.mapEmbedUrl) ? contact.mapEmbedUrl : '';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const result = validateContactForm({
      senderName,
      senderContact,
      subject,
      message,
      website,
    });

    if (!result.valid || !result.sanitized) {
      setErrors(result.errors as Record<string, string>);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitContactMessage({
        ...result.sanitized,
        website,
      });
      setSubmitted(true);
      setSenderName('');
      setSenderContact('');
      setSubject('');
      setMessage('');
      setWebsite('');
    } catch (err) {
      setSubmitError(
        getFriendlyErrorMessage(err, 'تعذر إرسال الرسالة حالياً. يرجى المحاولة لاحقاً.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <SeoHead
        title="تواصل معنا"
        description="تواصل مع جمعية نافع للأعمال الخيرية في مدينة لعيون، موريتانيا عبر القنوات الرسمية أو نموذج المراسلة."
      />
      <PageHeader
        eyebrow="القنوات الرسمية"
        title="تواصل معنا"
        description="نرحب باستفساراتكم وملاحظاتكم عبر وسائل التواصل المعتمدة لدى الجمعية أو من خلال نموذج المراسلة أدناه."
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Official Contact Channels */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <section className="surface-emerald-sanctuary text-white rounded-3xl p-7 sm:p-9 space-y-6 relative overflow-hidden shadow-xl">
                <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-45" />
                <div className="relative z-10 space-y-6">
                  <h2 className="font-display text-3xl font-bold text-white">
                    بيانات التواصل الرسمية
                  </h2>

                  <div className="space-y-5 text-sm text-[#DCE9E2]">
                    <div className="flex items-start gap-3.5">
                      <MapPin className="w-5 h-5 text-[#E6C778] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-white mb-1">الموقع الجغرافي</p>
                        <p className="leading-relaxed">
                          {contact.locationText || 'مدينة لعيون، موريتانيا'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Phone className="w-5 h-5 text-[#E6C778] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-white mb-1">أرقام الهاتف</p>
                        {contact.phones && contact.phones.length > 0 ? (
                          <ul className="space-y-1.5">
                            {contact.phones.map((phone, idx) => (
                              <li key={idx} className="space-y-0.5">
                                <a
                                  href={formatPhoneHref(phone)}
                                  dir="ltr"
                                  className="inline-block hover:text-[#E6C778] tabular-nums"
                                >
                                  {phone}
                                </a>
                                {phone.replace(/\D/g, '') === '22160717' && (
                                  <p className="text-[11px] text-[#B8CEC3]">
                                    رقم الهاتف الوارد في دليل FEDDAI للجمعيات
                                  </p>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[#B8CEC3]">تُضاف الأرقام الرسمية من لوحة الإدارة</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <MessageCircle className="w-5 h-5 text-[#E6C778] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-white mb-1">واتساب</p>
                        {waLink ? (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 text-[#E6C778] hover:underline tabular-nums"
                          >
                            <span>{contact.whatsapp}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <p className="text-[#B8CEC3]">يُضاف رقم واتساب الرسمي من لوحة الإدارة</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <Mail className="w-5 h-5 text-[#E6C778] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-white mb-1">البريد الإلكتروني</p>
                        {contact.email ? (
                          <a
                            href={`mailto:${contact.email}`}
                            className="text-[#E6C778] hover:underline break-all"
                          >
                            {contact.email}
                          </a>
                        ) : (
                          <p className="text-[#B8CEC3]">يُضاف البريد الإلكتروني من لوحة الإدارة</p>
                        )}
                      </div>
                    </div>

                    {contact.workingHours && (
                      <div className="flex items-start gap-3.5">
                        <Clock className="w-5 h-5 text-[#E6C778] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-white mb-1">أوقات العمل</p>
                          <p>{contact.workingHours}</p>
                        </div>
                      </div>
                    )}

                    <div className="pt-5 border-t border-white/15">
                      <p className="font-semibold text-white mb-1.5">صفحة فيسبوك الرسمية</p>
                      {safeFacebookUrl ? (
                        <div className="space-y-2.5">
                          <p className="text-xs text-[#D5E6DD]">{OFFICIAL_FACEBOOK_NAME}</p>
                          <a
                            href={safeFacebookUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-[#E6C778]/40 text-sm font-medium text-white hover:bg-white/20 transition-colors"
                          >
                            <span>زيارة صفحة فيسبوك</span>
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      ) : (
                        <p className="text-[#B8CEC3] text-xs">
                          يُضاف رابط الصفحة الرسمية من لوحة الإدارة.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </Reveal>

            {safeMapEmbed && (
              <div className="bg-white rounded-3xl border border-[#DCE6E0] overflow-hidden aspect-[4/3] shadow-sm">
                <iframe
                  title="موقع جمعية نافع للأعمال الخيرية"
                  src={safeMapEmbed}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Reveal delayMs={80}>
              <section className="surface-ivory-silk rounded-3xl border border-[#DCE6E0] p-7 sm:p-10">
                <h2 className="font-display text-3xl font-bold text-[#032B1E] mb-2">
                  أرسل رسالة إلى الجمعية
                </h2>
                <p className="text-sm text-[#475E50] leading-relaxed mb-8">
                  هذا النموذج مخصص للاستفسارات العامة. يرجى عدم إرسال أي بيانات شخصية أو وثائق تخص الأطفال أو الأسر.
                </p>

                {submitted ? (
                  <div className="py-12 text-center space-y-4">
                    <CheckCircle2 className="w-14 h-14 text-[#065F46] mx-auto" />
                    <h3 className="font-display text-3xl font-bold text-[#032B1E]">
                      تم استلام رسالتكم بنجاح
                    </h3>
                    <p className="text-sm text-[#475E50] max-w-md mx-auto leading-relaxed">
                      شكراً لتواصلكم مع جمعية نافع للأعمال الخيرية. ستصل رسالتكم إلى إدارة الجمعية لمراجعتها والرد عبر وسيلة التواصل المذكورة.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-7 py-2.5 rounded-full border border-[#C8DBD2] bg-white text-sm font-medium text-[#032B1E] hover:border-[#C89B3C] transition-colors cursor-pointer"
                    >
                      إرسال رسالة أخرى
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="contact-website">اترك هذا الحقل فارغاً</label>
                      <input
                        id="contact-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="senderName" className="block text-sm font-medium text-[#032B1E] mb-1.5">
                          الاسم الكامل
                        </label>
                        <input
                          id="senderName"
                          type="text"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="أدخل اسمك الكامل"
                          className="w-full px-4 py-3 rounded-xl border border-[#CFE0D5] bg-white text-sm text-[#0C1F18] focus:outline-none focus:border-[#065F46] transition-colors"
                        />
                        {errors.senderName && (
                          <p className="mt-1.5 text-xs text-red-700">{errors.senderName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="senderContact" className="block text-sm font-medium text-[#032B1E] mb-1.5">
                          رقم الهاتف أو البريد الإلكتروني
                        </label>
                        <input
                          id="senderContact"
                          type="text"
                          value={senderContact}
                          onChange={(e) => setSenderContact(e.target.value)}
                          placeholder="وسيلة التواصل للرد عليكم"
                          className="w-full px-4 py-3 rounded-xl border border-[#CFE0D5] bg-white text-sm text-[#0C1F18] focus:outline-none focus:border-[#065F46] transition-colors"
                        />
                        {errors.senderContact && (
                          <p className="mt-1.5 text-xs text-red-700">{errors.senderContact}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-[#032B1E] mb-1.5">
                        الموضوع
                      </label>
                      <input
                        id="subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="موضوع الاستفسار"
                        className="w-full px-4 py-3 rounded-xl border border-[#CFE0D5] bg-white text-sm text-[#0C1F18] focus:outline-none focus:border-[#065F46] transition-colors"
                      />
                      {errors.subject && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.subject}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-[#032B1E] mb-1.5">
                        نص الرسالة
                      </label>
                      <textarea
                        id="message"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="اكتب رسالتك أو استفسارك هنا..."
                        className="w-full px-4 py-3 rounded-xl border border-[#CFE0D5] bg-white text-sm text-[#0C1F18] leading-relaxed focus:outline-none focus:border-[#065F46] transition-colors resize-y"
                      />
                      {errors.message && (
                        <p className="mt-1.5 text-xs text-red-700">{errors.message}</p>
                      )}
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                      >
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-luxe-emerald inline-flex items-center justify-center gap-2 px-9 py-3.5 rounded-full text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'جاري الإرسال...' : 'إرسال الرسالة'}</span>
                    </button>
                  </form>
                )}
              </section>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}
