import { motion, useReducedMotion } from 'framer-motion';
import { KineticLine } from '../components/about/BentoPrimitives';

const SKILL_GROUPS = [
  {
    id: 'languages',
    index: '01',
    title: 'Languages',
    items: ['JavaScript', 'TypeScript', 'Python', 'SQL', 'HTML5', 'CSS3', 'Node.js', 'C++', 'Java'],
  },
  {
    id: 'frameworks',
    index: '02',
    title: 'Frameworks & Libraries',
    items: ['React.js', 'Next.js', 'Tailwind CSS', 'Flask'],
  },
  {
    id: 'databases',
    index: '03',
    title: 'Databases',
    items: ['MongoDB', 'PostgreSQL', 'SQLite', 'Prisma ORM', 'Firebase'],
  },
  {
    id: 'tools',
    index: '04',
    title: 'Tools & Platforms',
    items: ['Git', 'GitHub', 'Docker', 'AWS', 'Vercel', 'Netlify', 'Google Cloud SDK', 'Postman'],
  },
];

const SOFT_SKILLS = [
  'Communication',
  'Leadership',
  'Teamwork',
  'Problem Solving',
  'Time Management',
  'Collaboration',
];

/**
 * JourneySection (converted to Skills):
 * Frameless frosted-glass 2×2 Technical Skills grid + Soft Skills strip from DEVResume.pdf.
 * Matches About and Experience rules: no section number, no tabs, no back button, bold type.
 */
export default function JourneySection() {
  const shouldReduceMotion = useReducedMotion();

  const tileMotion = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16, scale: 0.98 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] },
          whileHover: { y: -3 },
        };

  return (
    <section
      aria-label="Skills"
      className="w-full min-h-full flex flex-col justify-start lg:justify-center px-3 py-4 pb-16 sm:px-4 md:px-6 md:py-3 max-w-[1220px] mx-auto text-[var(--text-primary)]"
    >
      {/* Floating Editorial Header (no 04, no back button) */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1">
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[3.2rem] font-extrabold uppercase tracking-tight text-[var(--text-primary)] leading-none">
          <KineticLine delay={0.02}>
            Skills{' '}
            <span className="font-serif italic font-semibold normal-case tracking-normal text-[var(--accent)]">
              stack
            </span>
          </KineticLine>
        </h2>
      </div>

      {/* Auto-sized 2×2 Balanced Frosted-Glass Grid + Soft Skills Strip */}
      <div className="mt-3 flex flex-col gap-3.5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
          {SKILL_GROUPS.map((group, idx) => (
            <motion.article
              key={group.id}
              {...tileMotion(0.06 + idx * 0.06)}
              className="about-glass-tile rounded-[6px] p-5 md:p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
                  <span className="font-semibold text-[var(--accent)]">{group.index}</span>
                  <span className="text-[var(--text-muted)]">{group.items.length} skills</span>
                </div>

                <h3 className="mt-1.5 font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--text-primary)] leading-snug">
                  {group.title}
                </h3>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[var(--border-primary)]/80 bg-[var(--bg-surface)]/55 px-2.5 py-1 sm:px-3.5 sm:py-1.5 font-mono text-[11px] sm:text-[12px] font-medium tracking-wide text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Soft Skills Glass Strip */}
        <motion.div
          {...tileMotion(0.32)}
          className="about-glass-tile rounded-[6px] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <span className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Soft Skills
          </span>
          <div className="flex flex-wrap gap-2">
            {SOFT_SKILLS.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-[var(--border-primary)]/70 bg-[var(--bg-surface)]/45 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
