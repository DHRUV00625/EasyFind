import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/feed', label: 'Feed' },
  { to: '/report', label: 'Report Item' },
  { to: '/messages', label: 'Messages' },
  { to: '/my-posts', label: 'My Posts' },
];

const NAVBAR_LINES = [
  'Lost something?',
  'Or maybe...',
  'Found something and wanna be a good person?',
  'So nice of you :)',
  'EasyFind is here to help',
];

function NavbarHeroText() {
  const [lineIndex, setLineIndex] = useState(0);

  // Cycle through the lines and stop on the final line
  useEffect(() => {
    if (lineIndex >= NAVBAR_LINES.length - 1) return;

    const timer = setTimeout(() => {
      setLineIndex((prev) => prev + 1);
    }, 2400);

    return () => clearTimeout(timer);
  }, [lineIndex]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={lineIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="block whitespace-nowrap text-sm font-bold text-white glow-text"
        >
          {NAVBAR_LINES[lineIndex]}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const { user, signInWithGoogle, logout } = useAuth();
  const location = useLocation();

  const isLanding = location.pathname === '/';

  // Show the centre text on "/" only after about 80% of the hero video is scrolled out of view
  useEffect(() => {
    if (!isLanding) return;

    function handleScroll() {
      setPastHero(window.scrollY >= window.innerHeight * 0.8);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLanding]);

  const showCenterText = isLanding && pastHero;

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'btn-neon-solid'
        : 'text-neutral-400 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/15 bg-[#050505]/90 backdrop-blur-md">
      <nav className="relative flex w-full items-center justify-between px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white glow-text"
        >
          <span
            className="h-2 w-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
            aria-hidden="true"
          />
          <span>EasyFind</span>
        </Link>

        {/* Absolutely centred text on "/" after scrolling past the hero (lg+ only) */}
        <AnimatePresence>
          {showCenterText && <NavbarHeroText key="navbar-hero-text" />}
        </AnimatePresence>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="btn-neon rounded-lg p-2 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>

        {/* Desktop links */}
        <div className="hidden items-center gap-2 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="btn-neon ml-2 rounded-lg px-3 py-2 text-sm font-medium"
            >
              Logout
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-neon-solid ml-2 rounded-lg px-3 py-2 text-sm font-semibold"
            >
              Sign in
            </button>
          )}
        </div>
      </nav>

      {/* Mobile links */}
      {menuOpen && (
        <div className="space-y-2 border-t border-white/10 px-4 py-4 md:hidden">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={linkClass}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                logout();
              }}
              className="btn-neon block w-full rounded-lg px-3 py-2 text-left text-sm font-medium"
            >
              Logout
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                signInWithGoogle();
              }}
              className="btn-neon-solid block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold"
            >
              Sign in
            </button>
          )}
        </div>
      )}
    </header>
  );
}
