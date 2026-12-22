import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'motion/react';

const STEPS = [
  { caption: 'Lost something?' },
  { caption: 'Found something?' },
  { caption: 'Photos get geo-tagged' },
];

// Step 1: Minimal form card where lines type in with a blinking cursor and pulsing submit button
function LostFormAnimation() {
  return (
    <div className="svg-glow flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 260 180"
        className="h-64 w-80 sm:h-80 sm:w-[28rem]"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Form card frame */}
        <rect x="20" y="14" width="220" height="152" rx="12" strokeOpacity="0.45" />

        {/* Field 1: Item name */}
        <rect x="36" y="32" width="188" height="24" rx="6" strokeOpacity="0.25" />
        <motion.line
          x1="46"
          y1="44"
          x2="142"
          y2="44"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
        />

        {/* Field 2: Place */}
        <rect x="36" y="66" width="188" height="24" rx="6" strokeOpacity="0.25" />
        <motion.line
          x1="46"
          y1="78"
          x2="122"
          y2="78"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.75, ease: 'easeOut' }}
        />

        {/* Field 3: Date + blinking cursor */}
        <rect x="36" y="100" width="188" height="24" rx="6" strokeOpacity="0.25" />
        <motion.line
          x1="46"
          y1="112"
          x2="108"
          y2="112"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 1.25, ease: 'easeOut' }}
        />
        <motion.line
          x1="114"
          y1="106"
          x2="114"
          y2="118"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        />

        {/* Submit button pulsing at the end */}
        <motion.rect
          x="148"
          y="134"
          width="76"
          height="20"
          rx="6"
          initial={{ opacity: 0.45 }}
          animate={{ opacity: [0.45, 1, 0.45] }}
          transition={{ duration: 1.4, delay: 1.7, repeat: Infinity }}
        />
        <line x1="168" y1="144" x2="204" y2="144" strokeOpacity="0.85" />
      </svg>
    </div>
  );
}

// Step 2: Phone outline + camera brackets around a line-drawn key, white flash, photo thumbnail sliding out
function FoundCameraAnimation() {
  return (
    <div className="svg-glow relative flex items-center justify-center">
      <svg
        viewBox="0 0 260 180"
        className="h-64 w-80 sm:h-80 sm:w-[28rem]"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Minimal phone outline */}
        <rect x="65" y="14" width="110" height="152" rx="14" strokeOpacity="0.45" />

        {/* Camera corner brackets */}
        <path d="M84 46 V36 H94" />
        <path d="M146 36 H156 V46" />
        <path d="M84 114 V124 H94" />
        <path d="M146 124 H156 V114" />

        {/* Simple line-drawn key */}
        <circle cx="108" cy="80" r="10" />
        <line x1="118" y1="80" x2="144" y2="80" />
        <line x1="136" y1="80" x2="136" y2="88" />
        <line x1="143" y1="80" x2="143" y2="86" />

        {/* Shutter button */}
        <circle cx="120" cy="146" r="7" strokeOpacity="0.7" />

        {/* Quick white shutter flash */}
        <motion.rect
          x="72"
          y="22"
          width="96"
          height="136"
          rx="10"
          fill="white"
          stroke="none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.8, 0] }}
          transition={{ duration: 0.45, delay: 0.8, repeat: Infinity, repeatDelay: 2.2 }}
        />

        {/* Photo thumbnail sliding out */}
        <motion.g
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: [0, 12, 12], opacity: [0, 1, 1] }}
          transition={{ duration: 0.9, delay: 1.15, repeat: Infinity, repeatDelay: 1.75 }}
        >
          <rect x="172" y="54" width="60" height="68" rx="8" fill="#080808" strokeOpacity="0.8" />
          <circle cx="192" cy="82" r="6" />
          <line x1="198" y1="82" x2="216" y2="82" />
          <line x1="184" y1="106" x2="220" y2="106" strokeOpacity="0.45" />
        </motion.g>
      </svg>
    </div>
  );
}

