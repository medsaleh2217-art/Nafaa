import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { SiteProvider, useSite } from './context/SiteContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IntroSplash, shouldShowIntro } from './components/IntroSplash';
import { NewYearGreetingModal } from './components/NewYearGreetingModal';
import { isGreetingPreviewRequested, shouldShowNewYearGreeting } from './utils/greeting';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AnimatedPage, ScrollProgressRail } from './components/MotionPrimitives';
import { OfflineIndicator } from './components/OfflineIndicator';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { OrphansGuidePage } from './pages/OrphansGuidePage';
import { NewsPage } from './pages/NewsPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PublicRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<AnimatedPage><HomePage /></AnimatedPage>} />
        <Route path="/about" element={<AnimatedPage><AboutPage /></AnimatedPage>} />
        <Route path="/projects" element={<AnimatedPage><ProjectsPage /></AnimatedPage>} />
        <Route path="/activities" element={<AnimatedPage><ActivitiesPage /></AnimatedPage>} />
        <Route path="/orphans-guide" element={<AnimatedPage><OrphansGuidePage /></AnimatedPage>} />
        <Route path="/news" element={<AnimatedPage><NewsPage /></AnimatedPage>} />
        <Route path="/gallery" element={<AnimatedPage><GalleryPage /></AnimatedPage>} />
        <Route path="/contact" element={<AnimatedPage><ContactPage /></AnimatedPage>} />
        <Route path="*" element={<AnimatedPage><NotFoundPage /></AnimatedPage>} />
      </Routes>
    </AnimatePresence>
  );
}

function AppShell() {
  const { settings } = useSite();
  const location = useLocation();
  const [showIntro, setShowIntro] = useState<boolean>(() => shouldShowIntro());
  const [showGreeting, setShowGreeting] = useState<boolean>(() => shouldShowNewYearGreeting());
  const isGreetingPreview = isGreetingPreviewRequested(location.search);
  const canDisplayGreeting =
    showGreeting &&
    !showIntro &&
    location.pathname !== '/admin' &&
    !location.pathname.startsWith('/admin/') &&
    (location.pathname === '/' || isGreetingPreview);

  return (
    <>
      <ScrollToTop />
      {showIntro && (
        <IntroSplash
          logoUrl={settings.logoUrl}
          onFinish={() => setShowIntro(false)}
        />
      )}
      {canDisplayGreeting && (
        <NewYearGreetingModal
          logoUrl={settings.logoUrl}
          persistSeen={!isGreetingPreview}
          onClose={() => setShowGreeting(false)}
        />
      )}

      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route
          path="*"
          element={
            <div className="min-h-screen flex flex-col bg-white text-[#0C1F18]">
              <ScrollProgressRail />
              <Navbar />
              <main className="flex-1">
                <PublicRoutes />
              </main>
              <Footer />
            </div>
          }
        />
      </Routes>
      <OfflineIndicator />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <SiteProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </SiteProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
