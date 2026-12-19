import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import DigitalCD from './DigitalCD';

export default function DigitalCDPlayer({
  loadedProject = null,
  isPlaying = false,
  onTogglePlay = () => {},
  onNext = () => {},
  onPrev = () => {},
  onEject = () => {},
  isDropTarget = false,
  playerRef,
  compact = false,
}) {
  const cdSize = compact ? 142 : 206;
  const playerName = compact ? 'CD PLAYER' : 'OPTICAL PLAYER';
  const controlClass = 'flex min-h-10 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] font-mono text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <section
      ref={playerRef}
      aria-label="Compact disc player"
      className={`relative w-full overflow-hidden rounded-2xl border p-4 transition-all duration-200 sm:p-5 ${
        compact ? 'max-w-[280px]' : 'max-w-[420px]'
      } ${
        isDropTarget
          ? 'border-[var(--accent)] bg-[var(--bg-surface-elevated)] ring-2 ring-[var(--accent)]/25'
          : 'border-[var(--border-primary)] bg-[var(--bg-surface)]'
      }`}
      style={{
        boxShadow: '0 18px 42px -26px rgba(39, 34, 27, 0.3), inset 0 1px 0 rgba(255,255,255,.62)',
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Optical audio · 01</p>
          <h2 className="mt-1 font-display text-sm font-semibold tracking-tight text-[var(--text-primary)]">{playerName}</h2>
        </div>
        <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-wider text-[var(--text-secondary)]">
          <span className={`h-1.5 w-1.5 rounded-full ${loadedProject ? 'bg-[var(--accent)]' : 'bg-[var(--border-primary)]'}`} />
          {loadedProject ? (isPlaying ? 'Playing' : 'Paused') : 'Empty'}
        </span>
      </div>

      <div
        className={`relative mx-auto flex aspect-square items-center justify-center overflow-hidden rounded-full border transition-colors duration-200 ${
          isDropTarget ? 'border-[var(--accent)]' : 'border-[var(--border-primary)]'
        }`}
        style={{
          width: `min(100%, ${cdSize + 26}px)`,
          background: 'radial-gradient(circle at 50% 42%, #353a36 0%, #232724 58%, #171a18 100%)',
          boxShadow: 'inset 0 3px 14px rgba(0,0,0,.4), inset 0 0 0 7px rgba(255,255,255,.025)',
        }}
      >
        <div className="pointer-events-none absolute inset-[8%] rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute inset-[14%] rounded-full border border-black/40" />
        <AnimatePresence mode="wait">
          {loadedProject ? (
            <motion.div
              key={loadedProject.id}
              initial={{ opacity: 0, scale: 0.88, rotate: -12 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.88, rotate: 12 }}
              transition={{ duration: 0.3 }}
              className="relative z-10"
            >
              <DigitalCD
                project={loadedProject}
                size={cdSize}
                isSpinning={isPlaying}
                isSelected
                isDraggable={false}
              />
            </motion.div>
          ) : (
            <div className="relative z-10 flex flex-col items-center px-5 text-center">
              <div
                className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-white/35 text-xl text-white/75"
                aria-hidden="true"
              >
                +
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/85">
                {isDropTarget ? 'Release to load' : 'Player is empty'}
              </span>
              <span className="mt-1 font-mono text-[7px] uppercase tracking-wide text-white/50">
                Choose a disc or drop it here
              </span>
            </div>
          )}
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/[0.08] via-transparent to-white/[0.02]" />
      </div>

      <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-[var(--text-primary)]">
              {loadedProject?.title || 'No disc loaded'}
            </p>
            <p className="mt-0.5 truncate font-mono text-[8px] uppercase tracking-wider text-[var(--text-muted)]">
              {loadedProject?.category || 'Library ready'}
            </p>
          </div>
          {loadedProject && (
            <span className="shrink-0 font-mono text-[9px] text-[var(--accent)]">
              {loadedProject.num || '01'}
            </span>
          )}
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          <button type="button" onClick={onPrev} disabled={!loadedProject} aria-label="Previous project" className={controlClass}>|◀</button>
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!loadedProject}
            aria-label={isPlaying ? 'Pause project preview' : 'Play project preview'}
            className={`${controlClass} ${isPlaying && loadedProject ? 'border-[var(--accent)] bg-[var(--accent)] text-white hover:text-white' : ''}`}
          >
            {isPlaying && loadedProject ? 'Ⅱ' : '▶'}
          </button>
          <button type="button" onClick={onNext} disabled={!loadedProject} aria-label="Next project" className={controlClass}>▶|</button>
          <button type="button" onClick={onEject} disabled={!loadedProject} aria-label="Eject disc" className={controlClass}>⏏</button>
        </div>
      </div>
    </section>
  );
}
