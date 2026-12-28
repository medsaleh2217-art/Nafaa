import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDocId,
  filterGalleryPhotos,
  filterProjectsByCategory,
  formatWhatsAppLink,
  getFriendlyErrorMessage,
  groupActivitiesByYear,
  ID_PATTERN,
  isSafeHttpOrLocalUrl,
  isSafeMapEmbedUrl,
  normalizeAdminEmail,
  normalizeAssociationCopy,
  sanitizeOptionalUrl,
  sanitizeSlug,
  splitLinesToList,
  validateAdminEmailInput,
  validateContactForm,
  validateImageUploadMeta,
} from './association';
import type { Activity, GalleryPhoto, Project } from '../types/association';

test('sanitizeSlug produces valid Firestore slug IDs', () => {
  assert.equal(sanitizeSlug('Orphan Sponsorship!'), 'orphan-sponsorship');
  assert.equal(sanitizeSlug('  school---bags  '), 'school-bags');
  const fallback = sanitizeSlug('مشروع');
  assert.match(fallback, ID_PATTERN);
});

test('isSafeHttpOrLocalUrl rejects unsafe protocols', () => {
  assert.equal(isSafeHttpOrLocalUrl('/uploads/photo.jpg'), true);
  assert.equal(isSafeHttpOrLocalUrl('https://example.org/image.png'), true);
  assert.equal(isSafeHttpOrLocalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpOrLocalUrl('//evil.example/x.png'), false);
  assert.equal(sanitizeOptionalUrl('javascript:alert(1)'), '');
});

test('validateContactForm enforces field lengths and trims values', () => {
  const invalid = validateContactForm({
    senderName: 'أ',
    senderContact: '12',
    subject: '',
    message: 'قصير',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.senderName);
  assert.ok(invalid.errors.senderContact);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    senderName: '  محمد الأمين  ',
    senderContact: '  example@mail.com  ',
    subject: '  استفسار عن خدمات الأيتام  ',
    message: '  أرغب في معرفة أوقات العمل في مقر الجمعية بلعيون.  ',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.senderName, 'محمد الأمين');
});

test('filterProjectsByCategory sorts by order and filters properly', () => {
  const sample: Project[] = [
    { id: '2', slug: 'b', title: 'B', category: 'التعليم', summary: 'sssss', description: 'ddddd', order: 2 },
    { id: '1', slug: 'a', title: 'A', category: 'رعاية الأيتام', summary: 'sssss', description: 'ddddd', order: 1 },
  ];
  assert.deepEqual(
    filterProjectsByCategory(sample, 'الكل').map((p) => p.id),
    ['1', '2']
  );
  assert.deepEqual(
    filterProjectsByCategory(sample, 'التعليم').map((p) => p.id),
    ['2']
  );
});

test('groupActivitiesByYear groups descending by year and filters by category', () => {
  const activities: Activity[] = [
    { id: 'a1', title: 'One', summary: 'summary', year: 2024, date: '2024-03-01', category: 'التعليم' },
    { id: 'a2', title: 'Two', summary: 'summary', year: 2025, date: '2025-05-01', category: 'التعليم' },
    { id: 'a3', title: 'Three', summary: 'summary', year: 2025, date: '2025-01-10', category: 'رعاية الأيتام' },
  ];
  const all = groupActivitiesByYear(activities, 'الكل');
  assert.deepEqual(
    all.map((g) => g.year),
    [2025, 2024]
  );
  assert.equal(all[0].items.length, 2);
  assert.equal(all[0].items[0].id, 'a2');

  const edu = groupActivitiesByYear(activities, 'التعليم');
  assert.equal(edu[0].items.length, 1);
  assert.equal(edu[0].items[0].id, 'a2');
});

test('filterGalleryPhotos matches year and category filters', () => {
  const photos: GalleryPhoto[] = [
    { id: 'p1', title: '1', imageUrl: '/a.jpg', year: 2025, category: 'التعليم' },
    { id: 'p2', title: '2', imageUrl: '/b.jpg', year: 2024, category: 'رعاية الأيتام' },
  ];
  assert.equal(filterGalleryPhotos(photos, 2025, 'الكل').length, 1);
  assert.equal(filterGalleryPhotos(photos, 'all', 'رعاية الأيتام')[0].id, 'p2');
});

test('splitLinesToList and formatting helpers work safely', () => {
  assert.deepEqual(splitLinesToList('  الأول \n\n الثاني  ', 5, 20), ['الأول', 'الثاني']);
  assert.equal(formatWhatsAppLink('+222 12 34 56 78'), 'https://wa.me/22212345678');
  assert.equal(formatWhatsAppLink('https://wa.me/22212345678'), 'https://wa.me/22212345678');
  assert.equal(formatWhatsAppLink(''), '');
  assert.equal(validateImageUploadMeta('image/jpeg', 1024).ok, true);
  assert.equal(validateImageUploadMeta('image/svg+xml', 1024).ok, false);
  assert.equal(validateImageUploadMeta('image/png', 10 * 1024 * 1024).ok, false);
  assert.match(buildDocId('news'), ID_PATTERN);
});