// Step 3: Photo thumbnail + pin dropping onto minimal line map grid with ripple rings
function GeoTagAnimation() {
  return (
    <div className="svg-glow flex items-center justify-center">
      <svg
        viewBox="0 0 260 180"
        className="h-64 w-80 sm:h-80 sm:w-[28rem]"
        fill="none"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Minimal line map grid */}
        <rect x="26" y="24" width="208" height="132" rx="12" strokeOpacity="0.35" />
        <line x1="26" y1="68" x2="234" y2="68" strokeOpacity="0.18" />
        <line x1="26" y1="112" x2="234" y2="112" strokeOpacity="0.18" />
        <line x1="86" y1="24" x2="86" y2="156" strokeOpacity="0.18" />
        <line x1="146" y1="24" x2="146" y2="156" strokeOpacity="0.18" />
        <line x1="202" y1="24" x2="202" y2="156" strokeOpacity="0.18" />

        {/* Small photo thumbnail on the left */}
        <rect x="42" y="46" width="52" height="58" rx="6" fill="#080808" strokeOpacity="0.75" />
        <circle cx="60" cy="68" r="5" />
        <line x1="65" y1="68" x2="80" y2="68" />
        <line x1="52" y1="90" x2="84" y2="90" strokeOpacity="0.45" />

        {/* Ripple rings spreading out from pin landing point (168, 102) */}
        <motion.circle
          cx="168"
          cy="102"
          r="8"
          strokeOpacity="0.7"
          initial={{ scale: 0.4, opacity: 0.85 }}
          animate={{ scale: 3.4, opacity: 0 }}
          transition={{ duration: 1.8, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
          style={{ transformOrigin: '168px 102px' }}
        />
        <motion.circle
          cx="168"
          cy="102"
          r="8"
          strokeOpacity="0.5"
          initial={{ scale: 0.4, opacity: 0.7 }}
          animate={{ scale: 2.6, opacity: 0 }}
          transition={{ duration: 1.8, delay: 0.9, repeat: Infinity, ease: 'easeOut' }}
          style={{ transformOrigin: '168px 102px' }}
        />

        {/* Dropping map pin */}
        <motion.g
          initial={{ y: -26, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <path d="M168 62 C158 62 151 70 151 79 C151 92 168 102 168 102 C168 102 185 92 185 79 C185 70 178 62 168 62 Z" fill="#080808" />
          <circle cx="168" cy="79" r="5" />
        </motion.g>
      </svg>
    </div>
  );
}

export default function ScrollStory() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (latest < 0.34) {
      setActiveStep(0);
    } else if (latest < 0.68) {
      setActiveStep(1);
    } else {
      setActiveStep(2);
    }
  });

  function jumpToStep(stepIndex) {
    setActiveStep(stepIndex);
    if (!sectionRef.current) return;

    const top = sectionRef.current.offsetTop;
    const scrollable = sectionRef.current.offsetHeight - window.innerHeight;
    const targets = [0, 0.45, 0.9];
    window.scrollTo({
      top: top + scrollable * targets[stepIndex],
      behavior: 'smooth',
    });
  }

  const lostActive = activeStep === 0;
  const foundActive = activeStep === 1;
  const bothSoft = activeStep === 2;

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[250vh] bg-[#050505]"
    >
      <div className="sticky top-0 flex min-h-screen items-center justify-center px-4 py-20 sm:px-6">
        <div className="glow-border w-full max-w-4xl rounded-2xl bg-[#080808] p-8 sm:p-14">
          {/* Top tabs */}
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => jumpToStep(0)}
              className={`rounded-lg px-6 py-2 text-sm font-semibold tracking-widest transition-all duration-300 ${
                lostActive
                  ? 'btn-neon-solid'
                  : bothSoft
                    ? 'border border-white/30 bg-white/10 text-white shadow-[0_0_12px_rgba(255,255,255,0.18)]'
                    : 'btn-neon text-neutral-400'
              }`}
            >
              LOST
            </button>
            <button
              type="button"
              onClick={() => jumpToStep(1)}
              className={`rounded-lg px-6 py-2 text-sm font-semibold tracking-widest transition-all duration-300 ${
                foundActive
                  ? 'btn-neon-solid'
                  : bothSoft
                    ? 'border border-white/30 bg-white/10 text-white shadow-[0_0_12px_rgba(255,255,255,0.18)]'
                    : 'btn-neon text-neutral-400'
              }`}
            >
              FOUND
            </button>
          </div>

          {/* Middle animation area */}
          <div className="my-10 flex h-72 items-center justify-center sm:h-84">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeStep === 0 && <LostFormAnimation />}
                {activeStep === 1 && <FoundCameraAnimation />}
                {activeStep === 2 && <GeoTagAnimation />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Caption */}
          <div className="text-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={STEPS[activeStep].caption}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="text-2xl font-bold tracking-tight text-white glow-text sm:text-4xl"
              >
                {STEPS[activeStep].caption}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
