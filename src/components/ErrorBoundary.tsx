import { Component, type ErrorInfo, type ReactNode } from 'react';
import { OFFICIAL_LOGO_PATH } from '../data/defaults';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex flex-col items-center justify-center bg-[#FAFBF9] px-6 text-center"
        >
          <img
            src={OFFICIAL_LOGO_PATH}
            alt="شعار جمعية نافع للأعمال الخيرية"
            className="w-24 h-24 object-contain mb-6"
          />
          <h1 className="font-display text-3xl text-[#064E3B] mb-3">
            حدث خطأ غير متوقع
          </h1>
          <p className="text-[#475E50] max-w-md mb-6 leading-relaxed">
            نعتذر عن هذا الخلل المؤقت. يمكنك إعادة تحميل الصفحة للمتابعة في تصفح موقع جمعية نافع للأعمال الخيرية.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 bg-[#064E3B] text-white text-sm font-medium rounded-lg hover:bg-[#047857] transition-colors cursor-pointer"
          >
            إعادة تحميل الصفحة
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