test('normalizeAdminEmail and validateAdminEmailInput enforce lowercase valid emails', () => {
  assert.equal(normalizeAdminEmail('  User.Name+Tag@Gmail.COM  '), 'user.name+tag@gmail.com');

  const ok = validateAdminEmailInput('  Member@Gmail.com ', '  الأمين العام  ', 'owner@gmail.com');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedEmail, 'member@gmail.com');
  assert.equal(ok.sanitizedDisplayName, 'الأمين العام');

  assert.equal(validateAdminEmailInput('not-an-email').valid, false);
  assert.equal(validateAdminEmailInput('a@b').valid, false);
  assert.equal(validateAdminEmailInput('').valid, false);
  assert.equal(
    validateAdminEmailInput('OWNER@GMAIL.COM', '', 'owner@gmail.com').valid,
    false
  );
  assert.equal(
    validateAdminEmailInput(`${'a'.repeat(145)}@example.com`).valid,
    false
  );
});

test('getFriendlyErrorMessage converts raw JSON/Firestore errors to clear Arabic', () => {
  const perm = getFriendlyErrorMessage(
    new Error(JSON.stringify({ error: 'Missing or insufficient permissions.', path: 'news/1' }))
  );
  assert.ok(perm.includes('صلاحية'));
  assert.ok(!perm.includes('{'));

  const offline = getFriendlyErrorMessage(new Error('Failed to fetch'));
  assert.ok(offline.includes('الإنترنت'));

  const customAr = getFriendlyErrorMessage(new Error('هذا البريد الإلكتروني مضاف بالفعل.'));
  assert.equal(customAr, 'هذا البريد الإلكتروني مضاف بالفعل.');

  const unknown = getFriendlyErrorMessage(new Error('TypeError: undefined is not a function'), 'خطأ مخصص');
  assert.equal(unknown, 'خطأ مخصص');
});

test('isSafeMapEmbedUrl allows only HTTPS Google Maps or OpenStreetMap hosts', () => {
  assert.equal(isSafeMapEmbedUrl('https://www.google.com/maps/embed?pb=123'), true);
  assert.equal(isSafeMapEmbedUrl('https://www.openstreetmap.org/export/embed.html'), true);
  assert.equal(isSafeMapEmbedUrl('http://www.google.com/maps/embed?pb=123'), false);
  assert.equal(isSafeMapEmbedUrl('https://evil.example/embed'), false);
  assert.equal(isSafeMapEmbedUrl('javascript:alert(1)'), false);
});

test('normalizeAssociationCopy replaces legacy family/disability phrasing and restricted region wording', () => {
  assert.equal(
    normalizeAssociationCopy('مساعدة الأسر الفقيرة والمتعففة ومحدودة الدخل'),
    'مساعدة الأسر المتعففة ومحدودة الدخل'
  );
  assert.equal(
    normalizeAssociationCopy('تشمل: الأسر الفقيرة، والأسر المتعففة، والأسر محدودة الدخل'),
    'تشمل: الأسر المتعففة، والأسر محدودة الدخل'
  );
  assert.equal(
    normalizeAssociationCopy('دعم الأسر المحتاجة والأسر المتعففة والمحتاجة ومساعدة الأسر المحتاجة'),
    'دعم الأسر المتعففة والأسر المتعففة ومساعدة الأسر المتعففة'
  );
  assert.equal(
    normalizeAssociationCopy('رعاية ذوي الاحتياجات الخاصة ودعم ذوو الاحتياجات الخاصة والمعاقون والمعاقين'),
    'رعاية أصحاب الهمم ودعم أصحاب الهمم وأصحاب الهمم وأصحاب الهمم'
  );
  assert.equal(
    normalizeAssociationCopy('رعاية الأيتام في مدينة لعيون والحوضين ولعصابة ونواكشوط'),
    'رعاية الأيتام في عموم الجمهورية الإسلامية الموريتانية انطلاقاً من مقرها في مدينة لعيون'
  );
  assert.equal(
    normalizeAssociationCopy('مواصلة الدعم الاجتماعي في لعيون والحوضين ولعصابة ونواكشوط.'),
    'مواصلة الدعم الاجتماعي في عموم موريتانيا انطلاقاً من المقر الرئيسي في مدينة لعيون.'
  );
  const alreadyClean = 'دعم الأسر المتعففة ورعاية أصحاب الهمم في عموم موريتانيا';
  assert.equal(normalizeAssociationCopy(alreadyClean), alreadyClean);
});

