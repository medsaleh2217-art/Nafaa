import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { BOOTSTRAP_ADMIN_EMAIL } from '../../data/defaults';
import {
  addAdminEmail,
  fetchAdminEmails,
  removeAdminEmail,
  updateAdminEmail,
} from '../../lib/firestoreService';
import type { AdminEmailEntry } from '../../types/association';
import {
  getFriendlyErrorMessage,
  MAX_ADMIN_DISPLAY_NAME_LEN,
  MAX_ADMIN_EMAIL_LEN,
  normalizeAdminEmail,
  validateAdminEmailInput,
} from '../../utils/association';

export function AdminAccessTab() {
  const { user, isSuperAdmin } = useSite();
  const [entries, setEntries] = useState<AdminEmailEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [roleInput, setRoleInput] = useState<'admin' | 'super_admin'>('admin');
  const [submitting, setSubmitting] = useState(false);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [confirmDeleteEmail, setConfirmDeleteEmail] = useState<string | null>(null);
  const [status, setStatus] = useState<{ msg: string; isError?: boolean } | null>(null);

  const currentUserEmail = normalizeAdminEmail(user?.email || '');
  const ownerEmail = normalizeAdminEmail(BOOTSTRAP_ADMIN_EMAIL);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAdminEmails();
      setEntries(list);
    } catch (err) {
      setStatus({
        msg: getFriendlyErrorMessage(err, 'تعذر تحميل قائمة المشرفين.'),
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const validation = validateAdminEmailInput(emailInput, displayNameInput, BOOTSTRAP_ADMIN_EMAIL);
    if (!validation.valid) {
      setStatus({ msg: validation.error || 'يرجى التحقق من البريد الإلكتروني.', isError: true });
      return;
    }

    setSubmitting(true);
    try {
      const addedEmail = await addAdminEmail({
        email: emailInput,
        displayName: displayNameInput,
        role: roleInput,
      });
      setEmailInput('');
      setDisplayNameInput('');
      setRoleInput('admin');
      await loadEntries();
      setStatus({
        msg: `تمت إضافة (${addedEmail}) بنجاح. يمكنه الآن الدخول بحساب Google المطابق.`,
      });
    } catch (err) {
      setStatus({
        msg: getFriendlyErrorMessage(err, 'تعذر إضافة المشرف.'),
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (entry: AdminEmailEntry, nextRole: 'admin' | 'super_admin') => {
    if (entry.role === nextRole) return;
    setStatus(null);
    setBusyEmail(entry.email);
    try {
      await updateAdminEmail(entry.email, {
        displayName: entry.displayName ?? '',
        role: nextRole,
      });
      await loadEntries();
      setStatus({ msg: `تم تحديث صلاحية (${entry.email}) بنجاح.` });
    } catch (err) {
      setStatus({
        msg: getFriendlyErrorMessage(err, 'تعذر تحديث الصلاحية.'),
        isError: true,
      });
    } finally {
      setBusyEmail(null);
    }
  };

  const handleDelete = async (email: string) => {
    setStatus(null);
    setBusyEmail(email);
    try {
      await removeAdminEmail(email);
      setConfirmDeleteEmail(null);
      await loadEntries();
      setStatus({ msg: `تمت إزالة صلاحية الدخول عن (${email}).` });
    } catch (err) {
      setStatus({
        msg: getFriendlyErrorMessage(err, 'تعذر حذف المشرف.'),
        isError: true,
      });
    } finally {
      setBusyEmail(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8E3] p-6 sm:p-8 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#064E3B] flex items-center gap-2">
            <Users className="w-6 h-6 text-[#047857]" />
            <span>إدارة المشرفين وصلاحيات الدخول</span>
          </h2>
          <p className="text-sm text-[#475E50] mt-1 leading-relaxed">
            أضف عناوين البريد الإلكتروني المعتمدة للسماح لأعضاء الإدارة بالدخول عبر حساب Google المطابق وتعديل محتوى الموقع ورفع الصور.
          </p>
        </div>
      </div>

      {status && (
        <div
          role={status.isError ? 'alert' : 'status'}
          className={`p-3.5 rounded-lg text-sm border ${
            status.isError
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-[#F2F6F3] border-[#CFE0D5] text-[#064E3B]'
          }`}
        >
          {status.msg}
        </div>
      )}

      {!isSuperAdmin && (
        <div className="p-4 rounded-xl bg-[#FAF6EC] border border-[#E7D8B4] text-sm text-[#6B4E16] leading-relaxed">
          حسابك يحمل صلاحية <strong>مشرف</strong> (إدارة محتوى الموقع). إضافة أو تعديل أو إزالة المشرفين متاحة للمشرف الرئيسي فقط.
        </div>
      )}

      {isSuperAdmin && (
        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-[#DCE4DE] bg-[#FAFBF9] p-5 space-y-4"
        >
          <h3 className="text-sm font-bold text-[#064E3B] flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#047857]" />
            <span>إضافة مشرف جديد</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-medium text-[#064E3B] mb-1.5">
                البريد الإلكتروني (Google) *
              </label>
              <input
                type="email"
                dir="ltr"
                required
                maxLength={MAX_ADMIN_EMAIL_LEN}
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD7] bg-white text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#064E3B] mb-1.5">
                الاسم أو الصفة (اختياري)
              </label>
              <input
                type="text"
                maxLength={MAX_ADMIN_DISPLAY_NAME_LEN}
                value={displayNameInput}
                onChange={(e) => setDisplayNameInput(e.target.value)}
                placeholder="مثال: مسؤول الإعلام"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD7] bg-white text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#064E3B] mb-1.5">
                مستوى الصلاحية
              </label>
              <select
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value as 'admin' | 'super_admin')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D4DDD7] bg-white text-sm focus:border-[#047857] focus:outline-none"
              >
                <option value="admin">مشرف (إدارة المحتوى فقط)</option>
                <option value="super_admin">مشرف رئيسي (إدارة المحتوى والمشرفين)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
            <p className="text-xs text-[#5B7062]">
              تنبيه: يجب أن يسجل الشخص الدخول بنفس حساب Google المطابق للبريد المضاف.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'جاري الإضافة...' : 'إضافة مشرف'}</span>
            </button>
          </div>
        </form>
      )}

      {/* List of authorized admins */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[#064E3B]">قائمة الحسابات المصرح لها</h3>

        {/* Bootstrap primary owner */}
        <div className="rounded-xl border border-[#CFE0D5] bg-[#F2F6F3] p-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#064E3B] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p dir="ltr" className="text-sm font-bold text-[#064E3B] truncate text-right">
                {ownerEmail}
              </p>
              <p className="text-xs text-[#475E50]">الحساب الأساسي للجمعية — محمي من الحذف</p>
            </div>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#B48327]/15 text-[#7A5714] text-xs font-bold whitespace-nowrap">
            مشرف رئيسي
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-[#5B7062] py-4">جاري تحميل قائمة المشرفين...</p>
        ) : entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D4DDD7] p-6 text-center text-sm text-[#5B7062]">
            لم يتم إضافة مشرفين إضافيين بعد. فقط الحساب الأساسي أعلاه لديه صلاحية الدخول حالياً.
          </div>
        ) : (
          <div className="divide-y divide-[#E7EDE9] rounded-xl border border-[#DCE4DE] overflow-hidden">
            {entries.map((entry) => {
              const isSelf = entry.email === currentUserEmail;
              const isBusy = busyEmail === entry.email;
              const confirming = confirmDeleteEmail === entry.email;

              return (
                <div
                  key={entry.email}
                  className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p dir="ltr" className="text-sm font-bold text-[#064E3B] truncate">
                        {entry.email}
                      </p>
                      {isSelf && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#EAF2EE] text-[#064E3B]">
                          حسابك الحالي
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5B7062]">
                      {entry.displayName ? `${entry.displayName} • ` : ''}
                      أُضيف بواسطة:{' '}
                      <span dir="ltr" className="inline-block">
                        {entry.addedBy}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                    {isSuperAdmin && !isSelf ? (
                      <select
                        aria-label={`صلاحية ${entry.email}`}
                        value={entry.role}
                        disabled={isBusy}
                        onChange={(e) =>
                          handleRoleChange(entry, e.target.value as 'admin' | 'super_admin')
                        }
                        className="px-3 py-1.5 rounded-lg border border-[#D4DDD7] bg-[#FAFBF9] text-xs font-medium text-[#064E3B] focus:border-[#047857] focus:outline-none disabled:opacity-60"
                      >
                        <option value="admin">مشرف</option>
                        <option value="super_admin">مشرف رئيسي</option>
                      </select>
                    ) : (
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                          entry.role === 'super_admin'
                            ? 'bg-[#B48327]/15 text-[#7A5714]'
                            : 'bg-[#EAF2EE] text-[#064E3B]'
                        }`}
                      >
                        {entry.role === 'super_admin' ? 'مشرف رئيسي' : 'مشرف'}
                      </span>
                    )}

                    {isSuperAdmin && !isSelf && (
                      confirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(entry.email)}
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                          >
                            {isBusy ? 'جاري الحذف...' : 'تأكيد الحذف'}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteEmail(null)}
                            className="px-3 py-1.5 rounded-lg border border-[#D4DDD7] text-xs text-[#475E50] hover:bg-[#F4F6F4] cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteEmail(entry.email)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium disabled:opacity-60 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
