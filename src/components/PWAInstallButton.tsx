import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';

interface PWAInstallButtonProps {
  variant?: 'nav' | 'drawer' | 'footer';
}

export function PWAInstallButton({ variant = 'nav' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Hide completely when already running in standalone installed mode
  if (isInstalled) {
    return null;
  }

  // Only render when installable natively (Android/Desktop Chromium) or on iOS Safari
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const buttonClasses =
    variant === 'drawer'
      ? 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#E9C85D] text-[#053A26] text-xs font-bold hover:bg-[#f0d57c] transition-colors cursor-pointer'
      : variant === 'footer'
      ? 'inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E6C778]/60 text-[#E6C778] text-xs font-semibold hover:bg-[#E6C778] hover:text-[#053A26] transition-colors cursor-pointer whitespace-nowrap'
      : 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EAF4EF] border border-[#C6DFD2] text-[#064E3B] text-xs font-bold hover:bg-[#0A6642] hover:text-white hover:border-[#0A6642] transition-colors cursor-pointer whitespace-nowrap shrink-0';

  const modal =
    showIOSGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#052B1D]/60 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-[#DCE8E1] text-right space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={OFFICIAL_LOGO_PATH}
                    alt="شعار جمعية نافع"
                    className="w-11 h-11 object-contain rounded-xl border border-[#E5EDE8] p-1 bg-white shrink-0"
                  />
                  <div>
                    <h3 id="ios-install-title" className="font-display text-lg font-bold text-[#064E3B]">
                      تثبيت تطبيق جمعية نافع
                    </h3>
                    <p className="text-xs text-[#475E50]">على آيفون وآيباد (Safari)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#475E50] hover:bg-[#EEF5F1] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-3 text-sm text-[#183328]">
                <li className="flex items-start gap-3 bg-[#F4F8F5] rounded-xl p-3">
                  <span className="w-6 h-6 rounded-full bg-[#064E3B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="leading-relaxed">
                    اضغط على زر <strong>المشاركة</strong>{' '}
                    <Share className="inline w-4 h-4 text-[#0A6642] mx-0.5 align-text-bottom" />{' '}
                    في أسفل متصفح Safari.
                  </div>
                </li>
                <li className="flex items-start gap-3 bg-[#F4F8F5] rounded-xl p-3">
                  <span className="w-6 h-6 rounded-full bg-[#064E3B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="leading-relaxed">
                    مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية</strong>{' '}
                    <PlusSquare className="inline w-4 h-4 text-[#0A6642] mx-0.5 align-text-bottom" />
                    .
                  </div>
                </li>
                <li className="flex items-start gap-3 bg-[#F4F8F5] rounded-xl p-3">
                  <span className="w-6 h-6 rounded-full bg-[#064E3B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div className="leading-relaxed">
                    اضغط على <strong>إضافة (Add)</strong> ليظهر التطبيق على شاشة هاتفك.
                  </div>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#064E3B] text-white text-sm font-bold hover:bg-[#047857] transition-colors cursor-pointer"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>تثبيت التطبيق</span>
      </button>
      {modal}
    </>
  );
}
