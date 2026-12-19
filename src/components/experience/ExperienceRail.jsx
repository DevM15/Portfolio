import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';

export default function ExperienceRail({ items, activeIndex, onSelect }) {
  const progressBarRef = useRef(null);

  useEffect(() => {
    if (!progressBarRef.current || items.length === 0) return;
    const pct = ((activeIndex + 1) / items.length) * 100;
    const ctx = gsap.context(() => {
      gsap.to(progressBarRef.current, {
        height: `${pct}%`,
        duration: 0.55,
        ease: 'power3.out',
      });
    });
    return () => ctx.revert();
  }, [activeIndex, items.length]);

  return (
    <div className="relative h-full flex flex-col justify-between p-5 bg-[var(--bg-surface)]/70 backdrop-blur-xs border border-[var(--border-primary)] rounded-[2px] shadow-xs">
      {/* Rail Header */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-wider uppercase text-[var(--text-secondary)] border-b border-[var(--border-subtle)] pb-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
          <span className="text-[var(--text-primary)] font-semibold">CAREER TIMELINE</span>
        </div>
        <span>{String(items.length).padStart(2, '0')} ROLES</span>
      </div>

      {/* Role Items with GSAP vertical progress track */}
      <div className="relative flex-1 flex flex-col gap-3 pl-5">
        {/* Track Background */}
        <div className="absolute left-1 top-1 bottom-1 w-px bg-[var(--border-primary)]" />
        {/* Animated GSAP Progress Fill */}
        <div
          ref={progressBarRef}
          className="absolute left-1 top-1 w-[2px] -ml-[0.5px] bg-[var(--accent)]"
          style={{ height: `${((activeIndex + 1) / items.length) * 100}%` }}
        />

        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onSelect(idx)}
              data-cursor="button"
              whileHover={{ x: 4 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className={`relative text-left p-4 rounded-[2px] border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--bg-primary)] border-[var(--accent)] shadow-xs'
                  : 'bg-transparent border-[var(--border-subtle)] hover:border-[var(--border-primary)]'
              }`}
            >
              {/* Shared-element active indicator dot */}
              {isActive && (
                <motion.span
                  layoutId="activeExperienceIndicator"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute -left-[22px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--bg-surface)]"
                />
              )}

              <div className="flex items-center justify-between font-mono text-[10px] tracking-wider uppercase mb-1.5">
                <span className={isActive ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-secondary)]'}>
                  {item.id} / {item.year}
                </span>
                <span className="text-[9px] text-[var(--text-secondary)] opacity-80">
                  {item.location}
                </span>
              </div>

              <div className="font-display text-lg font-bold text-[var(--text-primary)] tracking-tight leading-tight uppercase">
                {item.company}
              </div>

              <div className="font-sans text-xs text-[var(--text-secondary)] mt-1 line-clamp-1">
                {item.role}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Rail Footer */}
      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-[9px] tracking-wider uppercase text-[var(--text-secondary)]">
        <span>SELECT OR PRESS ↑ / ↓</span>
        <span className="text-[var(--accent)] font-semibold">
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
