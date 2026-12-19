import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { PROFILE } from './aboutData';

const VARIANTS = [
  { id: 'cutout', label: 'CUTOUT', src: '/img/dev_pic.png', fit: 'object-contain object-bottom pt-3 px-2' },
  { id: 'studio', label: 'STUDIO', src: '/img/dev_portrait.jpg', fit: 'object-cover object-top' },
];

/**
 * PortraitSpecimen:
 * Editorial right-column portrait showcase with spring-based 3D perspective tilt,
 * subtle cursor spotlight, parallax floating caption, and CUTOUT / STUDIO toggle.
 */
export default function PortraitSpecimen() {
  const [variant, setVariant] = useState('cutout');
  const frameRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const px = useMotionValue(0);
  const py = useMotionValue(0);

  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), {
    stiffness: 180,
    damping: 20,
    mass: 0.6,
  });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 20,
    mass: 0.6,
  });
  const badgeX = useSpring(useTransform(px, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 22,
  });
  const badgeY = useSpring(useTransform(py, [-0.5, 0.5], [-6, 6]), {
    stiffness: 180,
    damping: 22,
  });

  const activeVariant = VARIANTS.find((v) => v.id === variant) || VARIANTS[0];

  const handlePointerMove = (e) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    if (!shouldReduceMotion) {
      px.set(relX - 0.5);
      py.set(relY - 0.5);
    }
  };

  const handlePointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 900 }}
      className="h-full w-full flex items-stretch"
    >
      <motion.div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={shouldReduceMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        data-cursor="explore"
        className="about-spotlight-card relative flex w-full h-full min-h-[330px] lg:min-h-0 flex-col justify-between rounded-[3px] border border-[var(--border-primary)] bg-[var(--bg-surface)]/95 p-3 shadow-sm will-change-transform"
      >
        {/* Specimen Header Bar */}
        <div className="relative z-20 flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)] font-mono text-[9px] tracking-wider uppercase text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)] truncate">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] animate-pulse" />
            <span className="truncate">PORTRAIT // FIG. 02</span>
          </div>

          <div
            className="flex items-center gap-0.5 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-0.5"
            role="group"
            aria-label="Portrait view mode"
          >
            {VARIANTS.map((item) => {
              const isSelected = variant === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVariant(item.id)}
                  data-cursor="button"
                  aria-pressed={isSelected}
                  className={`relative px-2 py-0.5 rounded-[1px] font-mono text-[8.5px] tracking-wider transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-[#F7F6F2] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="portrait-variant-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-[1px] bg-[var(--accent)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Portrait Stage */}
        <div className="relative my-2.5 flex-1 w-full min-h-[240px] lg:min-h-0 overflow-hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70">
          {/* Subtle architectural registration grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.28]"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--border-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--border-primary) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          {/* Soft terracotta halo behind cutout */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-3xl transition-opacity duration-500"
            style={{ backgroundColor: 'var(--accent)' }}
          />

          <AnimatePresence mode="wait">
            <motion.img
              key={activeVariant.id}
              src={activeVariant.src}
              alt={`${PROFILE.name} — ${activeVariant.label.toLowerCase()} portrait`}
              draggable={false}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className={`relative z-10 h-full w-full select-none ${activeVariant.fit}`}
            />
          </AnimatePresence>

          {/* Parallax Floating Caption Badge */}
          <motion.div
            style={shouldReduceMotion ? undefined : { x: badgeX, y: badgeY }}
            className="absolute bottom-2.5 left-2.5 right-2.5 z-20 flex items-center justify-between gap-2 rounded-[2px] border border-[var(--border-primary)] bg-[var(--bg-surface)]/88 px-3 py-2 backdrop-blur-md shadow-sm"
          >
            <div className="min-w-0">
              <div className="font-display text-xs font-bold uppercase leading-tight tracking-tight text-[var(--text-primary)] truncate">
                {PROFILE.name}
              </div>
              <div className="font-mono text-[8.5px] uppercase tracking-wider text-[var(--text-secondary)] truncate">
                {PROFILE.role} · {PROFILE.shortLocation}
              </div>
            </div>
            <span className="shrink-0 rounded-[2px] border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              2026
            </span>
          </motion.div>
        </div>

        {/* Bottom Coordinates Footer */}
        <div className="relative z-20 flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] font-mono text-[8.5px] uppercase tracking-wider text-[var(--text-secondary)]">
          <span>{PROFILE.coords}</span>
          <span className="text-[var(--accent)] font-semibold">TILT INTERACTIVE</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
