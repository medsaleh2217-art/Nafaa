export type Locale = 'ar' | 'fr' | 'en';

export interface SiteSettings {
  logoUrl: string;
  heroImageUrl?: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutSummary?: string;
  missionHighlight?: string;
  ctaTitle?: string;
  updatedAt?: unknown;
}

export interface AboutInfo {
  definition: string;
  originAndJourney?: string;
  foundingStory?: string;
  founder?: string;
  currentManagement?: string;
  vision: string;
  mission: string;
  goals?: string[];
  values?: string[];
  updatedAt?: unknown;
}

export interface ContactInfo {
  phones?: string[];
  whatsapp?: string;
  email?: string;
  locationText: string;
  mapEmbedUrl?: string;
  facebookUrl?: string;
  workingHours?: string;
  updatedAt?: unknown;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  goals?: string[];
  mainImageUrl?: string;
  galleryUrls?: string[];
  executionDate?: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Activity {
  id: string;
  title: string;
  summary: string;
  details?: string;
  year: number;
  date: string;
  category: string;
  projectId?: string;
  projectTitle?: string;
  imageUrls?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  imageUrl?: string;
  publishDate: string;
  category?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  imageUrl: string;
  year: number;
  category: string;
  activityTitle?: string;
  caption?: string;
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  senderContact: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  createdAt?: unknown;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName?: string;
  role: 'admin' | 'super_admin';
  createdAt?: unknown;
}

export interface AdminEmailEntry {
  email: string;
  displayName?: string;
  role: 'admin' | 'super_admin';
  addedBy: string;
  createdAt?: unknown;
}

