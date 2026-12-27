import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  FolderKanban,
  Images,
  Info,
  LogOut,
  Mail,
  Newspaper,
  Phone,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';
import { isFirebaseConfigured } from '../lib/firebase';
import { getFriendlyErrorMessage } from '../utils/association';
import { SeoHead } from '../components/SeoHead';
import {
  AdminAboutTab,
  AdminContactTab,
  AdminSettingsTab,
} from './admin/AdminSettingsTabs';
import {
  AdminActivitiesTab,
  AdminGalleryTab,
  AdminMessagesTab,
  AdminNewsTab,
  AdminProjectsTab,
} from './admin/AdminContentTabs';
import { AdminAccessTab } from './admin/AdminAccessTab';

type TabKey =
  | 'settings'
  | 'about'
  | 'projects'
  | 'activities'
  | 'news'
  | 'gallery'
  | 'contact'
  | 'messages'
  | 'admins';

const TABS: { key: TabKey; label: string; icon: typeof Settings }[] = [
  { key: 'settings', label: 'الهوية والواجهة', icon: Settings },
  { key: 'about', label: 'من نحن', icon: Info },
  { key: 'projects', label: 'المشاريع', icon: FolderKanban },
  { key: 'activities', label: 'الأنشطة والأرشيف', icon: CalendarDays },
  { key: 'news', label: 'الأخبار والمستجدات', icon: Newspaper },
  { key: 'gallery', label: 'معرض الصور', icon: Images },
  { key: 'contact', label: 'بيانات التواصل', icon: Phone },
  { key: 'messages', label: 'رسائل الزوار', icon: Mail },
  { key: 'admins', label: 'إدارة المشرفين', icon: Users },
];

export function AdminPage() {
  const { authReady, user, isAdmin, loginWithGoogle, logout, settings } = useSite();
  const [activeTab, setActiveTab] = useState<TabKey>('settings');
  const [authError, setAuthError] = useState('');

  const handleLogin = async () => {
    setAuthError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(
        getFriendlyErrorMessage(err, 'تعذر إتمام تسجيل الدخول. يرجى المحاولة مرة أخرى.')
      );
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAFBF9] flex items-center justify-center p-6">
        <p className="text-sm text-[#475E50]">جاري التحقق من صلاحيات الدخول...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAFBF9] flex items-center justify-center p-6">
        <SeoHead title="لوحة تحكم الإدارة" noIndex />
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#DCE4DE] p-8 sm:p-10 text-center space-y-6">
          <img
            src={settings.logoUrl || OFFICIAL_LOGO_PATH}
            alt="شعار جمعية نافع للأعمال الخيرية"
            className="w-24 h-24 object-contain mx-auto"
          />
          <div>
            <h1 className="font-display text-3xl font-bold text-[#064E3B] mb-2">
              لوحة تحكم الإدارة
            </h1>
            <p className="text-sm text-[#475E50] leading-relaxed">
              منطقة مخصصة لإدارة محتوى موقع جمعية نافع للأعمال الخيرية. يرجى تسجيل الدخول بحساب الإدارة المعتمد.
            </p>
          </div>
          {!isFirebaseConfigured && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
              إعدادات الربط السحابي غير مكتملة على هذا النطاق بعد. يرجى إضافة متغيرات Firebase في إعدادات الاستضافة.
            </p>
          )}
          {authError && (
            <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={handleLogin}
            disabled={!isFirebaseConfigured}
            className="w-full py-3 rounded-lg bg-[#064E3B] text-white text-sm font-medium hover:bg-[#047857] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            تسجيل الدخول باستخدام Google
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#475E50] hover:text-[#064E3B]"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى الموقع الرئيسي</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAFBF9] flex items-center justify-center p-6">
        <SeoHead title="غير مصرح بالدخول" noIndex />
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#DCE4DE] p-8 text-center space-y-5">
          <ShieldAlert className="w-12 h-12 text-[#B48327] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#064E3B]">
            لا تملك صلاحية الوصول
          </h1>
          <p className="text-sm text-[#475E50] leading-relaxed">
            الحساب الحالي ({user.email}) غير مصرح له بإدارة الموقع.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 rounded-lg bg-[#064E3B] text-white text-sm font-medium cursor-pointer"
            >
              تسجيل الخروج
            </button>
            <Link
              to="/"
              className="px-5 py-2.5 rounded-lg border border-[#DCE4DE] text-sm text-[#064E3B]"
            >
              العودة للموقع
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F4] flex flex-col">
      <SeoHead title="إدارة الموقع" noIndex />

      {/* Admin Top Header */}
      <header className="bg-[#064E3B] text-white px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-white rounded-full p-1 shrink-0">
            <img
              src={settings.logoUrl || OFFICIAL_LOGO_PATH}
              alt="شعار جمعية نافع"
              className="w-8 h-8 object-contain"
            />
          </div>
          <span className="font-display text-lg font-bold truncate">
            لوحة إدارة جمعية نافع
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#DFECE6] hover:text-white whitespace-nowrap"
          >
            <span>عرض الموقع</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </div>
      </header>

      <div className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="أقسام لوحة الإدارة"
            className="bg-white rounded-xl border border-[#E2E8E3] p-2.5 flex lg:flex-col gap-1 overflow-x-auto"
          >
            {TABS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer text-right ${
                    active
                      ? 'bg-[#064E3B] text-white'
                      : 'text-[#475E50] hover:bg-[#F2F6F3] hover:text-[#064E3B]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <main className="lg:col-span-9 min-w-0">
          {activeTab === 'settings' && <AdminSettingsTab />}
          {activeTab === 'about' && <AdminAboutTab />}
          {activeTab === 'projects' && <AdminProjectsTab />}
          {activeTab === 'activities' && <AdminActivitiesTab />}
          {activeTab === 'news' && <AdminNewsTab />}
          {activeTab === 'gallery' && <AdminGalleryTab />}
          {activeTab === 'contact' && <AdminContactTab />}
          {activeTab === 'messages' && <AdminMessagesTab />}
          {activeTab === 'admins' && <AdminAccessTab />}
        </main>
      </div>
    </div>
  );
}
