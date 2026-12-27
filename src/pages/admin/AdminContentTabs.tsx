import { useEffect, useState, type FormEvent } from 'react';
import { Check, Edit3, MailOpen, Plus, Trash2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import {
  fetchContactMessages,
  markMessageStatus,
  removeActivity,
  removeContactMessage,
  removeGalleryPhoto,
  removeNewsArticle,
  removeProject,
  saveActivity,
  saveGalleryPhoto,
  saveNewsArticle,
  saveProject,
  seedDefaultProjectsToFirestore,
} from '../../lib/firestoreService';
import { PROJECT_CATEGORIES } from '../../data/defaults';
import type { Activity, ContactMessage, NewsArticle, Project } from '../../types/association';
import { getFriendlyErrorMessage, splitLinesToList } from '../../utils/association';
import { ImageUploadField } from '../../components/admin/ImageUploadField';

const CATEGORY_OPTIONS = PROJECT_CATEGORIES.filter((c) => c !== 'الكل');

function InlineNotice({ notice }: { notice: { msg: string; isError?: boolean } | null }) {
  if (!notice) return null;
  return (
    <p
      role={notice.isError ? 'alert' : 'status'}
      className={`text-sm px-4 py-2.5 rounded-lg border ${
        notice.isError
          ? 'bg-red-50 border-red-200 text-red-800'
          : 'bg-[#F2F6F3] border-[#CFE0D5] text-[#064E3B]'
      }`}
    >
      {notice.msg}
    </p>
  );
}

interface ConfirmDeleteButtonsProps {
  id: string;
  label: string;
  confirmingId: string | null;
  busy: boolean;
  onAsk: (id: string) => void;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

function ConfirmDeleteButtons({
  id,
  label,
  confirmingId,
  busy,
  onAsk,
  onCancel,
  onConfirm,
}: ConfirmDeleteButtonsProps) {
  if (confirmingId === id) {
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={busy}
          onClick={() => onConfirm(id)}
          className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          تأكيد الحذف
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="px-2.5 py-1.5 rounded-lg border border-[#DCE4DE] text-xs text-[#475E50] hover:bg-[#F4F6F4] cursor-pointer whitespace-nowrap"
        >
          إلغاء
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onAsk(id)}
      aria-label={label}
      className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-60 cursor-pointer shrink-0"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

export function AdminProjectsTab() {
  const { projects, hasRemoteProjects, refreshData } = useSite();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingGalleryUrls, setEditingGalleryUrls] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [goalsText, setGoalsText] = useState('');
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [executionDate, setExecutionDate] = useState('');
  const [order, setOrder] = useState(projects.length + 1);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ msg: string; isError?: boolean } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setEditingGalleryUrls([]);
    setTitle('');
    setSlug('');
    setCategory(CATEGORY_OPTIONS[0]);
    setSummary('');
    setDescription('');
    setGoalsText('');
    setMainImageUrl('');
    setExecutionDate('');
    setOrder(projects.length + 1);
  };

  const loadForEdit = (p: Project) => {
    setEditingId(p.id);
    setEditingGalleryUrls(p.galleryUrls ?? []);
    setTitle(p.title);
    setSlug(p.slug);
    setCategory(p.category);
    setSummary(p.summary);
    setDescription(p.description);
    setGoalsText((p.goals || []).join('\n'));
    setMainImageUrl(p.mainImageUrl || '');
    setExecutionDate(p.executionDate || '');
    setOrder(p.order);
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await saveProject(
        {
          title,
          slug: slug || `project-${Date.now()}`,
          category,
          summary,
          description,
          goals: splitLinesToList(goalsText),
          mainImageUrl,
          galleryUrls: editingGalleryUrls,
          executionDate,
          order: Number(order) || 1,
        },
        editingId || undefined
      );
      await refreshData();
      resetForm();
      setNotice({ msg: 'تم حفظ المشروع بنجاح.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر حفظ المشروع.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await seedDefaultProjectsToFirestore();
      await refreshData();
      setNotice({ msg: 'تم حفظ المشاريع الستة الأساسية في قاعدة البيانات لتتمكن من تعديلها ورفع صورها.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر تهيئة المشاريع.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setNotice(null);
    try {
      await removeProject(id);
      setConfirmDeleteId(null);
      if (editingId === id) resetForm();
      await refreshData();
      setNotice({ msg: 'تم حذف المشروع.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر حذف المشروع.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#064E3B]">
              {editingId ? 'تعديل المشروع' : 'إضافة مشروع جديد'}
            </h2>
            <p className="text-sm text-[#475E50]">إدارة برامج الجمعية ومشاريعها وصورها وأهدافها.</p>
          </div>
          {!hasRemoteProjects && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeed}
              className="px-4 py-2 rounded-lg bg-[#F2F6F3] border border-[#CFE0D5] text-xs font-semibold text-[#064E3B] hover:bg-[#E4ECE7] disabled:opacity-60 cursor-pointer"
            >
              تفعيل المشاريع الأساسية الستة في قاعدة البيانات
            </button>
          )}
        </div>

        <InlineNotice notice={notice} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              minLength={2}
              maxLength={160}
              placeholder="اسم المشروع"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:outline-none focus:border-[#047857]"
            />
            <input
              dir="ltr"
              placeholder="المعرف المختصر (مثال: orphan-care)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:outline-none focus:border-[#047857]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:outline-none focus:border-[#047857]"
            >
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <input
            required
            minLength={5}
            maxLength={450}
            placeholder="ملخص قصير للمشروع"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:outline-none focus:border-[#047857]"
          />

          <textarea
            required
            minLength={5}
            rows={4}
            placeholder="وصف تفصيلي للمشروع"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:outline-none focus:border-[#047857]"
          />

          <textarea
            rows={3}
            placeholder="أهداف المشروع (سطر لكل هدف)"
            value={goalsText}
            onChange={(e) => setGoalsText(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:outline-none focus:border-[#047857]"
          />

          <ImageUploadField
            label="صورة المشروع الرئيسية"
            value={mainImageUrl}
            onChange={setMainImageUrl}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              placeholder="تاريخ التنفيذ (اختياري)"
              value={executionDate}
              onChange={(e) => setExecutionDate(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm focus:bg-white focus:outline-none focus:border-[#047857]"
            />
            <input
              type="number"
              min={1}
              max={1000}
              placeholder="ترتيب العرض"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm tabular-nums focus:bg-white focus:outline-none focus:border-[#047857]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{busy ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إضافة المشروع'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-lg border border-[#DCE4DE] text-sm text-[#475E50] cursor-pointer"
              >
                إلغاء التعديل
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8E3] divide-y divide-[#EAEEEB]">
        {projects.map((p) => (
          <div key={p.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              <p className="font-semibold text-[#064E3B] truncate">{p.title}</p>
              <p className="text-xs text-[#475E50] mt-0.5">{p.category} · ترتيب {p.order}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={() => loadForEdit(p)}
                aria-label={`تعديل ${p.title}`}
                className="p-2 rounded-lg border border-[#DCE4DE] text-[#064E3B] hover:bg-[#F2F6F3] disabled:opacity-60 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              {hasRemoteProjects && (
                <ConfirmDeleteButtons
                  id={p.id}
                  label={`حذف ${p.title}`}
                  confirmingId={confirmDeleteId}
                  busy={busy}
                  onAsk={setConfirmDeleteId}
                  onCancel={() => setConfirmDeleteId(null)}
                  onConfirm={handleDelete}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminActivitiesTab() {
  const { activities, projects, refreshData } = useSite();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [extraImageUrls, setExtraImageUrls] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [details, setDetails] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [projectId, setProjectId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ msg: string; isError?: boolean } | null>(null);

  const reset = () => {
    setEditingId(null);
    setExtraImageUrls([]);
    setTitle('');
    setSummary('');
    setDetails('');
    setYear(new Date().getFullYear());
    setDate(new Date().toISOString().slice(0, 10));
    setCategory(CATEGORY_OPTIONS[0]);
    setProjectId('');
    setImageUrl('');
  };

  const loadForEdit = (a: Activity) => {
    setEditingId(a.id);
    setTitle(a.title);
    setSummary(a.summary);
    setDetails(a.details || '');
    setYear(a.year);
    setDate(a.date);
    setCategory(a.category);
    setProjectId(a.projectId || '');
    setImageUrl(a.imageUrls?.[0] || '');
    setExtraImageUrls((a.imageUrls ?? []).slice(1));
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const linkedProj = projects.find((p) => p.id === projectId);
      const mergedImages = imageUrl ? [imageUrl, ...extraImageUrls.filter((u) => u !== imageUrl)] : extraImageUrls;
      await saveActivity(
        {
          title,
          summary,
          details,
          year: Number(year),
          date,
          category,
          projectId,
          projectTitle: linkedProj?.title || '',
          imageUrls: mergedImages,
        },
        editingId || undefined
      );
      await refreshData();
      reset();
      setNotice({ msg: 'تم حفظ النشاط في الأرشيف الزمني.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر حفظ النشاط.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setNotice(null);
    try {
      await removeActivity(id);
      setConfirmDeleteId(null);
      if (editingId === id) reset();
      await refreshData();
      setNotice({ msg: 'تم حذف النشاط.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر حذف النشاط.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#064E3B]">
          {editingId ? 'تعديل نشاط' : 'إضافة نشاط أو إنجاز'}
        </h2>
        <InlineNotice notice={notice} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              minLength={2}
              maxLength={200}
              placeholder="عنوان النشاط"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="md:col-span-2 px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
            >
              {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="number"
              required
              min={1990}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              placeholder="السنة"
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm tabular-nums"
            />
            <input
              required
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm tabular-nums"
            />
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
            >
              <option value="">ربط بمشروع (اختياري)</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>

          <input
            required
            minLength={5}
            maxLength={500}
            placeholder="ملخص موجز للنشاط"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
          />

          <textarea
            rows={4}
            placeholder="التفاصيل الكاملة للنشاط (اختياري)"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
          />

          <ImageUploadField label="صورة النشاط الحقيقية" value={imageUrl} onChange={setImageUrl} />

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'إضافة النشاط'}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="px-4 py-2.5 rounded-lg border border-[#DCE4DE] text-sm cursor-pointer">
                إلغاء
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8E3] divide-y divide-[#EAEEEB]">
        {activities.length === 0 ? (
          <p className="p-6 text-sm text-[#607668] text-center">لا توجد أنشطة مسجلة بعد.</p>
        ) : (
          activities.map((a) => (
            <div key={a.id} className="p-4 flex items-center justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <p className="font-semibold text-[#064E3B] truncate">{a.title}</p>
                <p className="text-xs text-[#475E50] tabular-nums">{a.year} · {a.date} · {a.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => loadForEdit(a)}
                  aria-label={`تعديل ${a.title}`}
                  className="p-2 rounded-lg border border-[#DCE4DE] text-[#064E3B] hover:bg-[#F2F6F3] disabled:opacity-60 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <ConfirmDeleteButtons
                  id={a.id}
                  label={`حذف ${a.title}`}
                  confirmingId={confirmDeleteId}
                  busy={busy}
                  onAsk={setConfirmDeleteId}
                  onCancel={() => setConfirmDeleteId(null)}
                  onConfirm={handleDelete}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminNewsTab() {
  const { news, refreshData } = useSite();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState('بيانات وأخبار');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ msg: string; isError?: boolean } | null>(null);

  const reset = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setContent('');
    setPublishDate(new Date().toISOString().slice(0, 10));
    setCategory('بيانات وأخبار');
    setImageUrl('');
  };

  const loadForEdit = (n: NewsArticle) => {
    setEditingId(n.id);
    setTitle(n.title);
    setSummary(n.summary);
    setContent(n.content);
    setPublishDate(n.publishDate);
    setCategory(n.category || 'بيانات وأخبار');
    setImageUrl(n.imageUrl || '');
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await saveNewsArticle(
        { title, summary, content, publishDate, category, imageUrl },
        editingId || undefined
      );
      await refreshData();
      reset();
      setNotice({ msg: 'تم نشر الخبر وحفظه بنجاح.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر حفظ الخبر.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setNotice(null);
    try {
      await removeNewsArticle(id);
      setConfirmDeleteId(null);
      if (editingId === id) reset();
      await refreshData();
      setNotice({ msg: 'تم حذف الخبر.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر حذف الخبر.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#064E3B]">
          {editingId ? 'تعديل خبر' : 'نشر خبر أو إعلان جديد'}
        </h2>
        <InlineNotice notice={notice} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required
            minLength={2}
            maxLength={220}
            placeholder="عنوان الخبر"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              type="date"
              value={publishDate}
              onChange={(e) => setPublishDate(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm tabular-nums"
            />
            <input
              placeholder="التصنيف (مثال: بيانات وأخبار)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
            />
          </div>
          <input
            required
            minLength={5}
            maxLength={500}
            placeholder="ملخص الخبر"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
          />
          <textarea
            required
            minLength={5}
            rows={5}
            placeholder="محتوى الخبر الكامل"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
          />
          <ImageUploadField label="صورة الخبر" value={imageUrl} onChange={setImageUrl} />

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
            >
              {busy ? 'جاري الحفظ...' : editingId ? 'حفظ التعديلات' : 'نشر الخبر'}
            </button>
            {editingId && (
              <button type="button" onClick={reset} className="px-4 py-2.5 rounded-lg border border-[#DCE4DE] text-sm cursor-pointer">
                إلغاء
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8E3] divide-y divide-[#EAEEEB]">
        {news.length === 0 ? (
          <p className="p-6 text-sm text-[#607668] text-center">لا توجد أخبار منشورة بعد.</p>
        ) : (
          news.map((n) => (
            <div key={n.id} className="p-4 flex items-center justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <p className="font-semibold text-[#064E3B] truncate">{n.title}</p>
                <p className="text-xs text-[#475E50] tabular-nums">{n.publishDate}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => loadForEdit(n)}
                  aria-label={`تعديل ${n.title}`}
                  className="p-2 rounded-lg border border-[#DCE4DE] text-[#064E3B] hover:bg-[#F2F6F3] disabled:opacity-60 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <ConfirmDeleteButtons
                  id={n.id}
                  label={`حذف ${n.title}`}
                  confirmingId={confirmDeleteId}
                  busy={busy}
                  onAsk={setConfirmDeleteId}
                  onCancel={() => setConfirmDeleteId(null)}
                  onConfirm={handleDelete}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminGalleryTab() {
  const { gallery, refreshData } = useSite();
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ msg: string; isError?: boolean } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      setNotice({ msg: 'يرجى رفع صورة أصلية أو إدخال رابطها أولاً.', isError: true });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      await saveGalleryPhoto({ title, imageUrl, year: Number(year), category, caption });
      await refreshData();
      setTitle('');
      setImageUrl('');
      setCaption('');
      setNotice({ msg: 'تمت إضافة الصورة إلى المعرض بنجاح.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر إضافة الصورة.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setNotice(null);
    try {
      await removeGalleryPhoto(id);
      setConfirmDeleteId(null);
      await refreshData();
      setNotice({ msg: 'تم حذف الصورة من المعرض.' });
    } catch (err) {
      setNotice({ msg: getFriendlyErrorMessage(err, 'تعذر حذف الصورة.'), isError: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#064E3B]">إدارة معرض الصور</h2>
        <InlineNotice notice={notice} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              placeholder="عنوان الصورة"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
            />
            <input
              type="number"
              required
              min={1990}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm tabular-nums"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
            >
              {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <ImageUploadField label="ملف الصورة الأصلية" value={imageUrl} onChange={setImageUrl} />
          <input
            placeholder="وصف مختصر للصورة (اختياري)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'جاري الإضافة...' : 'إضافة الصورة إلى المعرض'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {gallery.map((photo) => (
          <div key={photo.id} className="bg-white rounded-xl border border-[#E2E8E3] overflow-hidden">
            <img src={photo.imageUrl} alt={photo.title} loading="lazy" className="w-full aspect-[4/3] object-cover" />
            <div className="p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#064E3B] truncate">{photo.title}</p>
                <p className="text-[11px] text-[#475E50] tabular-nums">{photo.year}</p>
              </div>
              <ConfirmDeleteButtons
                id={photo.id}
                label={`حذف صورة ${photo.title}`}
                confirmingId={confirmDeleteId}
                busy={busy}
                onAsk={setConfirmDeleteId}
                onCancel={() => setConfirmDeleteId(null)}
                onConfirm={handleDelete}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminMessagesTab() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchContactMessages();
      setMessages(list);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'تعذر تحميل الرسائل.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleStatus = async (m: ContactMessage) => {
    setBusy(true);
    setError('');
    try {
      await markMessageStatus(m.id, m.status === 'unread' ? 'read' : 'unread');
      await load();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'تعذر تحديث حالة الرسالة.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setError('');
    try {
      await removeContactMessage(id);
      setConfirmDeleteId(null);
      await load();
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'تعذر حذف الرسالة.'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="bg-white rounded-xl border border-[#E2E8E3] p-8 text-sm text-[#475E50]">جاري تحميل الرسائل...</div>;
  }

  return (
    <div className="bg-white rounded-xl border border-[#E2E8E3] divide-y divide-[#EAEEEB]">
      <div className="p-6 space-y-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#064E3B]">رسائل الزوار</h2>
          <p className="text-sm text-[#475E50] mt-1">الرسائل المرسلة من صفحة تواصل معنا — مرئية للإدارة فقط.</p>
        </div>
        {error && (
          <div role="alert" className="bg-red-50 rounded-lg border border-red-200 px-4 py-2.5 text-sm text-red-800">
            {error}
          </div>
        )}
      </div>
      {messages.length === 0 ? (
        <p className="p-10 text-center text-sm text-[#607668]">لا توجد رسائل جديدة حتى الآن.</p>
      ) : (
        messages.map((m) => (
          <div key={m.id} className="p-6 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-[#064E3B]">{m.subject}</p>
                <p className="text-xs text-[#475E50]">
                  {m.senderName} · <span dir="ltr">{m.senderContact}</span>
                  {' · '}
                  {m.status === 'unread' ? 'غير مقروءة' : 'مقروءة'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggleStatus(m)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE4DE] text-xs font-medium text-[#064E3B] hover:bg-[#F2F6F3] disabled:opacity-60 cursor-pointer"
                >
                  {m.status === 'unread' ? <Check className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                  <span>{m.status === 'unread' ? 'تحديد كمقروءة' : 'إعادة كغير مقروءة'}</span>
                </button>
                <ConfirmDeleteButtons
                  id={m.id}
                  label="حذف الرسالة"
                  confirmingId={confirmDeleteId}
                  busy={busy}
                  onAsk={setConfirmDeleteId}
                  onCancel={() => setConfirmDeleteId(null)}
                  onConfirm={handleDelete}
                />
              </div>
            </div>
            <p className="text-sm text-[#364A3E] leading-relaxed whitespace-pre-line">{m.message}</p>
          </div>
        ))
      )}
    </div>
  );
}
