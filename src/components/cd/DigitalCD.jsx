import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function DigitalCD({
  project,
  size = 180,
  isSpinning = false,
  isSelected = false,
  isDraggable = true,
  onDragStart = () => {},
  onDrag = () => {},
  onDragEnd = () => {},
  layoutId = null,
  className = '',
  style = {},
}) {
  const accentColor = project?.accent || project?.color || '#98745F';
  const labelSize = Math.round(size * 0.72);
  const hubSize = Math.max(19, Math.round(size * 0.18));
  const reduceMotion = useReducedMotion();
  const canPointerDrag = typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  return (
    <motion.div
      layoutId={layoutId}
      drag={isDraggable && canPointerDrag}
      dragSnapToOrigin
      whileDrag={{
        scale: 1.08,
        rotate: 5,
        zIndex: 20,
        cursor: 'grabbing',
        filter: 'drop-shadow(0 16px 22px rgba(30, 25, 20, 0.3))',
      }}
      onDragStart={onDragStart}
      onDrag={onDrag}
      onDragEnd={onDragEnd}
      data-cursor={isDraggable ? 'drag' : undefined}
      className={`relative flex shrink-0 select-none items-center justify-center rounded-full cursor-grab active:cursor-grabbing ${className}`}
      style={{
        width: size,
        height: size,
        filter: isSelected
          ? 'drop-shadow(0 8px 12px rgba(35, 29, 22, 0.23))'
          : 'drop-shadow(0 5px 8px rgba(35, 29, 22, 0.18))',
        ...style,
      }}
      aria-hidden="true"
    >
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-white/80"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #faf9f5 0%, #e7e5df 58%, #c8c8c2 100%)',
          boxShadow: 'inset 0 0 0 1px rgba(73, 72, 66, 0.16), inset 0 0 16px rgba(54, 53, 48, 0.18)',
          animation: isSpinning && !reduceMotion ? 'spin 3.2s linear infinite' : 'none',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background: 'conic-gradient(from 25deg, transparent 0deg, rgba(255,255,255,.82) 48deg, rgba(181,205,202,.3) 93deg, transparent 135deg, rgba(255,255,255,.55) 210deg, transparent 270deg, rgba(211,192,166,.25) 320deg, transparent 360deg)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-[4%] rounded-full border border-white/60 opacity-80"
          style={{ boxShadow: 'inset 0 0 0 1px rgba(115, 117, 111, 0.12)' }}
        />
        <div
          className="relative flex flex-col justify-between overflow-hidden rounded-full border border-white/50 text-white"
          style={{
            width: labelSize,
            height: labelSize,
            background: `linear-gradient(145deg, ${accentColor} 0%, #242927 100%)`,
            boxShadow: '0 2px 6px rgba(24, 27, 24, 0.24)',
          }}
        >
          {project?.image && (
            <img
              src={project.image}
              alt=""
              draggable="false"
              className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-screen"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/35" />
          <div
            className="absolute inset-x-1 top-[12%] z-[1] truncate text-center font-display font-bold uppercase tracking-tight"
            style={{ fontSize: Math.max(5, Math.round(size * 0.075)) }}
            title={project?.title || 'Untitled'}
          >
            {project?.title || 'Untitled'}
          </div>
          <div className="absolute inset-x-1 bottom-[12%] z-[1] truncate text-center font-mono uppercase tracking-[0.12em] opacity-80"
            style={{ fontSize: Math.max(4, Math.round(size * 0.04)) }}
          >
            {project?.category || 'PORTFOLIO'}
          </div>
        </div>

        <div
          className="absolute flex items-center justify-center rounded-full border border-white/80"
          style={{
            width: hubSize,
            height: hubSize,
            background: 'radial-gradient(circle at 40% 35%, rgba(255,255,255,.96), rgba(207,209,204,.78) 58%, rgba(140,145,140,.62))',
            boxShadow: '0 1px 5px rgba(30,32,28,.26), inset 0 0 0 1px rgba(70,73,68,.22)',
          }}
        >
          <span
            className="rounded-full border border-black/25 bg-[var(--bg-primary)]"
            style={{ width: Math.max(8, Math.round(size * 0.07)), height: Math.max(8, Math.round(size * 0.07)) }}
          />
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/35 via-transparent to-white/10" />
      </div>
    </motion.div>
  );
}
