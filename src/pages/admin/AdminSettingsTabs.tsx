import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { saveAboutInfo, saveContactInfo, saveSiteSettings } from '../../lib/firestoreService';
import { getFriendlyErrorMessage, splitLinesToList } from '../../utils/association';
import { ImageUploadField } from '../../components/admin/ImageUploadField';

function StatusBanner({ msg, isError }: { msg: string; isError?: boolean }) {
  if (!msg) return null;
  return (
    <div
      role="status"
      className={`p-3.5 rounded-lg text-sm border ${
        isError
          ? 'bg-red-50 border-red-200 text-red-800'
          : 'bg-[#F2F6F3] border-[#CFE0D5] text-[#064E3B]'
      }`}
    >
      {msg}
    </div>
  );
}

export function AdminSettingsTab() {
  const { settings, refreshData } = useSite();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ msg: string; isError?: boolean } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await saveSiteSettings({
        logoUrl: form.logoUrl,
        heroImageUrl: form.heroImageUrl,
        heroTitle: form.heroTitle,
        heroSubtitle: form.heroSubtitle,
        aboutSummary: form.aboutSummary,
        missionHighlight: form.missionHighlight,
        ctaTitle: form.ctaTitle,
      });
      await refreshData();
      setStatus({ msg: 'تم حفظ إعدادات الموقع والصفحة الرئيسية بنجاح.' });
    } catch (err) {
      setStatus({
        msg: getFriendlyErrorMessage(err, 'تعذر حفظ الإعدادات.'),
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#064E3B]">الهوية وإعدادات الصفحة الرئيسية</h2>
        <p className="text-sm text-[#475E50] mt-1">
          تعديل شعار الجمعية، صورة القسم الرئيسي، والعناوين والنصوص المعروضة للزوار.
        </p>
      </div>

      {status && <StatusBanner msg={status.msg} isError={status.isError} />}

      <ImageUploadField
        label="شعار الجمعية الرسمي"
        value={form.logoUrl}
        onChange={(url) => setForm((f) => ({ ...f, logoUrl: url }))}
        helperText="يُنصح بالإبقاء على شعار الجمعية الأصلي دون تغيير."
      />

      <ImageUploadField
        label="صورة القسم الرئيسي (Hero)"
        value={form.heroImageUrl || ''}
        onChange={(url) => setForm((f) => ({ ...f, heroImageUrl: url }))}
        helperText="ارفع صورة حقيقية ومؤثرة من أنشطة الجمعية (JPG, PNG, WebP بحد أقصى 4 ميغابايت)."
      />

      <div className="grid grid-cols-1 gap-5">
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">العنوان الرئيسي</label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={160}
            value={form.heroTitle}
            onChange={(e) => setForm((f) => ({ ...f, heroTitle: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">الوصف المختصر في الواجهة</label>
          <textarea
            rows={3}
            required
            minLength={2}
            maxLength={500}
            value={form.heroSubtitle}
            onChange={(e) => setForm((f) => ({ ...f, heroSubtitle: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">نبذة عن الجمعية (في الصفحة الرئيسية)</label>
          <textarea
            rows={3}
            value={form.aboutSummary || ''}
            onChange={(e) => setForm((f) => ({ ...f, aboutSummary: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">نص رسالة الجمعية المميز</label>
          <textarea
            rows={3}
            value={form.missionHighlight || ''}
            onChange={(e) => setForm((f) => ({ ...f, missionHighlight: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">عنوان قسم الدعوة للتواصل</label>
          <input
            type="text"
            value={form.ctaTitle || ''}
            onChange={(e) => setForm((f) => ({ ...f, ctaTitle: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</span>
      </button>
    </form>
  );
}

export function AdminAboutTab() {
  const { about, refreshData } = useSite();
  const [definition, setDefinition] = useState(about.definition);
  const [originAndJourney, setOriginAndJourney] = useState(about.originAndJourney || '');
  const [foundingStory, setFoundingStory] = useState(about.foundingStory || '');
  const [founder, setFounder] = useState(about.founder || '');
  const [currentManagement, setCurrentManagement] = useState(about.currentManagement || '');
  const [vision, setVision] = useState(about.vision);
  const [mission, setMission] = useState(about.mission);
  const [goalsText, setGoalsText] = useState((about.goals || []).join('\n'));
  const [valuesText, setValuesText] = useState((about.values || []).join('\n'));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ msg: string; isError?: boolean } | null>(null);

  useEffect(() => {
    setDefinition(about.definition);
    setOriginAndJourney(about.originAndJourney || '');
    setFoundingStory(about.foundingStory || '');
    setFounder(about.founder || '');
    setCurrentManagement(about.currentManagement || '');
    setVision(about.vision);
    setMission(about.mission);
    setGoalsText((about.goals || []).join('\n'));
    setValuesText((about.values || []).join('\n'));
  }, [about]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await saveAboutInfo({
        definition,
        originAndJourney,
        foundingStory,
        founder,
        currentManagement,
        vision,
        mission,
        goals: splitLinesToList(goalsText),
        values: splitLinesToList(valuesText),
      });
      await refreshData();
      setStatus({ msg: 'تم تحديث معلومات صفحة «من نحن» بنجاح.' });
    } catch (err) {
      setStatus({
        msg: getFriendlyErrorMessage(err, 'تعذر حفظ البيانات.'),
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#064E3B]">محتوى صفحة «من نحن»</h2>
        <p className="text-sm text-[#475E50] mt-1">
          أضف المعلومات الرسمية الموثقة عن الجمعية. اترك أي حقل فارغاً إذا لم تتوفر بياناته المعتمدة بعد.
        </p>
      </div>

      {status && <StatusBanner msg={status.msg} isError={status.isError} />}

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">التعريف بالجمعية</label>
          <textarea
            rows={4}
            required
            value={definition}
            onChange={(e) => setDefinition(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-[#064E3B] mb-1.5">الرؤية</label>
            <textarea
              rows={3}
              required
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#064E3B] mb-1.5">الرسالة</label>
            <textarea
              rows={3}
              required
              value={mission}
              onChange={(e) => setMission(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">نشأتها ومسيرتها</label>
          <textarea
            rows={3}
            value={originAndJourney}
            onChange={(e) => setOriginAndJourney(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">قصة التأسيس</label>
          <textarea
            rows={3}
            value={foundingStory}
            onChange={(e) => setFoundingStory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-[#064E3B] mb-1.5">مؤسس الجمعية</label>
            <textarea
              rows={2}
              value={founder}
              onChange={(e) => setFounder(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#064E3B] mb-1.5">الإدارة الحالية</label>
            <textarea
              rows={2}
              value={currentManagement}
              onChange={(e) => setCurrentManagement(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-[#064E3B] mb-1.5">الأهداف (سطر لكل هدف)</label>
            <textarea
              rows={5}
              value={goalsText}
              onChange={(e) => setGoalsText(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#064E3B] mb-1.5">المبادئ والقيم (سطر لكل قيمة)</label>
            <textarea
              rows={5}
              value={valuesText}
              onChange={(e) => setValuesText(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'جاري الحفظ...' : 'حفظ بيانات من نحن'}</span>
      </button>
    </form>
  );
}

export function AdminContactTab() {
  const { contact, refreshData } = useSite();
  const [phonesText, setPhonesText] = useState((contact.phones || []).join('\n'));
  const [whatsapp, setWhatsapp] = useState(contact.whatsapp || '');
  const [email, setEmail] = useState(contact.email || '');
  const [locationText, setLocationText] = useState(contact.locationText || '');
  const [facebookUrl, setFacebookUrl] = useState(contact.facebookUrl || '');
  const [mapEmbedUrl, setMapEmbedUrl] = useState(contact.mapEmbedUrl || '');
  const [workingHours, setWorkingHours] = useState(contact.workingHours || '');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ msg: string; isError?: boolean } | null>(null);

  useEffect(() => {
    setPhonesText((contact.phones || []).join('\n'));
    setWhatsapp(contact.whatsapp || '');
    setEmail(contact.email || '');
    setLocationText(contact.locationText || '');
    setFacebookUrl(contact.facebookUrl || '');
    setMapEmbedUrl(contact.mapEmbedUrl || '');
    setWorkingHours(contact.workingHours || '');
  }, [contact]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await saveContactInfo({
        phones: splitLinesToList(phonesText, 5, 40),
        whatsapp,
        email,
        locationText,
        facebookUrl,
        mapEmbedUrl,
        workingHours,
      });
      await refreshData();
      setStatus({ msg: 'تم تحديث بيانات التواصل الرسمية بنجاح.' });
    } catch (err) {
      setStatus({
        msg: getFriendlyErrorMessage(err, 'تعذر حفظ بيانات التواصل.'),
        isError: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#064E3B]">بيانات التواصل الرسمية</h2>
        <p className="text-sm text-[#475E50] mt-1">
          حدّث أرقام الهاتف والواتساب والبريد الإلكتروني والموقع وصفحة فيسبوك الرسمية.
        </p>
      </div>

      {status && <StatusBanner msg={status.msg} isError={status.isError} />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">أرقام الهاتف (رقم في كل سطر)</label>
          <textarea
            rows={3}
            dir="ltr"
            value={phonesText}
            onChange={(e) => setPhonesText(e.target.value)}
            placeholder="+222 ..."
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">رقم واتساب أو رابط wa.me</label>
          <input
            type="text"
            dir="ltr"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+222 ..."
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">البريد الإلكتروني</label>
          <input
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">أوقات العمل (اختياري)</label>
          <input
            type="text"
            value={workingHours}
            onChange={(e) => setWorkingHours(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#064E3B] mb-1.5">الموقع الجغرافي / العنوان</label>
        <input
          type="text"
          required
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">رابط صفحة فيسبوك الرسمية</label>
          <input
            type="url"
            dir="ltr"
            value={facebookUrl}
            onChange={(e) => setFacebookUrl(e.target.value)}
            placeholder="https://facebook.com/..."
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[#064E3B] mb-1.5">رابط تضمين الخريطة (اختياري)</label>
          <input
            type="url"
            dir="ltr"
            value={mapEmbedUrl}
            onChange={(e) => setMapEmbedUrl(e.target.value)}
            placeholder="https://www.google.com/maps/embed?..."
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:border-[#047857] focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'جاري الحفظ...' : 'حفظ بيانات التواصل'}</span>
      </button>
    </form>
  );
}
