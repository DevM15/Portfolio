import { useReducedMotion } from 'framer-motion';
import { motion } from 'framer-motion';
import { EDUCATION_CARD } from '../components/about/aboutData';
import {
  AnimatedCounter,
  KineticLine,
} from '../components/about/BentoPrimitives';

const FOCUS_PILLS = ['Full-Stack Web', 'REST APIs', 'AI Tooling', 'Browser IDEs'];

const COMMUNITY_TILES = [
  {
    id: 'iste',
    index: '01',
    title: 'ISTE SFIT',
    role: 'Technical Executive',
    detail: 'Built and launched the official community website.',
    badge: '2025',
  },
  {
    id: 'builds',
    index: '02',
    title: 'Kart Editor & SEW',
    role: 'Independent Builds',
    detail: 'In-browser Node.js IDE and real-time PDF sharing rooms.',
    badge: 'Live',
  },
  {
    id: 'competitions',
    index: '03',
    title: 'Hackathon & Aavishkar',
    role: 'SFIT Competitions',
    detail: 'Rapid prototyping and applied research challenges.',
    badge: 'SFIT',
  },
];

/**
 * AboutSection:
 * Airy, floating frosted-glass editorial mosaic sitting directly over the organic wave canvas.
 * No photo, no name, no 02 prefix, no tabs, no back button, no work experience items.
 */
export default function AboutSection() {
  const shouldReduceMotion = useReducedMotion();

  const tileMotion = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] },
          whileHover: { y: -3 },
        };

  return (
    <section
      aria-label="About me"
      className="w-full h-full flex flex-col justify-between px-4 py-3 md:px-6 md:py-4 max-w-[1220px] mx-auto select-none text-[var(--text-primary)]"
    >
      {/* Floating Editorial Header (no box, no 02, no name) */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] leading-none">
          <KineticLine delay={0.02}>
            About{' '}
            <span className="font-serif italic font-semibold normal-case tracking-normal text-[var(--accent)]">
              me
            </span>
          </KineticLine>
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
          Mumbai, India · 19°N 72°E
        </span>
      </div>

      {/* Main Floating Glass Mosaic */}
      <div className="my-2.5 flex-1 min-h-0 flex flex-col gap-3.5 justify-between">
        {/* Upper Asymmetric Row: 7 / 5 */}
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* Glass Tile A: Personal Statement & Focus */}
          <motion.article
            {...tileMotion(0.06)}
            className="about-glass-tile lg:col-span-7 rounded-[6px] p-6 md:p-7 flex flex-col justify-between"
          >
            <div>
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                Craft &amp; Focus
              </span>

              <h3 className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-tight leading-[1.16] text-[var(--text-primary)]">
                <KineticLine delay={0.1}>
                  I build full-stack web apps from database schema to live deploy.
                </KineticLine>
              </h3>

              <p className="mt-3 font-sans text-[13.5px] sm:text-[14.5px] leading-relaxed text-[var(--text-secondary)] max-w-xl">
                Final-year B.Tech student focused on clean APIs, fast interfaces, and shipping on
                schedule. My spare time goes to AI tooling and browser-based IDEs.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {FOCUS_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-[var(--border-primary)]/80 bg-[var(--bg-surface)]/55 px-3 py-1 font-mono text-[9.5px] uppercase tracking-wider text-[var(--text-primary)]"
                >
                  {pill}
                </span>
              ))}
            </div>
          </motion.article>

          {/* Glass Tile B: Education, CGPA & Live IST Clock */}
          <motion.article
            {...tileMotion(0.12)}
            className="about-glass-tile lg:col-span-5 rounded-[6px] p-6 md:p-7 flex flex-col justify-between"
          >
            <div>
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                {EDUCATION_CARD.eyebrow}
              </span>
              <h3 className="mt-2 font-display text-lg sm:text-xl font-bold leading-snug text-[var(--text-primary)]">
                {EDUCATION_CARD.degree}
              </h3>
              <p className="mt-1 font-sans text-[13px] text-[var(--text-secondary)]">
                {EDUCATION_CARD.institution}
              </p>
              <p className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5">
                {EDUCATION_CARD.university}
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-[var(--border-primary)]/50 flex items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  CGPA
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold leading-none text-[var(--accent)] mt-1">
                  <AnimatedCounter value={8.47} decimals={2} />
                </div>
              </div>
            </div>
          </motion.article>
        </div>

        {/* Lower Floating Strip: 3 Community & Highlights Glass Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {COMMUNITY_TILES.map((tile, idx) => (
            <motion.article
              key={tile.id}
              {...tileMotion(0.18 + idx * 0.06)}
              className="about-glass-tile rounded-[6px] p-4 md:p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em]">
                <span className="font-semibold text-[var(--accent)]">{tile.index}</span>
                <span className="text-[var(--text-muted)]">{tile.badge}</span>
              </div>

              <div className="mt-2.5">
                <h4 className="font-display text-[15px] font-bold text-[var(--text-primary)] leading-snug">
                  {tile.title}
                </h4>
                <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-secondary)] mt-0.5">
                  {tile.role}
                </div>
                <p className="mt-1.5 font-sans text-[12px] leading-relaxed text-[var(--text-secondary)]">
                  {tile.detail}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
