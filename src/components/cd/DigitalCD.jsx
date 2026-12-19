import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Glossy Black Optical Compact Disc component with realistic anisotropic shading.
 * Key realism detail: the grooved obsidian substrate spins while the
 * overhead specular bowtie reflection stays fixed in light space.
 */
export default function DigitalCD({
  project,
  size = 172,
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
  const accentColor = project?.accent || project?.color || '#C98265';
  const reduceMotion = useReducedMotion();
  const canPointerDrag =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  const discMask = 'radial-gradient(circle at center, transparent 0%, transparent 11%, #000 11.6%, #000 100%)';

  return (
    <motion.div
      layoutId={layoutId}
      drag={isDraggable && canPointerDrag}
      dragSnapToOrigin
      whileDrag={{
        scale: 1.07,
        rotate: 6,
        zIndex: 40,
        cursor: 'grabbing',
        filter: 'drop-shadow(0 24px 32px rgba(0, 0, 0, 0.7))',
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
          ? 'drop-shadow(0 16px 26px rgba(0, 0, 0, 0.65))'
          : 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.58))',
        ...style,
      }}
      aria-hidden="true"
    >
      {/* True circular black optical disc with transparent center hole */}
      <div
        className="relative h-full w-full overflow-hidden rounded-full"
        style={{
          maskImage: discMask,
          WebkitMaskImage: discMask,
        }}
      >
        {/* LAYER 1: SPINNING OBSIDIAN BLACK SUBSTRATE + MICRO-GROOVES */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            animation: isSpinning && !reduceMotion ? 'spin 2.2s linear infinite' : 'none',
            willChange: isSpinning ? 'transform' : 'auto',
            background:
              'radial-gradient(circle at 50% 50%, #1c1f1e 0%, #0b0d0c 26%, #141716 48%, #070808 70%, #191d1b 88%, #060707 100%)',
          }}
        >
          {/* Fine concentric optical data grooves */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full opacity-55"
            style={{
              background:
                'repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,0.09) 0px, rgba(0,0,0,0.45) 1px, transparent 2.4px)',
            }}
          />

          {/* Subtle machined index arc so rotation reads cleanly on black */}
          <div
            className="pointer-events-none absolute inset-[8%] rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(255,255,255,0.08) 0deg, transparent 28deg, transparent 175deg, rgba(255,255,255,0.06) 202deg, transparent 235deg)',
            }}
          />

          {/* Ultra-subtle accent hairline ring on the dark label */}
          <div
            className="pointer-events-none absolute inset-[29%] rounded-full"
            style={{
              border: `1px solid ${accentColor}66`,
              boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)',
            }}
          />
        </div>

        {/* LAYER 2: STATIONARY OVERHEAD ANISOTROPIC BOWTIE SPECULAR SHADING */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full opacity-90"
          style={{
            background:
              'conic-gradient(from 32deg, transparent 0deg, rgba(255,255,255,0.04) 10deg, rgba(230,238,242,0.34) 28deg, rgba(165,205,220,0.16) 44deg, rgba(255,255,255,0.04) 68deg, transparent 105deg, transparent 180deg, rgba(255,255,255,0.03) 192deg, rgba(225,232,238,0.28) 210deg, rgba(195,180,210,0.12) 226deg, rgba(255,255,255,0.03) 252deg, transparent 290deg)',
          }}
        />

        {/* Directional 3D spherical lighting falloff */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 26% 22%, rgba(255,255,255,0.18) 0%, transparent 40%), radial-gradient(circle at 76% 80%, rgba(0,0,0,0.68) 0%, transparent 52%)',
          }}
        />

        {/* Inner dark-chrome clamping mirror band */}
        <div
          className="pointer-events-none absolute inset-[33%] rounded-full"
          style={{
            background:
              'radial-gradient(circle at 42% 38%, #5b615e 0%, #1d211f 42%, #3d423f 72%, #0a0c0b 100%)',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.22), 0 0 0 1px rgba(0,0,0,0.75)',
          }}
        />

        {/* Inner frosted polycarbonate clamping rim around hole */}
        <div
          className="pointer-events-none absolute inset-[37.5%] rounded-full border border-white/25"
          style={{
            background: 'rgba(20, 24, 22, 0.72)',
            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.7)',
          }}
        />

        {/* Crisp outer smoked-polycarbonate edge rim */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.22), inset 0 0 6px rgba(0,0,0,0.85)',
          }}
        />
      </div>
    </motion.div>
  );
}
