import type { Activity, GalleryPhoto, Project } from '../types/association';


export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function sanitizeSlug(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 100);
  }
  return `project-${Date.now().toString(36)}`;
}

export function isSafeHttpOrLocalUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeOptionalUrl(url: string | undefined | null, maxLen = 500): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  if (!isSafeHttpOrLocalUrl(trimmed)) return '';
  return trimmed.slice(0, maxLen);
}

export function splitLinesToList(text: string, maxItems = 15, maxItemLen = 300): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, maxItems)
    .map((line) => line.slice(0, maxItemLen));
}

export interface ContactFormInput {
  senderName: string;
  senderContact: string;
  subject: string;
  message: string;
  website?: string; // honeypot
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<'senderName' | 'senderContact' | 'subject' | 'message', string>>;
  sanitized?: {
    senderName: string;
    senderContact: string;
    subject: string;
    message: string;
  };
}

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};
  const senderName = input.senderName.trim();
  const senderContact = input.senderContact.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (senderName.length < 2 || senderName.length > 120) {
    errors.senderName = 'يرجى إدخال الاسم الكامل (حرفان على الأقل).';
  }
  if (senderContact.length < 4 || senderContact.length > 150) {
    errors.senderContact = 'يرجى إدخال رقم هاتف أو بريد إلكتروني صحيح للتواصل.';
  }
  if (subject.length < 2 || subject.length > 160) {
    errors.subject = 'يرجى تحديد موضوع الرسالة.';
  }
  if (message.length < 10 || message.length > 3000) {
    errors.message = 'يرجى كتابة نص الرسالة (10 أحرف على الأقل).';
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    sanitized: valid ? { senderName, senderContact, subject, message } : undefined,
  };
}

export function filterProjectsByCategory(projects: Project[], category: string): Project[] {
  const sorted = [...projects].sort((a, b) => a.order - b.order);
  if (!category || category === 'الكل') {
    return sorted;
  }
  return sorted.filter((item) => item.category === category);
}

export interface YearGroup {
  year: number;
  items: Activity[];
}

export function groupActivitiesByYear(activities: Activity[], category = 'الكل'): YearGroup[] {
  const filtered =
    !category || category === 'الكل'
      ? activities
      : activities.filter((item) => item.category === category);

  const map = new Map<number, Activity[]>();
  for (const act of filtered) {
    const existing = map.get(act.year) ?? [];
    existing.push(act);
    map.set(act.year, existing);
  }

  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({
      year,
      items: items.sort((a, b) => b.date.localeCompare(a.date)),
    }));
}

export function extractUniqueYears(years: number[]): number[] {
  return Array.from(new Set(years.filter((y) => Number.isFinite(y)))).sort((a, b) => b - a);
}

export function filterGalleryPhotos(
  photos: GalleryPhoto[],
  yearFilter: number | 'all',
  categoryFilter: string
): GalleryPhoto[] {
  return photos.filter((photo) => {
    const matchesYear = yearFilter === 'all' || photo.year === yearFilter;
    const matchesCategory =
      !categoryFilter || categoryFilter === 'الكل' || photo.category === categoryFilter;
    return matchesYear && matchesCategory;
  });
}

export function formatWhatsAppLink(rawPhone: string | undefined): string {
  if (!rawPhone) return '';
  const trimmed = rawPhone.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://wa.me/')) {
    return trimmed;
  }
  const digits = trimmed.replace(/[^\d]/g, '');
  if (digits.length < 7) return '';
  return `https://wa.me/${digits}`;
}

export function formatPhoneHref(rawPhone: string | undefined): string {
  if (!rawPhone) return '';
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  return cleaned.length >= 6 ? `tel:${cleaned}` : '';
}

export function validateImageUploadMeta(mimeType: string, sizeBytes: number): {
  ok: boolean;
  error?: string;
} {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      ok: false,
      error: 'صيغة الصورة غير مدعومة. الصيغ المسموحة: JPG, PNG, WebP.',
    };
  }
  if (sizeBytes <= 0 || sizeBytes > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'حجم الصورة يجب ألا يتجاوز 4 ميغابايت.',
    };
  }
  return { ok: true };
}

