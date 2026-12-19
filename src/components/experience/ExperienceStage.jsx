import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';

function AnimatedCounter({ value, suffix = '' }) {
  const numRef = useRef(null);

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;
    const obj = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        val: value,
        duration: 0.7,
        ease: 'power2.out',
        onUpdate: () => {
          if (numRef.current) {
            numRef.current.textContent = `${Math.round(obj.val)}${suffix}`;
          }
        },
      });
    });
    return () => ctx.revert();
  }, [value, suffix]);

  return (
    <span ref={numRef} className="text-2xl sm:text-3xl font-display font-bold text-[var(--accent)] leading-none">
      {value}{suffix}
    </span>
  );
}

export default function ExperienceStage({ item }) {
  if (!item) return null;

  return (
    <div className="relative h-full p-6 sm:p-8 bg-[var(--bg-surface)] border border-[var(--border-primary)] rounded-[2px] shadow-xs flex flex-col justify-between overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between h-full gap-5"
        >
          {/* Header Block */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-wider uppercase border-b border-[var(--border-subtle)] pb-3 mb-4">
              <span className="text-[var(--accent)] font-semibold">{item.badge}</span>
              <span className="text-[var(--text-secondary)]">{item.period}</span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] uppercase tracking-tight leading-none">
                  {item.company}
                </h3>
                <p className="font-mono text-xs text-[var(--text-secondary)] uppercase tracking-wider mt-2">
                  {item.role} <span className="opacity-40 mx-1">•</span> {item.location}
                </p>
              </div>
              <span className="font-mono text-[9px] tracking-widest uppercase px-2.5 py-1 bg-[var(--bg-primary)] border border-[var(--border-primary)] text-[var(--accent)] rounded-[2px]">
                {item.status}
              </span>
            </div>

            <p className="font-sans text-sm text-[var(--text-secondary)] leading-relaxed mt-4 max-w-2xl">
              {item.summary}
            </p>
          </div>

          {/* GSAP Animated Metrics Strip */}
          <div className="grid grid-cols-3 gap-4 py-4 border-y border-[var(--border-subtle)]">
            {item.metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-1">
                <AnimatedCounter value={metric.value} suffix={metric.suffix} />
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  {metric.label}
                </span>
              </div>
            ))}
          </div>

          {/* Deliverables List */}
          <div>
            <div className="font-mono text-[10px] tracking-wider uppercase text-[var(--text-primary)] font-semibold mb-3">
              KEY DELIVERABLES
            </div>
            <ul className="space-y-2">
              {item.highlights.map((line, i) => (
                <motion.li
                  key={line}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.08 + i * 0.06 }}
                  className="flex items-start gap-2.5 font-sans text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed"
                >
                  <span className="text-[var(--accent)] font-mono mt-0.5 flex-shrink-0">▸</span>
                  <span>{line}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Tech Stack Footer */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <span className="font-mono text-[9px] tracking-wider uppercase text-[var(--text-secondary)] mr-1">
              STACK:
            </span>
            {item.technologies.map((tech) => (
              <motion.span
                key={tech}
                whileHover={{ y: -2 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                className="font-mono text-[9px] tracking-wider uppercase px-2.5 py-1 bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors rounded-[1px]"
              >
                {tech}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
