import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Minimal architectural project preview screen built from scratch.
 * - Single clean header with ONE project title & compact view/link actions
 * - No redundant Close button (eject from the 3D player or press Escape)
 * - Full-height live preview / screenshot viewport
 * - Minimal footer with PREV / index / NEXT navigation only
 */
export default function LargeProjectBrowser({
  project,
  onPrev = () => {},
  onNext = () => {},
  onClose = null,
  currentIndex = 0,
  totalProjects = 12,
}) {
  const [viewMode, setViewMode] = useState(project?.liveUrl ? 'live' : 'screenshot');
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeError, setIframeError] = useState(false);
  const reduceMotion = useReducedMotion();

  if (!project) return null;

  const isLive = viewMode === 'live' && Boolean(project.liveUrl) && !iframeError;

  const toggleViewMode = () => {
    setViewMode((mode) => (mode === 'live' ? 'screenshot' : 'live'));
    setIframeError(false);
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)]"
    >
      {/* Single Clean Header Bar — ONE project title */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="h-4 w-1 shrink-0 rounded-full"
            style={{ backgroundColor: project.accent || project.color || 'var(--accent)' }}
            aria-hidden="true"
          />
          <span className="shrink-0 font-mono text-[10px] font-bold text-[var(--accent)]">
            {project.num || String(currentIndex + 1).padStart(2, '0')}
          </span>
          <h2
            id="project-preview-title"
            className="truncate font-display text-sm font-bold tracking-tight text-[var(--text-primary)] sm:text-base"
          >
            {project.title}
          </h2>
          {project.year && (
            <span className="hidden shrink-0 font-mono text-[9px] text-[var(--text-muted)] sm:inline">
              {project.year}
            </span>
          )}
        </div>

        <div className="ml-auto flex shrink-0 flex-wrap items-center gap-1.5">
          {project.liveUrl && (
            <button
              type="button"
              onClick={toggleViewMode}
              aria-label={`Switch to ${isLive ? 'screenshot' : 'live'} preview`}
              className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-2.5 py-1.5 sm:py-1 font-mono text-[10px] sm:text-[9px] font-semibold uppercase text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {isLive ? 'Image' : 'Live'}
            </button>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-2.5 py-1.5 sm:py-1 font-mono text-[10px] sm:text-[9px] font-semibold uppercase text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Source ↗
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-[var(--accent)] bg-[var(--accent)] px-2.5 py-1.5 sm:py-1 font-mono text-[10px] sm:text-[9px] font-semibold uppercase text-white transition-opacity hover:opacity-90"
            >
              Open ↗
            </a>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project preview"
              className="lg:hidden rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </header>

      {/* Main Viewport */}
      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden bg-[var(--bg-primary)]">
        <AnimatePresence mode="wait">
          {isLive ? (
            <motion.div
              key={`live-${project.id}`}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.22 }}
              className="relative h-full w-full"
            >
              {iframeLoading && (
                <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[var(--bg-surface)]">
                  <div className={`h-7 w-7 rounded-full border-2 border-[var(--accent)] border-t-transparent ${reduceMotion ? '' : 'animate-spin'}`} />
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                    Loading preview
                  </span>
                </div>
              )}
              <iframe
                src={project.liveUrl}
                title={`${project.title} live preview`}
                onLoad={() => setIframeLoading(false)}
                onError={() => {
                  setIframeError(true);
                  setViewMode('screenshot');
                }}
                className="h-full w-full border-0 bg-white"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                loading="lazy"
              />
            </motion.div>
          ) : (
            <motion.div
              key={`screenshot-${project.id}`}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.22 }}
              className="flex h-full w-full flex-col items-center justify-center gap-4 overflow-y-auto p-5"
            >
              {project.image && (
                <img
                  src={project.image}
                  alt={`${project.title} project preview`}
                  className="max-h-[72%] max-w-full rounded-lg border border-[var(--border-primary)] object-contain shadow-lg"
                />
              )}
              {project.description && (
                <p className="max-w-xl text-center text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {project.description}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal Footer — Navigation Only (no duplicate project title) */}
      <footer className="flex shrink-0 items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2 font-mono text-[9px]">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous project"
          className="rounded px-2 py-0.5 uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          ← Prev
        </button>
        <span className="tracking-widest text-[var(--text-primary)]">
          {currentIndex + 1} / {totalProjects}
        </span>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next project"
          className="rounded px-2 py-0.5 uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Next →
        </button>
      </footer>
    </motion.div>
  );
}
