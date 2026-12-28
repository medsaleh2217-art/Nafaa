import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function getDbOrThrow() {
  if (!db) {
    throw new Error('خدمة قاعدة البيانات غير مهيأة في هذه الاستضافة بعد.');
  }
  return db;
}

function getAuthOrThrow() {
  if (!auth) {
    throw new Error('خدمة تسجيل الدخول غير مهيأة في هذه الاستضافة بعد.');
  }
  return auth;
}
import {
  BOOTSTRAP_ADMIN_EMAIL,
  DEFAULT_ABOUT_INFO,
  DEFAULT_ACTIVITIES,
  DEFAULT_CONTACT_INFO,
  DEFAULT_GALLERY,
  DEFAULT_NEWS,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaults';
import type {
  AboutInfo,
  Activity,
  AdminEmailEntry,
  AdminUser,
  ContactInfo,
  ContactMessage,
  GalleryPhoto,
  NewsArticle,
  Project,
  SiteSettings,
} from '../types/association';
import {
  buildDocId,
  MAX_ADMIN_DISPLAY_NAME_LEN,
  normalizeAdminEmail,
  normalizeAssociationCopy,
  sanitizeOptionalUrl,
  sanitizeSlug,
  validateAdminEmailInput,
} from '../utils/association';

export interface PublicSiteBundle {
  settings: SiteSettings;
  about: AboutInfo;
  contact: ContactInfo;
  projects: Project[];
  activities: Activity[];
  news: NewsArticle[];
  gallery: GalleryPhoto[];
  hasRemoteProjects: boolean;
}

export async function fetchPublicSiteData(): Promise<PublicSiteBundle> {
  if (!db) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      about: DEFAULT_ABOUT_INFO,
      contact: DEFAULT_CONTACT_INFO,
      projects: DEFAULT_PROJECTS,
      activities: DEFAULT_ACTIVITIES,
      news: DEFAULT_NEWS,
      gallery: DEFAULT_GALLERY,
      hasRemoteProjects: false,
    };
  }
  const firestore = db;
  const [settingsSnap, aboutSnap, contactSnap, projectsSnap, activitiesSnap, newsSnap, gallerySnap] =
    await Promise.all([
      getDoc(doc(firestore, 'site_settings', 'main')).catch(() => null),
      getDoc(doc(firestore, 'about_info', 'main')).catch(() => null),
      getDoc(doc(firestore, 'contact_info', 'main')).catch(() => null),
      getDocs(collection(firestore, 'projects')).catch(() => null),
      getDocs(collection(firestore, 'activities')).catch(() => null),
      getDocs(collection(firestore, 'news')).catch(() => null),
      getDocs(collection(firestore, 'gallery_photos')).catch(() => null),
    ]);

  const rawSettings: SiteSettings = settingsSnap?.exists()
    ? { ...DEFAULT_SITE_SETTINGS, ...(settingsSnap.data() as Partial<SiteSettings>) }
    : DEFAULT_SITE_SETTINGS;
  const settings: SiteSettings = {
    ...rawSettings,
    heroTitle: normalizeAssociationCopy(rawSettings.heroTitle),
    heroSubtitle: normalizeAssociationCopy(rawSettings.heroSubtitle),
    aboutSummary: rawSettings.aboutSummary ? normalizeAssociationCopy(rawSettings.aboutSummary) : rawSettings.aboutSummary,
    missionHighlight: rawSettings.missionHighlight ? normalizeAssociationCopy(rawSettings.missionHighlight) : rawSettings.missionHighlight,
    ctaTitle: rawSettings.ctaTitle ? normalizeAssociationCopy(rawSettings.ctaTitle) : rawSettings.ctaTitle,
  };

  const remoteAbout = aboutSnap?.exists() ? (aboutSnap.data() as Partial<AboutInfo>) : undefined;
  const pickText = (remote: string | undefined, fallback: string | undefined) =>
    normalizeAssociationCopy(remote && remote.trim().length > 0 ? remote : fallback ?? '');
  const pickList = (remote: string[] | undefined, fallback: string[] | undefined) =>
    (remote && remote.length > 0 ? remote : fallback ?? []).map((item) => normalizeAssociationCopy(item));

  const about: AboutInfo = remoteAbout
    ? {
        ...DEFAULT_ABOUT_INFO,
        ...remoteAbout,
        definition: pickText(remoteAbout.definition, DEFAULT_ABOUT_INFO.definition),
        originAndJourney: pickText(remoteAbout.originAndJourney, DEFAULT_ABOUT_INFO.originAndJourney),
        foundingStory: pickText(remoteAbout.foundingStory, DEFAULT_ABOUT_INFO.foundingStory),
        founder: pickText(remoteAbout.founder, DEFAULT_ABOUT_INFO.founder),
        currentManagement: pickText(remoteAbout.currentManagement, DEFAULT_ABOUT_INFO.currentManagement),
        vision: pickText(remoteAbout.vision, DEFAULT_ABOUT_INFO.vision),
        mission: pickText(remoteAbout.mission, DEFAULT_ABOUT_INFO.mission),
        goals: pickList(remoteAbout.goals, DEFAULT_ABOUT_INFO.goals),
        values: pickList(remoteAbout.values, DEFAULT_ABOUT_INFO.values),
      }
    : DEFAULT_ABOUT_INFO;

  const remoteContact = contactSnap?.exists()
    ? (contactSnap.data() as Partial<ContactInfo>)
    : undefined;
  const contact: ContactInfo = remoteContact
    ? {
        ...DEFAULT_CONTACT_INFO,
        ...remoteContact,
        phones: pickList(remoteContact.phones, DEFAULT_CONTACT_INFO.phones),
        locationText: pickText(remoteContact.locationText, DEFAULT_CONTACT_INFO.locationText),
        facebookUrl: pickText(remoteContact.facebookUrl, DEFAULT_CONTACT_INFO.facebookUrl),
      }
    : DEFAULT_CONTACT_INFO;

  const remoteProjects: Project[] = projectsSnap
    ? projectsSnap.docs.map((d) => ({ ...(d.data() as Omit<Project, 'id'>), id: d.id }))
    : [];
  const defaultProjectMap = new Map(DEFAULT_PROJECTS.map((p) => [p.id, p]));
  const projects =
    remoteProjects.length > 0
      ? [...remoteProjects]
          .map((proj) => {
            const fallback = defaultProjectMap.get(proj.id) ?? defaultProjectMap.get(proj.slug);
            return {
              ...proj,
              title: normalizeAssociationCopy(proj.title),
              summary: normalizeAssociationCopy(proj.summary),
              description: normalizeAssociationCopy(proj.description),
              goals: (proj.goals ?? []).map((g) => normalizeAssociationCopy(g)),
              mainImageUrl: proj.mainImageUrl?.trim()
                ? proj.mainImageUrl
                : fallback?.mainImageUrl,
              galleryUrls:
                proj.galleryUrls && proj.galleryUrls.length > 0
                  ? proj.galleryUrls
                  : fallback?.galleryUrls,
            };
          })
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
      : DEFAULT_PROJECTS;

  const remoteActivities: Activity[] = activitiesSnap
    ? activitiesSnap.docs
        .map((d) => {
          const data = d.data() as Omit<Activity, 'id'>;
          return {
            ...data,
            id: d.id,
            title: normalizeAssociationCopy(data.title),
            summary: normalizeAssociationCopy(data.summary),
            details: data.details ? normalizeAssociationCopy(data.details) : data.details,
            projectTitle: data.projectTitle ? normalizeAssociationCopy(data.projectTitle) : data.projectTitle,
          };
        })
        .sort((a, b) => b.year - a.year || b.date.localeCompare(a.date))
    : [];
  const activities = remoteActivities.length > 0 ? remoteActivities : DEFAULT_ACTIVITIES;

  const remoteNews: NewsArticle[] = newsSnap
    ? newsSnap.docs
        .map((d) => {
          const data = d.data() as Omit<NewsArticle, 'id'>;
          return {
            ...data,
            id: d.id,
            title: normalizeAssociationCopy(data.title),
            summary: normalizeAssociationCopy(data.summary),
            content: normalizeAssociationCopy(data.content),
          };
        })
        .sort((a, b) => b.publishDate.localeCompare(a.publishDate))
    : [];
  const news = remoteNews.length > 0 ? remoteNews : DEFAULT_NEWS;

  const remoteGallery: GalleryPhoto[] = gallerySnap
    ? gallerySnap.docs
        .map((d) => {
          const data = d.data() as Omit<GalleryPhoto, 'id'>;
          return {
            ...data,
            id: d.id,
            title: normalizeAssociationCopy(data.title),
            activityTitle: data.activityTitle ? normalizeAssociationCopy(data.activityTitle) : data.activityTitle,
            caption: data.caption ? normalizeAssociationCopy(data.caption) : data.caption,
          };
        })
        .sort((a, b) => b.year - a.year)
    : [];
  const gallery = remoteGallery.length > 0 ? remoteGallery : DEFAULT_GALLERY;

  return {
    settings,
    about,
    contact,
    projects,
    activities,
    news,
    gallery,
    hasRemoteProjects: remoteProjects.length > 0,
  };
}

