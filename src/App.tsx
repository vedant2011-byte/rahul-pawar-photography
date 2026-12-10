import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { SiteProvider, useSite } from './context/SiteContext';
import { OpeningContext, INTRO_SEEN_KEY, type OpeningStage } from './context/OpeningContext';
import OpeningExperience from './components/OpeningExperience';
import Header from './components/Header';
import Footer from './components/Footer';
import {
  BackToTop,
  BootScreen,
  CustomCursor,
  ScrollManager,
  ScrollProgress,
  WhatsAppFab,
} from './components/Common';
import Home from './pages/Home';

const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const CoursePage = lazy(() => import('./pages/CoursePage'));
const Admissions = lazy(() => import('./pages/Admissions'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Admin = lazy(() => import('./pages/Admin'));

function initialStage(): OpeningStage {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === '1' ? 'done' : 'loading';
  } catch {
    return 'done';
  }
}

function Site() {
  const { content, loading } = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const [stage, setStage] = useState<OpeningStage>(initialStage);
  const [overlay, setOverlay] = useState(() => initialStage() !== 'done');
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (!isAdmin) return;
    setOverlay(false);
    setStage('done');
  }, [isAdmin]);

  const markSeen = () => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      /* storage can be blocked; the opening still works for this page load */
    }
  };

  const replay = () => {
    if (isAdmin) return;
    if (location.pathname !== '/') navigate('/');
    window.scrollTo({ top: 0, behavior: 'auto' });
    setStage('loading');
    setOverlay(true);
  };

  if (loading) return <BootScreen />;

  return (
    <OpeningContext.Provider value={{ stage, replay }}>
      <ScrollManager />
      <CustomCursor />
      {!isAdmin && <ScrollProgress />}
      {!isAdmin && <Header />}
      <main>
        <Suspense
          fallback={
            <div className="boot boot--inline">
              <span className="boot__line" />
            </div>
          }
        >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/courses/:slug" element={<CoursePage />} />
          <Route path="/admissions" element={<Admissions />} />
          <Route path="/privacy" element={<Legal kind="privacy" />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <WhatsAppFab />}
      {!isAdmin && <BackToTop />}

      {overlay && !isAdmin && (
        <OpeningExperience
          content={content}
          onIntroStart={() => setStage('intro')}
          onHero={() => {
            markSeen();
            setStage('done');
            setOverlay(false);
          }}
          onFinish={() => {
            setStage('done');
            setOverlay(false);
          }}
        />
      )}
    </OpeningContext.Provider>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <Site />
    </SiteProvider>
  );
}
