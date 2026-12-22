import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import FeedPage from './pages/FeedPage';
import ItemDetailPage from './pages/ItemDetailPage';
import ReportItemPage from './pages/ReportItemPage';
import MessagesPage from './pages/MessagesPage';
import MyPostsPage from './pages/MyPostsPage';
import NotFoundPage from './pages/NotFoundPage';

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [pastHero, setPastHero] = useState(false);

  const isLanding = location.pathname === '/';

  // For signed-out users on "/", reveal the navbar after scrolling past the hero
  useEffect(() => {
    if (!isLanding || user) return;

    function handleScroll() {
      setPastHero(window.scrollY > window.innerHeight * 0.8);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLanding, user]);

  const showNavbar = Boolean(user) || !isLanding || pastHero;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] px-4">
        <div className="w-full max-w-sm space-y-4">
          <div className="skeleton-neon h-7 w-32 rounded-lg" />
          <div className="skeleton-neon h-28 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  // Signed-out users can view "/" (landing page); any other route redirects to "/"
  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] text-white">
        <AnimatePresence>
          {showNavbar && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-x-0 top-0 z-30"
            >
              <Navbar />
            </motion.div>
          )}
        </AnimatePresence>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/feed"
            element={
              <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <PageTransition><FeedPage /></PageTransition>
              </main>
            }
          />
          <Route
            path="/items/:id"
            element={
              <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <PageTransition><ItemDetailPage /></PageTransition>
              </main>
            }
          />
          <Route
            path="/report"
            element={
              <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <PageTransition><ReportItemPage /></PageTransition>
              </main>
            }
          />
          <Route
            path="/messages"
            element={
              <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <PageTransition><MessagesPage /></PageTransition>
              </main>
            }
          />
          <Route
            path="/my-posts"
            element={
              <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <PageTransition><MyPostsPage /></PageTransition>
              </main>
            }
          />
          <Route
            path="*"
            element={
              <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <PageTransition><NotFoundPage /></PageTransition>
              </main>
            }
          />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
