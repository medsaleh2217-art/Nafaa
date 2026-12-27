import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Menu, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';
import { PWAInstallButton } from './PWAInstallButton';

const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/about', label: 'من نحن' },
  { to: '/projects', label: 'أعمالنا' },
  { to: '/activities', label: 'أنشطتنا' },
  { to: '/orphans-guide', label: 'دليل الأيتام' },
  { to: '/news', label: 'الأخبار' },
  { to: '/gallery', label: 'معرض الصور' },
  { to: '/contact', label: 'تواصل معنا' },
];

export function Navbar() {
  const { settings, contact } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 64);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const hasFacebook = Boolean(contact.facebookUrl && contact.facebookUrl.trim().length > 0);

  return (
    <>
      {/* Tier 1: Top Emerald Identity Strip matching reference mockup */}
      <div className="surface-emerald-banner text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          {/* Brand Lockup (Right in RTL) */}
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0 group rounded-xl focus-visible:outline-[#E9C85D]"
          >
            <div className="bg-white rounded-full p-1 ring-2 ring-[#E9C85D]/50 shadow-md transition-transform duration-300 group-hover:scale-105 shrink-0">
              <img
                src={settings.logoUrl || OFFICIAL_LOGO_PATH}
                alt="شعار جمعية نافع للأعمال الخيرية"
                className="w-9 h-9 sm:w-11 sm:h-11 object-contain"
              />
            </div>
            <div className="leading-tight">
              <p className="font-display text-lg sm:text-xl font-bold text-white leading-tight whitespace-nowrap">
                جمعية نافع
              </p>
              <p className="text-[11px] sm:text-xs font-medium text-[#E5F2EC] leading-tight whitespace-nowrap">
                للأعمال الخيرية
              </p>
            </div>
          </Link>

          {/* Location link (Email & WhatsApp live exclusively in Contact section) */}
          <div className="flex items-center gap-2.5 shrink-0">
            {hasFacebook && (
              <a
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="صفحة فيسبوك الرسمية"
                className="w-9 h-9 rounded-full bg-white text-[#0A6642] inline-flex items-center justify-center hover:bg-[#E9C85D] hover:text-[#053A26] transition-colors shadow-sm"
              >
                <span className="font-bold text-sm leading-none" aria-hidden="true">f</span>
              </a>
            )}
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5F2EC] hover:text-[#E9C85D] transition-colors ps-1"
            >
              <MapPin className="w-4 h-4 text-[#E9C85D]" />
              <span>لعيون · موريتانيا</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Tier 2: Crisp White Sticky Navigation Bar with Active Emerald Pill */}
      <header
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
          stuck ? 'shadow-[0_6px_22px_-12px_rgba(7,78,51,0.28)] border-b border-[#DCE8E1]' : 'border-b border-[#EBF2EE]'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-13 sm:h-14 flex items-center justify-between gap-3">
          {/* Desktop Navigation Pills */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 text-[13px] font-semibold"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative px-4 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-[#123024] hover:text-[#0A6642] hover:bg-[#EEF5F1]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#0A6642] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Compact Quick Navigation */}
          <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar py-1 min-w-0">
            {NAV_ITEMS.slice(0, 4).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[#0A6642] text-white'
                      : 'text-[#163629] hover:bg-[#EEF5F1]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Desktop Install Action (shows only when installable or on iOS) */}
          <div className="hidden lg:flex items-center shrink-0">
            <PWAInstallButton variant="nav" />
          </div>

          {/* Mobile Drawer Trigger (Left in RTL matching mockup) */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="فتح قائمة التنقل"
            aria-expanded={menuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#0A6642] hover:bg-[#EEF5F1] transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-6 h-6" strokeWidth={2.2} />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة الموقع"
          >
            <motion.button
              type="button"
              aria-label="إغلاق القائمة"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#053A26]/55 backdrop-blur-sm cursor-pointer"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="absolute top-0 right-0 h-full w-72 max-w-[84vw] surface-emerald-banner text-white flex flex-col shadow-2xl"
            >
              <div className="h-16 px-5 border-b border-white/15 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="bg-white rounded-full p-1 shrink-0">
                    <img
                      src={settings.logoUrl || OFFICIAL_LOGO_PATH}
                      alt="شعار جمعية نافع"
                      className="w-8 h-8 object-contain"
                    />
                  </div>
                  <span className="font-display text-lg font-bold text-white truncate">
                    جمعية نافع
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="إغلاق قائمة التنقل"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-white bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav aria-label="قائمة الهاتف" className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * idx }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `block px-4 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#E9C85D] text-[#053A26]'
                            : 'text-[#ECF5F0] hover:bg-white/12 hover:text-white'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <div className="px-5 py-4 border-t border-white/15 space-y-3">
                <PWAInstallButton variant="drawer" />
                <p className="text-xs text-[#D3E7DC]">مدينة لعيون · موريتانيا</p>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