export async function checkIsAdminDocument(uid: string): Promise<boolean> {
  if (!db) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function checkAdminAccess(
  uid: string,
  email: string | null | undefined
): Promise<{ isAdmin: boolean; isSuperAdmin: boolean }> {
  if (!db) {
    return { isAdmin: false, isSuperAdmin: false };
  }
  const firestore = db;
  const normalized = email ? normalizeAdminEmail(email) : '';
  if (normalized && normalized === normalizeAdminEmail(BOOTSTRAP_ADMIN_EMAIL)) {
    return { isAdmin: true, isSuperAdmin: true };
  }

  let isAdmin = false;
  let isSuperAdmin = false;

  try {
    const uidSnap = await getDoc(doc(firestore, 'admins', uid));
    if (uidSnap.exists()) {
      isAdmin = true;
      if ((uidSnap.data() as { role?: string }).role === 'super_admin') {
        isSuperAdmin = true;
      }
    }
  } catch {
    // Ignore permission errors when user is not in /admins
  }

  if (normalized && (!isAdmin || !isSuperAdmin)) {
    try {
      const emailSnap = await getDoc(doc(firestore, 'admin_emails', normalized));
      if (emailSnap.exists()) {
        isAdmin = true;
        if ((emailSnap.data() as { role?: string }).role === 'super_admin') {
          isSuperAdmin = true;
        }
      }
    } catch {
      // Ignore permission errors when user is not in /admin_emails
    }
  }

  return { isAdmin, isSuperAdmin };
}

export async function submitContactMessage(payload: {
  senderName: string;
  senderContact: string;
  subject: string;
  message: string;
  website?: string;
}): Promise<void> {
  if (payload.website && payload.website.trim().length > 0) {
    throw new Error('تم رفض الإرسال.');
  }

  // Server-side anti-spam & rate limit check when Node backend is running
  const guardRes = await fetch('/api/contact-guard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ website: payload.website ?? '' }),
  }).catch(() => null);

  if (guardRes && !guardRes.ok && guardRes.status !== 404 && guardRes.status !== 405) {
    const data = (await guardRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'تعذر التحقق من الإرسال. يرجى المحاولة لاحقاً.');
  }

  const firestore = getDbOrThrow();
  const messageId = buildDocId('msg');
  const path = `contact_messages/${messageId}`;
  try {
    await setDoc(doc(firestore, 'contact_messages', messageId), {
      senderName: payload.senderName.slice(0, 120),
      senderContact: payload.senderContact.slice(0, 150),
      subject: payload.subject.slice(0, 160),
      message: payload.message.slice(0, 3000),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveSiteSettings(settings: Omit<SiteSettings, 'updatedAt'>): Promise<void> {
  const firestore = getDbOrThrow();
  const path = 'site_settings/main';
  try {
    await setDoc(doc(firestore, 'site_settings', 'main'), {
      logoUrl: sanitizeOptionalUrl(settings.logoUrl) || DEFAULT_SITE_SETTINGS.logoUrl,
      heroImageUrl: sanitizeOptionalUrl(settings.heroImageUrl),
      heroTitle: settings.heroTitle.trim().slice(0, 160),
      heroSubtitle: settings.heroSubtitle.trim().slice(0, 500),
      aboutSummary: (settings.aboutSummary ?? '').trim().slice(0, 1200),
      missionHighlight: (settings.missionHighlight ?? '').trim().slice(0, 1200),
      ctaTitle: (settings.ctaTitle ?? '').trim().slice(0, 220),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAboutInfo(about: Omit<AboutInfo, 'updatedAt'>): Promise<void> {
  const firestore = getDbOrThrow();
  const path = 'about_info/main';
  try {
    await setDoc(doc(firestore, 'about_info', 'main'), {
      definition: about.definition.trim().slice(0, 3000),
      originAndJourney: (about.originAndJourney ?? '').trim().slice(0, 3000),
      foundingStory: (about.foundingStory ?? '').trim().slice(0, 3000),
      founder: (about.founder ?? '').trim().slice(0, 500),
      currentManagement: (about.currentManagement ?? '').trim().slice(0, 2000),
      vision: about.vision.trim().slice(0, 1500),
      mission: about.mission.trim().slice(0, 1500),
      goals: (about.goals ?? []).slice(0, 15).map((g) => g.trim().slice(0, 300)).filter(Boolean),
      values: (about.values ?? []).slice(0, 15).map((v) => v.trim().slice(0, 300)).filter(Boolean),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveContactInfo(contact: Omit<ContactInfo, 'updatedAt'>): Promise<void> {
  const firestore = getDbOrThrow();
  const path = 'contact_info/main';
  try {
    await setDoc(doc(firestore, 'contact_info', 'main'), {
      phones: (contact.phones ?? []).slice(0, 5).map((p) => p.trim().slice(0, 40)).filter(Boolean),
      whatsapp: (contact.whatsapp ?? '').trim().slice(0, 100),
      email: (contact.email ?? '').trim().slice(0, 150),
      locationText: contact.locationText.trim().slice(0, 300),
      mapEmbedUrl: sanitizeOptionalUrl(contact.mapEmbedUrl),
      facebookUrl: sanitizeOptionalUrl(contact.facebookUrl, 300),
      workingHours: (contact.workingHours ?? '').trim().slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function seedDefaultsIfEmpty(
  collectionName: 'projects' | 'activities' | 'news' | 'gallery_photos',
  excludeId?: string
): Promise<boolean> {
  const firestore = getDbOrThrow();
  const existingSnap = await getDocs(query(collection(firestore, collectionName), limit(1)));
  if (!existingSnap.empty) {
    return false;
  }

  const batch = writeBatch(firestore);
  const nowTs = serverTimestamp();

  if (collectionName === 'projects') {
    for (const proj of DEFAULT_PROJECTS) {
      if (proj.id === excludeId) continue;
      batch.set(doc(firestore, 'projects', proj.id), {
        title: proj.title.trim().slice(0, 160),
        slug: sanitizeSlug(proj.slug || proj.id),
        category: proj.category.trim().slice(0, 80),
        summary: proj.summary.trim().slice(0, 450),
        description: proj.description.trim().slice(0, 6000),
        goals: (proj.goals ?? []).slice(0, 15).map((g) => g.trim().slice(0, 300)).filter(Boolean),
        mainImageUrl: sanitizeOptionalUrl(proj.mainImageUrl),
        galleryUrls: (proj.galleryUrls ?? []).slice(0, 15).map((u) => sanitizeOptionalUrl(u)).filter(Boolean),
        executionDate: (proj.executionDate ?? '').trim().slice(0, 60),
        order: Number.isFinite(proj.order) ? Math.max(0, Math.min(1000, proj.order)) : 1,
        createdAt: nowTs,
        updatedAt: nowTs,
      });
    }
  } else if (collectionName === 'activities') {
    for (const act of DEFAULT_ACTIVITIES) {
      if (act.id === excludeId) continue;
      batch.set(doc(firestore, 'activities', act.id), {
        title: act.title.trim().slice(0, 200),
        summary: act.summary.trim().slice(0, 500),
        details: (act.details ?? '').trim().slice(0, 6000),
        year: Math.max(1990, Math.min(2100, Math.trunc(act.year))),
        date: act.date.trim().slice(0, 40),
        category: act.category.trim().slice(0, 80),
        projectId: (act.projectId ?? '').trim().slice(0, 128),
        projectTitle: (act.projectTitle ?? '').trim().slice(0, 160),
        imageUrls: (act.imageUrls ?? []).slice(0, 15).map((u) => sanitizeOptionalUrl(u)).filter(Boolean),
        createdAt: nowTs,
        updatedAt: nowTs,
      });
    }
  } else if (collectionName === 'news') {
    for (const art of DEFAULT_NEWS) {
      if (art.id === excludeId) continue;
      batch.set(doc(firestore, 'news', art.id), {
        title: art.title.trim().slice(0, 220),
        summary: art.summary.trim().slice(0, 500),
        content: art.content.trim().slice(0, 10000),
        imageUrl: sanitizeOptionalUrl(art.imageUrl),
        publishDate: art.publishDate.trim().slice(0, 40),
        category: (art.category ?? '').trim().slice(0, 80),
        createdAt: nowTs,
        updatedAt: nowTs,
      });
    }
  } else if (collectionName === 'gallery_photos') {
    for (const photo of DEFAULT_GALLERY) {
      if (photo.id === excludeId) continue;
      batch.set(doc(firestore, 'gallery_photos', photo.id), {
        title: photo.title.trim().slice(0, 200),
        imageUrl: sanitizeOptionalUrl(photo.imageUrl),
        year: Math.max(1990, Math.min(2100, Math.trunc(photo.year))),
        category: photo.category.trim().slice(0, 80),
        activityTitle: (photo.activityTitle ?? '').trim().slice(0, 200),
        caption: (photo.caption ?? '').trim().slice(0, 400),
        createdAt: nowTs,
      });
    }
  }

  await batch.commit();
  return true;
}

export async function saveProject(
  project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const firestore = getDbOrThrow();
  const id = existingId && /^[a-zA-Z0-9_-]+$/.test(existingId) ? existingId : buildDocId('proj');
  const path = `projects/${id}`;
  const cleanPayload = {
    title: project.title.trim().slice(0, 160),
    slug: sanitizeSlug(project.slug || id),
    category: project.category.trim().slice(0, 80),
    summary: project.summary.trim().slice(0, 450),
    description: project.description.trim().slice(0, 6000),
    goals: (project.goals ?? []).slice(0, 15).map((g) => g.trim().slice(0, 300)).filter(Boolean),
    mainImageUrl: sanitizeOptionalUrl(project.mainImageUrl),
    galleryUrls: (project.galleryUrls ?? []).slice(0, 15).map((u) => sanitizeOptionalUrl(u)).filter(Boolean),
    executionDate: (project.executionDate ?? '').trim().slice(0, 60),
    order: Number.isFinite(project.order) ? Math.max(0, Math.min(1000, project.order)) : 1,
    updatedAt: serverTimestamp(),
  };

  try {
    await seedDefaultsIfEmpty('projects', id);
    const snap = await getDoc(doc(firestore, 'projects', id));
    if (snap.exists()) {
      await updateDoc(doc(firestore, 'projects', id), cleanPayload);
    } else {
      await setDoc(doc(firestore, 'projects', id), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedDefaultProjectsToFirestore(): Promise<void> {
  for (const proj of DEFAULT_PROJECTS) {
    await saveProject(
      {
        title: proj.title,
        slug: proj.slug,
        category: proj.category,
        summary: proj.summary,
        description: proj.description,
        goals: proj.goals ?? [],
        mainImageUrl: proj.mainImageUrl ?? '',
        galleryUrls: proj.galleryUrls ?? [],
        executionDate: proj.executionDate ?? '',
        order: proj.order,
      },
      proj.id
    );
  }
}

export async function removeProject(id: string): Promise<void> {
  const firestore = getDbOrThrow();
  const path = `projects/${id}`;
  try {
    const seededOthers = await seedDefaultsIfEmpty('projects', id);
    if (!seededOthers) {
      await deleteDoc(doc(firestore, 'projects', id));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveActivity(
  activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const firestore = getDbOrThrow();
  const id = existingId && /^[a-zA-Z0-9_-]+$/.test(existingId) ? existingId : buildDocId('act');
  const path = `activities/${id}`;
  const safeYear = Number.isFinite(activity.year)
    ? Math.max(1990, Math.min(2100, Math.trunc(activity.year)))
    : new Date().getFullYear();

  const cleanPayload = {
    title: activity.title.trim().slice(0, 200),
    summary: activity.summary.trim().slice(0, 500),
    details: (activity.details ?? '').trim().slice(0, 6000),
    year: safeYear,
    date: activity.date.trim().slice(0, 40),
    category: activity.category.trim().slice(0, 80),
    projectId: (activity.projectId ?? '').trim().slice(0, 128),
    projectTitle: (activity.projectTitle ?? '').trim().slice(0, 160),
    imageUrls: (activity.imageUrls ?? []).slice(0, 15).map((u) => sanitizeOptionalUrl(u)).filter(Boolean),
    updatedAt: serverTimestamp(),
  };

  try {
    await seedDefaultsIfEmpty('activities', id);
    const snap = await getDoc(doc(firestore, 'activities', id));
    if (snap.exists()) {
      await updateDoc(doc(firestore, 'activities', id), cleanPayload);
    } else {
      await setDoc(doc(firestore, 'activities', id), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeActivity(id: string): Promise<void> {
  const firestore = getDbOrThrow();
  const path = `activities/${id}`;
  try {
    const seededOthers = await seedDefaultsIfEmpty('activities', id);
    if (!seededOthers) {
      await deleteDoc(doc(firestore, 'activities', id));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveNewsArticle(
  article: Omit<NewsArticle, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const firestore = getDbOrThrow();
  const id = existingId && /^[a-zA-Z0-9_-]+$/.test(existingId) ? existingId : buildDocId('news');
  const path = `news/${id}`;
  const cleanPayload = {
    title: article.title.trim().slice(0, 220),
    summary: article.summary.trim().slice(0, 500),
    content: article.content.trim().slice(0, 10000),
    imageUrl: sanitizeOptionalUrl(article.imageUrl),
    publishDate: article.publishDate.trim().slice(0, 40),
    category: (article.category ?? '').trim().slice(0, 80),
    updatedAt: serverTimestamp(),
  };

  try {
    await seedDefaultsIfEmpty('news', id);
    const snap = await getDoc(doc(firestore, 'news', id));
    if (snap.exists()) {
      await updateDoc(doc(firestore, 'news', id), cleanPayload);
    } else {
      await setDoc(doc(firestore, 'news', id), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeNewsArticle(id: string): Promise<void> {
  const firestore = getDbOrThrow();
  const path = `news/${id}`;
  try {
    const seededOthers = await seedDefaultsIfEmpty('news', id);
    if (!seededOthers) {
      await deleteDoc(doc(firestore, 'news', id));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryPhoto(
  photo: Omit<GalleryPhoto, 'id' | 'createdAt'>
): Promise<string> {
  const firestore = getDbOrThrow();
  const id = buildDocId('photo');
  const path = `gallery_photos/${id}`;
  const safeYear = Number.isFinite(photo.year)
    ? Math.max(1990, Math.min(2100, Math.trunc(photo.year)))
    : new Date().getFullYear();

  try {
    await seedDefaultsIfEmpty('gallery_photos', id);
    await setDoc(doc(firestore, 'gallery_photos', id), {
      title: photo.title.trim().slice(0, 200),
      imageUrl: sanitizeOptionalUrl(photo.imageUrl),
      year: safeYear,
      category: photo.category.trim().slice(0, 80),
      activityTitle: (photo.activityTitle ?? '').trim().slice(0, 200),
      caption: (photo.caption ?? '').trim().slice(0, 400),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeGalleryPhoto(id: string): Promise<void> {
  const firestore = getDbOrThrow();
  const path = `gallery_photos/${id}`;
  try {
    const seededOthers = await seedDefaultsIfEmpty('gallery_photos', id);
    if (!seededOthers) {
      await deleteDoc(doc(firestore, 'gallery_photos', id));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const firestore = getDbOrThrow();
  const path = 'contact_messages';
  try {
    const snap = await getDocs(collection(firestore, 'contact_messages'));
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<ContactMessage, 'id'>), id: d.id }))
      .sort((a, b) => {
        const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return tB - tA;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markMessageStatus(id: string, status: 'read' | 'unread'): Promise<void> {
  const firestore = getDbOrThrow();
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(firestore, 'contact_messages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeContactMessage(id: string): Promise<void> {
  const firestore = getDbOrThrow();
  const path = `contact_messages/${id}`;
  try {
    await deleteDoc(doc(firestore, 'contact_messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAdmins(): Promise<AdminUser[]> {
  const firestore = getDbOrThrow();
  const path = 'admins';
  try {
    const snap = await getDocs(collection(firestore, 'admins'));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<AdminUser, 'uid'>), uid: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminEmails(): Promise<AdminEmailEntry[]> {
  const firestore = getDbOrThrow();
  const path = 'admin_emails';
  try {
    const snap = await getDocs(collection(firestore, 'admin_emails'));
    return snap.docs
      .map((d) => {
        const data = d.data() as Omit<AdminEmailEntry, 'email'> & { email?: string };
        return {
          ...data,
          email: data.email || d.id,
        };
      })
      .sort((a, b) => a.email.localeCompare(b.email));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminEmail(input: {
  email: string;
  displayName?: string;
  role: 'admin' | 'super_admin';
}): Promise<string> {
  const firestore = getDbOrThrow();
  const firebaseAuth = getAuthOrThrow();
  const currentUser = firebaseAuth.currentUser;
  if (!currentUser || !currentUser.email || !currentUser.emailVerified) {
    throw new Error('يرجى تسجيل الدخول بحساب مشرف رئيسي موثق.');
  }

  const check = validateAdminEmailInput(
    input.email,
    input.displayName ?? '',
    BOOTSTRAP_ADMIN_EMAIL
  );
  if (!check.valid || !check.normalizedEmail) {
    throw new Error(check.error || 'بيانات البريد الإلكتروني غير صالحة.');
  }

  const emailKey = check.normalizedEmail;
  const path = `admin_emails/${emailKey}`;

  try {
    const existingSnap = await getDoc(doc(firestore, 'admin_emails', emailKey));
    if (existingSnap.exists()) {
      throw new Error('هذا البريد الإلكتروني مضاف بالفعل إلى قائمة المشرفين.');
    }

    const payload: Record<string, unknown> = {
      email: emailKey,
      role: input.role,
      addedBy: normalizeAdminEmail(currentUser.email),
      createdAt: serverTimestamp(),
    };
    if (check.sanitizedDisplayName) {
      payload.displayName = check.sanitizedDisplayName;
    }

    await setDoc(doc(firestore, 'admin_emails', emailKey), payload);
    return emailKey;
  } catch (error) {
    if (error instanceof Error && error.message.includes('مضاف بالفعل')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminEmail(
  email: string,
  updates: { displayName?: string; role: 'admin' | 'super_admin' }
): Promise<void> {
  const firestore = getDbOrThrow();
  const emailKey = normalizeAdminEmail(email);
  const path = `admin_emails/${emailKey}`;
  try {
    await updateDoc(doc(firestore, 'admin_emails', emailKey), {
      displayName: (updates.displayName ?? '').trim().slice(0, MAX_ADMIN_DISPLAY_NAME_LEN),
      role: updates.role,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeAdminEmail(email: string): Promise<void> {
  const firestore = getDbOrThrow();
  const emailKey = normalizeAdminEmail(email);
  if (emailKey === normalizeAdminEmail(BOOTSTRAP_ADMIN_EMAIL)) {
    throw new Error('لا يمكن حذف حساب المشرف الرئيسي.');
  }
  const path = `admin_emails/${emailKey}`;
  try {
    await deleteDoc(doc(firestore, 'admin_emails', emailKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function uploadAssociationImage(file: File): Promise<string> {
  const firebaseAuth = getAuthOrThrow();
  const user = firebaseAuth.currentUser;
  if (!user) {
    throw new Error('يرجى تسجيل الدخول بحساب الإدارة لرفع الصور.');
  }
  const idToken = await user.getIdToken();

  const dataBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      mimeType: file.type,
      dataBase64,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'فشل رفع الصورة.');
  }
  return data.url;
}

