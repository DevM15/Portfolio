import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export default function LargeProjectBrowser({
  project,
  onPrev = () => {},
  onNext = () => {},
  currentIndex = 0,
  totalProjects = 12,
}) {
  const [viewMode, setViewMode] = useState(project?.liveUrl ? 'live' : 'screenshot');
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeError, setIframeError] = useState(false);
  const reduceMotion = useReducedMotion();

  if (!project) return null;

  const toggleViewMode = () => {
    setViewMode((mode) => mode === 'live' ? 'screenshot' : 'live');
    setIframeError(false);
  };
  const toolbarButtonClass = 'rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[9px] font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]';

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.99 }}
      transition={{ duration: reduceMotion ? 0 : 0.24 }}
      className="relative flex h-full w-full select-none flex-col overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] shadow-xl"
    >
      <div className="z-20 flex shrink-0 flex-wrap items-center gap-2 border-b border-[var(--border-primary)] bg-[var(--bg-surface-elevated)] px-3 py-2.5 sm:px-4">
        <span className="shrink-0 font-mono text-[9px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          {viewMode === 'live' && !iframeError ? 'Live preview' : 'Project image'}
        </span>
        <div className="flex min-w-[120px] flex-1 items-center gap-2 overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1.5 font-mono text-[9px] text-[var(--text-secondary)]">
          <span className="shrink-0 text-[var(--accent)]">WEB</span>
          <span className="truncate text-[var(--text-primary)]">
            {project.liveUrl || project.githubUrl || `github.com/DevM15/${project.id}`}
          </span>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {project.liveUrl && (
            <button
              type="button"
              onClick={toggleViewMode}
              aria-label={`Switch to ${viewMode === 'live' && !iframeError ? 'screenshot' : 'live'} preview`}
              className={toolbarButtonClass}
            >
              {viewMode === 'live' && !iframeError ? 'SCREENSHOT' : 'LIVE'}
            </button>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${toolbarButtonClass} bg-[var(--accent)] text-white hover:opacity-90`}
            >
              Open ↗
            </a>
          )}
        </div>
      </div>

      <div className="relative flex w-full flex-1 items-center justify-center overflow-hidden bg-[var(--bg-primary)]">
        <AnimatePresence mode="wait">
          {viewMode === 'live' && project.liveUrl && !iframeError ? (
            <motion.div
              key={`live-${project.id}`}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="relative h-full w-full"
            >
              {iframeLoading && (
                <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--bg-surface)]">
                  <div className={`h-8 w-8 rounded-full border-2 border-[var(--accent)] border-t-transparent ${reduceMotion ? '' : 'animate-spin'}`} />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    Loading project preview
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
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="relative flex h-full w-full flex-col items-center justify-center overflow-y-auto p-4"
            >
              {project.image ? (
                <img
                  src={project.image}
                  alt={`${project.title} project preview`}
                  className="max-h-full max-w-full rounded-lg border border-[var(--border-primary)] object-contain shadow-xl"
                />
              ) : (
                <div className="max-w-md rounded-xl border border-dashed border-[var(--border-primary)] p-8 text-center">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">{project.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{project.description}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--border-primary)] bg-[var(--bg-surface-elevated)] px-3 py-2.5 font-mono text-[9px] sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-semibold text-[var(--accent)]">{project.num}</span>
          <span className="max-w-[35vw] truncate font-display text-xs font-bold uppercase text-[var(--text-primary)] sm:max-w-none">
            {project.title}
          </span>
          <span className="hidden text-[var(--text-secondary)] sm:inline">{project.category}</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              SOURCE ↗
            </a>
          )}
          <div className="flex items-center gap-1 text-[var(--text-secondary)]">
            <button type="button" onClick={onPrev} aria-label="Previous project" className="rounded px-1 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
              PREV
            </button>
            <span className="text-[var(--text-primary)]">{currentIndex + 1}/{totalProjects}</span>
            <button type="button" onClick={onNext} aria-label="Next project" className="rounded px-1 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
              NEXT
            </button>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}
