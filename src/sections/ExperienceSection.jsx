import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EXPERIENCE_DATA } from '../components/experience/experienceData';
import { KineticLine } from '../components/about/BentoPrimitives';

/**
 * ExperienceSection:
 * Interactive vertical career timeline inside frameless frosted-glass tiles.
 * No section number, no tabs, no back-to-home button, zero clipping.
 */
export default function ExperienceSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const total = EXPERIENCE_DATA.length;
  const activeRole = EXPERIENCE_DATA[activeIndex] || EXPERIENCE_DATA[0];

  const stepRole = useCallback(
    (delta) => setActiveIndex((prev) => (prev + delta + total) % total),
    [total]
  );

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowDown' || e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        stepRole(1);
      } else if (e.key === 'ArrowUp' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        stepRole(-1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [stepRole]);

  return (
    <section
      aria-label="Experience timeline"
      className="w-full min-h-full lg:h-full flex flex-col justify-start lg:justify-between px-3 py-4 pb-16 sm:px-4 md:px-6 md:py-4 max-w-[1220px] mx-auto text-[var(--text-primary)]"
    >
      {/* Floating Editorial Header (no 03, no tabs, no back button) */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1 shrink-0">
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[3.2rem] font-extrabold uppercase tracking-tight text-[var(--text-primary)] leading-none">
          <KineticLine delay={0.02}>
            Experience{' '}
            <span className="font-serif italic font-semibold normal-case tracking-normal text-[var(--accent)]">
              timeline
            </span>
          </KineticLine>
        </h2>
      </div>

      {/* Main Timeline Layout: Left Rail + Right Active Stage */}
      <div className="my-2.5 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left 4 Columns: Interactive Vertical Timeline Rail */}
        <aside className="about-glass-tile lg:col-span-4 rounded-[6px] p-5 flex flex-col justify-center min-h-0">
          <div className="relative pl-5 space-y-3">
              {/* Vertical Spine Line */}
              <span
                aria-hidden="true"
                className="absolute left-[7px] top-2 bottom-2 w-px bg-[var(--border-primary)]"
              />

              {EXPERIENCE_DATA.map((role, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={role.id || role.company}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    data-cursor="button"
                    className={`relative w-full text-left rounded-[4px] border p-3.5 transition-all cursor-pointer ${
                      isActive
                        ? 'border-[var(--accent)]/60 bg-[var(--bg-surface)]/75 shadow-sm'
                        : 'border-transparent hover:border-[var(--border-primary)]/70 hover:bg-[var(--bg-surface)]/40'
                    }`}
                  >
                    {/* Active Timeline Dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[18px] top-5 h-2.5 w-2.5 rounded-full border-2 transition-colors ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent)]'
                          : 'border-[var(--text-muted)] bg-[var(--bg-surface)]'
                      }`}
                    />

                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
                      <span className={isActive ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'}>
                        {String(idx + 1).padStart(2, '0')} / {role.year || role.period?.slice(-4)}
                      </span>
                      <span className="text-[var(--text-muted)] truncate ml-2">
                        {role.location}
                      </span>
                    </div>

                    <div className="mt-1 font-display text-[20px] font-bold tracking-tight text-[var(--text-primary)]">
                      {role.company}
                    </div>
                    <div className="mt-0.5 font-sans text-[14.5px] text-[var(--text-secondary)] truncate">
                      {role.subtitle || role.tagline || role.focus}
                    </div>
                  </button>
                );
              })}
          </div>
        </aside>

        {/* Right 8 Columns: Active Role Glass Stage */}
        <div className="about-glass-tile lg:col-span-8 rounded-[6px] p-4 sm:p-5 md:p-6 flex flex-col justify-between min-h-0 overflow-visible lg:overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.article
              key={activeRole.id || activeRole.company}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between h-full min-h-0"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] uppercase tracking-[0.18em]">
                  <span className="font-semibold text-[var(--accent)]">
                    {activeRole.badge || activeRole.role}
                  </span>
                  <span className="text-[var(--text-muted)]">{activeRole.period}</span>
                </div>

                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h3 className="font-display text-3xl sm:text-[2.5rem] font-bold tracking-tight leading-none text-[var(--text-primary)]">
                      {activeRole.company}
                    </h3>
                    <div className="mt-1 font-mono text-[12px] uppercase tracking-wider text-[var(--text-secondary)]">
                      {activeRole.subtitle || activeRole.tagline || activeRole.focus}
                      {activeRole.location ? ` · ${activeRole.location}` : ''}
                    </div>
                  </div>
                </div>

                {activeRole.summary && (
                  <p className="mt-3.5 font-sans text-[16px] sm:text-[17px] leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                    {activeRole.summary}
                  </p>
                )}

                {activeRole.metrics && activeRole.metrics.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-[var(--border-primary)]/45 grid grid-cols-1 min-[420px]:grid-cols-3 gap-3 sm:gap-4 max-w-xl">
                    {activeRole.metrics.slice(0, 3).map((metric) => (
                      <div key={metric.label}>
                        <div className="font-display text-3xl sm:text-4xl lg:text-[2.4rem] font-bold leading-none text-[var(--accent)] tabular-nums">
                          {metric.value}
                        </div>
                        <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                          {metric.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeRole.deliverables && activeRole.deliverables.length > 0 && (
                  <div className="mt-4 pt-3.5 border-t border-[var(--border-primary)]/45">
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)] mb-2">
                      KEY DELIVERABLES
                    </div>
                    <ul className="space-y-2 font-sans text-[15px] leading-snug text-[var(--text-secondary)]">
                      {activeRole.deliverables.slice(0, 3).map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {(activeRole.technologies || activeRole.skills) && (
                <div className="mt-4 pt-3 border-t border-[var(--border-primary)]/45 flex flex-wrap gap-1.5">
                  {(activeRole.technologies || activeRole.skills).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--border-primary)]/80 bg-[var(--bg-surface)]/55 px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
