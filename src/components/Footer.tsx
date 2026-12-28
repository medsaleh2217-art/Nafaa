import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';
import { formatPhoneHref } from '../utils/association';
import { WaveDivider } from './MotionPrimitives';
import { PWAInstallButton } from './PWAInstallButton';

export function Footer() {
  const { settings, contact } = useSite();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-auto bg-[#FFFFFF]">
      {/* Subtle architectural palms & minarets skyline silhouette matching mockup */}
      <div aria-hidden="true" className="w-full overflow-hidden leading-none pointer-events-none">
        <svg
          viewBox="0 0 1440 86"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-[46px] sm:h-[64px] block text-[#CBE2D6]"
          fill="currentColor"
        >
          <path d="M0,86 L0,72 L40,72 L40,56 L58,56 L58,72 L95,72 L95,48 C105,30 125,30 135,48 L135,72 L162,72 L162,28 L168,14 L174,28 L174,72 L220,72 L220,58 L250,58 L250,72 L285,72 C292,50 318,50 325,72 L365,72 L365,60 L398,60 L398,42 L404,24 L410,42 L410,72 L470,72 L470,54 L515,54 L515,72 L560,72 C572,38 612,38 624,72 L670,72 L670,52 L690,52 L690,72 L735,72 L735,34 L742,16 L749,34 L749,72 L795,72 C805,46 835,46 845,72 L890,72 L890,58 L930,58 L930,72 L975,72 C988,42 1022,42 1035,72 L1080,72 L1080,30 L1087,12 L1094,30 L1094,72 L1140,72 L1140,56 L1185,56 L1185,72 L1235,72 C1245,48 1275,48 1285,72 L1328,72 L1328,50 L1355,50 L1355,72 L1395,72 L1395,38 L1402,22 L1409,38 L1409,72 L1440,72 L1440,86 Z" />
          <g opacity="0.65">
            <rect x="64" y="48" width="4" height="26" />
            <path d="M66,48 C54,42 46,44 42,50 C52,48 58,48 66,52 Z" />
            <path d="M66,48 C78,42 86,44 90,50 C80,48 74,48 66,52 Z" />
            <path d="M66,48 C56,36 48,34 44,36 C54,39 60,42 66,48 Z" />
            <path d="M66,48 C76,36 84,34 88,36 C78,39 72,42 66,48 Z" />
            <rect x="1370" y="46" width="4" height="28" />
            <path d="M1372,46 C1360,40 1352,42 1348,48 C1358,46 1364,46 1372,50 Z" />
            <path d="M1372,46 C1384,40 1392,42 1396,48 C1386,46 1380,46 1372,50 Z" />
            <rect x="442" y="50" width="4" height="24" />
            <path d="M444,50 C432,44 426,46 422,52 C432,50 436,50 444,54 Z" />
            <path d="M444,50 C456,44 462,46 466,52 C456,50 452,50 444,54 Z" />
          </g>
        </svg>
      </div>
      <WaveDivider bottomColor="#085A3A" accentLine />
      <div className="relative surface-emerald-sanctuary text-white overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-35" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Identity */}
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="bg-white rounded-full p-1.5 shadow-md shrink-0">
                  <img
                    src={settings.logoUrl || OFFICIAL_LOGO_PATH}
                    alt="شعار جمعية نافع للأعمال الخيرية"
                    className="w-12 h-12 object-contain"
                  />
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-white leading-snug">
                    جمعية نافع للأعمال الخيرية
                  </p>
                  <p className="text-xs text-[#E6C778]">لعيون · موريتانيا</p>
                </div>
              </div>
              <p className="text-sm text-[#D1E2D9] leading-relaxed">
                مؤسسة خيرية تعنى برعاية الأيتام ومساندة الأسر المتعففة ودعم التعليم والمحاظر بروح من الشفافية والتكافل.
              </p>
            </div>

            {/* Primary Links */}
            <div>
              <h3 className="text-sm font-semibold text-[#E6C778] mb-4">روابط الموقع</h3>
              <ul className="space-y-2.5 text-sm text-[#D1E2D9]">
                <li><Link to="/" className="hover:text-white transition-colors">الرئيسية</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">من نحن</Link></li>
                <li><Link to="/projects" className="hover:text-white transition-colors">أعمالنا ومشاريعنا</Link></li>
                <li><Link to="/activities" className="hover:text-white transition-colors">أنشطتنا وإنجازاتنا</Link></li>
              </ul>
            </div>

            {/* Secondary Links */}
            <div>
              <h3 className="text-sm font-semibold text-[#E6C778] mb-4">الأقسام والمعلومات</h3>
              <ul className="space-y-2.5 text-sm text-[#D1E2D9]">
                <li><Link to="/orphans-guide" className="hover:text-white transition-colors">دليل الأيتام وأسرهم</Link></li>
                <li><Link to="/news" className="hover:text-white transition-colors">الأخبار والمستجدات</Link></li>
                <li><Link to="/gallery" className="hover:text-white transition-colors">معرض الصور</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">تواصل معنا</Link></li>
              </ul>
            </div>

            {/* Contact summary */}
            <div>
              <h3 className="text-sm font-semibold text-[#E6C778] mb-4">معلومات التواصل</h3>
              <ul className="space-y-3 text-sm text-[#D1E2D9]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E6C778] mt-1 shrink-0" />
                  <span>{contact.locationText || 'مدينة لعيون، موريتانيا'}</span>
                </li>
                {contact.phones && contact.phones.length > 0 && (
                  <li className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#E6C778] mt-1 shrink-0" />
                    <a
                      href={formatPhoneHref(contact.phones[0])}
                      dir="ltr"
                      className="hover:text-white transition-colors tabular-nums"
                    >
                      {contact.phones[0]}
                    </a>
                  </li>
                )}
                {contact.email && (
                  <li className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#E6C778] mt-1 shrink-0" />
                    <a href={`mailto:${contact.email}`} className="hover:text-white transition-colors break-all">
                      {contact.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C1D5CB]">
            <p className="tabular-nums">
              © {currentYear} جمعية نافع للأعمال الخيرية — جميع الحقوق محفوظة.
            </p>
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <PWAInstallButton variant="footer" />
              <Link to="/admin" className="text-[#E6C778]/85 hover:text-[#E6C778] transition-colors whitespace-nowrap">
                دخول الإدارة
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
