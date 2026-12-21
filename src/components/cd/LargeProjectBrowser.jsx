import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Project showcase browser rendered inside the project modal.
 * Minimal layout: header (title + actions) -> full-bleed preview -> tech stack strip -> prev/next footer.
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
  const accent = project.accent || project.color || 'var(--accent)';
  const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
  const numericIndex = String(currentIndex + 1).padStart(2, '0');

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
      className="flex h-full w-full flex-col overflow-hidden bg-[var(--bg-surface)]"
    >
      {/* Header Bar */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 sm:px-5 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span
            className="h-5 w-1 shrink-0 rounded-full"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
          <span className="shrink-0 font-mono text-[10px] font-bold text-[var(--accent)]">
            {project.num || numericIndex}
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="project-preview-title"
              className="truncate font-display text-sm font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-base"
            >
              {project.title}
            </h2>
            {project.type && (
              <p className="mt-0.5 hidden truncate font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--text-muted)] sm:block">
                {project.type}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {project.liveUrl && (
            <button
              type="button"
              onClick={toggleViewMode}
              aria-label={`Switch to ${isLive ? 'screenshot' : 'live'} preview`}
              className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:py-1 sm:text-[9px]"
            >
              {isLive ? 'Image' : 'Live'}
            </button>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] sm:py-1 sm:text-[9px]"
            >
              Source ↗
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md border border-[var(--accent)] bg-[var(--accent)] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase text-white transition-opacity hover:opacity-90 sm:py-1 sm:text-[9px]"
            >
              Open ↗
            </a>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project preview"
              className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              ✕
            </button>
          )}
        </div>
      </header>

      {/* Full-bleed Preview */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[var(--bg-primary)]">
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
              className="flex h-full w-full items-center justify-center p-3 sm:p-5"
            >
              {project.image ? (
                <img
                  src={project.image}
                  alt={`${project.title} project preview`}
                  className="max-h-full max-w-full rounded-lg border border-[var(--border-primary)] object-contain shadow-lg"
                />
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  No preview available
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Viewport status chip */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-20 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: isLive ? '#4ADE80' : accent }}
          />
          {isLive ? 'Live preview' : 'Screenshot'}
        </div>
      </div>

      {/* Tech Stack Strip */}
      {tags.length > 0 && (
        <div className="flex shrink-0 items-center gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 sm:px-5">
          <span className="shrink-0 font-mono text-[8px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Stack
          </span>
          <span className="h-3.5 w-px shrink-0 bg-[var(--border-primary)]" aria-hidden="true" />
          <ul
            aria-label="Tech stack"
            className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto"
          >
            {tags.map((tag) => (
              <li
                key={tag}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-wider text-[var(--text-primary)]"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                {tag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer — Navigation Only */}
      <footer className="flex shrink-0 items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2.5 font-mono text-[9px] sm:py-2">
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
