import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  DEFAULT_ABOUT_INFO,
  DEFAULT_ACTIVITIES,
  DEFAULT_CONTACT_INFO,
  DEFAULT_GALLERY,
  DEFAULT_NEWS,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaults';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import { checkAdminAccess, fetchPublicSiteData } from '../lib/firestoreService';
import type {
  AboutInfo,
  Activity,
  ContactInfo,
  GalleryPhoto,
  Locale,
  NewsArticle,
  Project,
  SiteSettings,
} from '../types/association';

interface SiteContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  loading: boolean;
  settings: SiteSettings;
  about: AboutInfo;
  contact: ContactInfo;
  projects: Project[];
  activities: Activity[];
  news: NewsArticle[];
  gallery: GalleryPhoto[];
  hasRemoteProjects: boolean;
  refreshData: () => Promise<void>;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('ar');
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [about, setAbout] = useState<AboutInfo>(DEFAULT_ABOUT_INFO);
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT_INFO);
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [activities, setActivities] = useState<Activity[]>(DEFAULT_ACTIVITIES);
  const [news, setNews] = useState<NewsArticle[]>(DEFAULT_NEWS);
  const [gallery, setGallery] = useState<GalleryPhoto[]>(DEFAULT_GALLERY);
  const [hasRemoteProjects, setHasRemoteProjects] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      const bundle = await fetchPublicSiteData();
      setSettings(bundle.settings);
      setAbout(bundle.about);
      setContact(bundle.contact);
      setProjects(bundle.projects);
      setActivities(bundle.activities);
      setNews(bundle.news);
      setGallery(bundle.gallery);
      setHasRemoteProjects(bundle.hasRemoteProjects);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        const access = await checkAdminAccess(currentUser.uid, currentUser.email);
        setIsAdmin(access.isAdmin);
        setIsSuperAdmin(access.isSuperAdmin);
      } else {
        setIsAdmin(false);
        setIsSuperAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) {
      throw new Error('خدمة تسجيل الدخول غير مهيأة في هذه الاستضافة بعد.');
    }
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  return (
    <SiteContext.Provider
      value={{
        locale,
        setLocale,
        loading,
        settings,
        about,
        contact,
        projects,
        activities,
        news,
        gallery,
        hasRemoteProjects,
        refreshData,
        authReady,
        user,
        isAdmin,
        isSuperAdmin,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
