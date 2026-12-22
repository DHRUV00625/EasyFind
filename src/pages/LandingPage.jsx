import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import ScrollStory from '../components/ScrollStory';

export default function LandingPage() {
  const { user, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [videoFailed, setVideoFailed] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  async function handleAction(targetPath) {
    setAuthError('');
    if (user) {
      navigate(targetPath);
      return;
    }

    setSigningIn(true);
    try {
      await signInWithGoogle();
      navigate(targetPath);
    } catch {
      setAuthError('Could not sign in with Google');
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <div className="bg-[#050505] text-white">
      {/* SECTION 1: Fullscreen Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-end overflow-hidden px-4 py-10 sm:px-6">
        {/* Background video or fallback animated monochrome gradient */}
        {!videoFailed ? (
          <video
            src="/hero.mp4"
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="hero-fallback-bg pointer-events-none absolute inset-0" />
        )}

        {/* Very soft bottom gradient behind buttons so they stay readable */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

        {/* Bottom action buttons + scroll hint */}
        <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-6">
          {authError && (
            <p className="glow-border rounded-lg bg-black/70 px-4 py-2 text-xs text-neutral-200">
              {authError}
            </p>
          )}

          <div className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => handleAction('/report?type=lost')}
              className="btn-neon w-full rounded-xl bg-black/40 px-8 py-4 text-base font-bold tracking-widest backdrop-blur-xs sm:w-44"
            >
              LOST
            </button>

            <span className="text-sm text-neutral-300">or</span>

            <button
              type="button"
              disabled={signingIn}
              onClick={() => handleAction('/report?type=found')}
              className="btn-neon-solid w-full rounded-xl px-8 py-4 text-base font-bold tracking-widest sm:w-44"
            >
              FOUND
            </button>
          </div>

          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex flex-col items-center gap-1 text-xs text-neutral-400"
          >
            <span>Scroll</span>
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m0 0-5-5m5 5 5-5" />
            </svg>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: Scroll-driven 3-step story */}
      <ScrollStory />

      {/* SECTION 3: Closing + minimal footer */}
      <section className="flex min-h-screen flex-col items-center justify-between border-t border-white/10 px-4 py-16 text-center sm:px-6">
        <div />

        <div className="space-y-10">
          <h2 className="text-4xl font-bold tracking-tight text-white glow-text sm:text-6xl">
            EasyFind is here to help
          </h2>

          {user ? (
            <Link
              to="/feed"
              className="btn-neon-solid inline-block rounded-xl px-12 py-5 text-lg font-semibold"
            >
              Open EasyFind
            </Link>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={() => handleAction('/feed')}
              className="btn-neon-solid rounded-xl px-12 py-5 text-lg font-semibold"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          )}
        </div>

        <footer className="space-y-1 pt-12 text-xs tabular-nums text-neutral-500">
          <p className="font-medium text-neutral-400">EasyFind by Dhruv Sharma</p>
          <p>roll no-2500321540058</p>
          <p>Branch- CSE-DS-A</p>
          <p>FSD PROJECT</p>
        </footer>
      </section>
    </div>
  );
}
