import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] surface-emerald-sanctuary text-white py-32 px-6 flex items-center justify-center relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 geo-lattice-pattern opacity-50" />
      <SeoHead title="الصفحة غير موجودة" />
      <div className="relative z-10 text-center max-w-md">
        <p className="font-display text-7xl font-bold text-gold-shimmer tabular-nums mb-4">404</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
          الصفحة غير موجودة
        </h1>
        <p className="text-sm sm:text-base text-[#DCE9E2] leading-relaxed mb-8">
          عذراً، الرابط الذي تحاول الوصول إليه غير متوفر أو ربما تم نقله.
        </p>
        <Link
          to="/"
          className="btn-luxe-gold inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-semibold"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى الرئيسية</span>
        </Link>
      </div>
    </div>
  );
}