export function buildDocId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '') || 'item';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${safePrefix}_${Date.now()}_${rand}`;
}

export const ADMIN_EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
export const MAX_ADMIN_EMAIL_LEN = 150;
export const MAX_ADMIN_DISPLAY_NAME_LEN = 120;

export function normalizeAdminEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export interface AdminEmailValidationResult {
  valid: boolean;
  error?: string;
  normalizedEmail?: string;
  sanitizedDisplayName?: string;
}

export function validateAdminEmailInput(
  rawEmail: string,
  displayName = '',
  ownerEmail = ''
): AdminEmailValidationResult {
  const normalizedEmail = normalizeAdminEmail(rawEmail);
  const sanitizedDisplayName = displayName.trim().slice(0, MAX_ADMIN_DISPLAY_NAME_LEN);

  if (
    !normalizedEmail ||
    normalizedEmail.length < 5 ||
    normalizedEmail.length > MAX_ADMIN_EMAIL_LEN ||
    !ADMIN_EMAIL_PATTERN.test(normalizedEmail)
  ) {
    return {
      valid: false,
      error: 'يرجى إدخال بريد إلكتروني صحيح (مثال: name@gmail.com).',
    };
  }

  if (ownerEmail && normalizedEmail === normalizeAdminEmail(ownerEmail)) {
    return {
      valid: false,
      error: 'هذا البريد هو حساب المشرف الرئيسي المعتمد تلقائياً.',
    };
  }

  return {
    valid: true,
    normalizedEmail,
    sanitizedDisplayName,
  };
}

export function isSafeMapEmbedUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'www.google.com' ||
      host === 'maps.google.com' ||
      host === 'www.openstreetmap.org' ||
      host === 'openstreetmap.org'
    );
  } catch {
    return false;
  }
}

export function getFriendlyErrorMessage(err: unknown, fallback = 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.'): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  if (!raw) return fallback;

  let textToInspect = raw;
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      textToInspect = parsed.error;
    }
  } catch {
    // Not a JSON error string; inspect raw message directly
  }

  const lower = textToInspect.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'لا تملك صلاحية تنفيذ هذا الإجراء. يرجى التأكد من تسجيل الدخول بحساب الإدارة المعتمد.';
  }
  if (lower.includes('quota')) {
    return 'تم الوصول إلى الحد اليومي المؤقت لقاعدة البيانات. يرجى المحاولة لاحقاً.';
  }
  if (lower.includes('offline') || lower.includes('network') || lower.includes('failed to fetch')) {
    return 'تعذر الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.';
  }
  if (lower.includes('unavailable') || lower.includes('deadline-exceeded')) {
    return 'الخدمة غير متاحة مؤقتاً. يرجى المحاولة بعد قليل.';
  }
  if (lower.includes('popup-closed-by-user')) {
    return 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.';
  }

  // If message is already clean Arabic user-facing text (not internal JSON), return it directly
  if (!raw.trim().startsWith('{') && /[\u0600-\u06FF]/.test(raw)) {
    return raw;
  }
  return fallback;
}

export function normalizeAssociationCopy(text: string): string {
  if (!text) return text;
  return text
    .replace(/الأسر الفقيرة،\s*والأسر المتعففة/g, 'الأسر المتعففة')
    .replace(/الأسر الفقيرة\s+والمتعففة/g, 'الأسر المتعففة')
    .replace(/الأسر المتعففة،\s*والأسر المحتاجة/g, 'الأسر المتعففة')
    .replace(/الأسر المتعففة\s+والمحتاجة/g, 'الأسر المتعففة')
    .replace(/الأسر المحتاجة\s+والمتعففة/g, 'الأسر المتعففة')
    .replace(/دعم الأسر المحتاجة/g, 'دعم الأسر المتعففة')
    .replace(/الأسر الفقيرة/g, 'الأسر المتعففة')
    .replace(/الأسر المحتاجة/g, 'الأسر المتعففة')
    .replace(/الأسر المحتاج(?=\s|[.,،؛:!?)]|$)/g, 'الأسر المتعففة')
    .replace(/الفقيرة\s+والمتعففة/g, 'المتعففة')
    .replace(/الفئات المحتاجة/g, 'الأسر المتعففة')
    .replace(/للمناطق المحتاجة/g, 'للمناطق التي تحتاج إلى المياه')
    .replace(/ذوي الاحتياجات الخاصة/g, 'أصحاب الهمم')
    .replace(/ذوو الاحتياجات الخاصة/g, 'أصحاب الهمم')
    .replace(/المعاق(?:ون|ين)?(?=\s|[.,،؛:!?)]|$)/g, 'أصحاب الهمم')
    .replace(
      /في مدينة لعيون والحوضين ولعصابة ونواكشوط/g,
      'في عموم الجمهورية الإسلامية الموريتانية انطلاقاً من مقرها في مدينة لعيون'
    )
    .replace(
      /في لعيون والحوضين ولعصابة ونواكشوط/g,
      'في عموم موريتانيا انطلاقاً من المقر الرئيسي في مدينة لعيون'
    )
    .replace(
      /في لعيون ونطاق تدخل الجمعية/g,
      'في عموم موريتانيا انطلاقاً من مقرها في مدينة لعيون'
    )
    .replace(
      /داخل مدينة لعيون وخارجها، مع وجود مستفيدين في نواكشوط بحسب المعلومات المتاحة/g,
      'في عموم الجمهورية الإسلامية الموريتانية، انطلاقاً من مكتبها الرئيسي في مدينة لعيون وممتدةً إلى نواكشوط ومختلف ولايات الوطن'
    )
    .replace(
      /داخل مدينة لعيون وخارجها بما في ذلك نواكشوط/g,
      'في عموم موريتانيا انطلاقاً من مقرها الرئيسي في مدينة لعيون'
    );
}

