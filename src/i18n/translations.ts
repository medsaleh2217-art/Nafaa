import type { Locale } from '../types/association';

export const TRANSLATIONS: Record<
  Locale,
  {
    brandName: string;
    cityLabel: string;
    nav: {
      home: string;
      about: string;
      projects: string;
      activities: string;
      orphansGuide: string;
      news: string;
      gallery: string;
      contact: string;
    };
    actions: {
      discoverWork: string;
      knowUs: string;
      learnMore: string;
      contactUs: string;
      inquireOrphans: string;
      skipIntro: string;
      muteSound: string;
      unmuteSound: string;
      adminPortal: string;
      backHome: string;
    };
  }
> = {
  ar: {
    brandName: 'جمعية نافع للأعمال الخيرية',
    cityLabel: 'لعيون - موريتانيا',
    nav: {
      home: 'الرئيسية',
      about: 'من نحن',
      projects: 'أعمالنا ومشاريعنا',
      activities: 'أنشطتنا وإنجازاتنا',
      orphansGuide: 'دليل الأيتام وأسرهم',
      news: 'الأخبار والمستجدات',
      gallery: 'معرض الصور',
      contact: 'تواصل معنا',
    },
    actions: {
      discoverWork: 'اكتشف أعمالنا',
      knowUs: 'تعرف علينا',
      learnMore: 'اكتشف المزيد',
      contactUs: 'تواصل معنا',
      inquireOrphans: 'الاستفسار عن خدمات الأيتام',
      skipIntro: 'تخطي المقدمة',
      muteSound: 'كتم الصوت',
      unmuteSound: 'تشغيل الصوت',
      adminPortal: 'لوحة الإدارة',
      backHome: 'العودة إلى الرئيسية',
    },
  },
  fr: {
    brandName: 'Association Nafe pour les Œuvres Caritatives',
    cityLabel: 'Aïoun - Mauritanie',
    nav: {
      home: 'Accueil',
      about: 'À propos',
      projects: 'Nos projets',
      activities: 'Activités',
      orphansGuide: 'Guide des orphelins',
      news: 'Actualités',
      gallery: 'Galerie',
      contact: 'Contact',
    },
    actions: {
      discoverWork: 'Découvrir nos actions',
      knowUs: 'Nous connaître',
      learnMore: 'En savoir plus',
      contactUs: 'Contactez-nous',
      inquireOrphans: 'Renseignements orphelins',
      skipIntro: 'Passer',
      muteSound: 'Couper le son',
      unmuteSound: 'Activer le son',
      adminPortal: 'Administration',
      backHome: 'Accueil',
    },
  },
  en: {
    brandName: 'Nafe Charitable Association',
    cityLabel: 'Aioun - Mauritania',
    nav: {
      home: 'Home',
      about: 'About Us',
      projects: 'Our Projects',
      activities: 'Activities',
      orphansGuide: 'Orphans Guide',
      news: 'News',
      gallery: 'Gallery',
      contact: 'Contact Us',
    },
    actions: {
      discoverWork: 'Discover Our Work',
      knowUs: 'About Us',
      learnMore: 'Learn More',
      contactUs: 'Contact Us',
      inquireOrphans: 'Inquire About Orphan Services',
      skipIntro: 'Skip Intro',
      muteSound: 'Mute',
      unmuteSound: 'Unmute',
      adminPortal: 'Admin Portal',
      backHome: 'Back to Home',
    },
  },
};

export function getTranslation(locale: Locale = 'ar') {
  return TRANSLATIONS[locale] ?? TRANSLATIONS.ar;
}
