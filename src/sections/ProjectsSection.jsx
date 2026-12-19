import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { createPortal } from 'react-dom';
import DigitalCD from '../components/cd/DigitalCD';
import CDPlayer3D from '../components/cd/CDPlayer3D';
import LargeProjectBrowser from '../components/cd/LargeProjectBrowser';

const GITHUB_REPOS_URL = 'https://api.github.com/users/DevM15/repos?type=owner&sort=pushed&per_page=100';
const EXCLUDED_REPO_NAMES = new Set(['daily-digest-n8n', 'portfolio', 'digitplusit']);

function repoNameFromUrl(url = '') {
  return url.split('/').filter(Boolean).pop()?.toLowerCase() || '';
}

function mergeGitHubProjects(repositories, curatedProjects) {
  const curatedByName = new Map(
    curatedProjects.map((project) => [repoNameFromUrl(project.githubUrl), project]),
  );
  const publicProjects = repositories
    .filter((repo) => !repo.private && !repo.fork && !repo.archived && !EXCLUDED_REPO_NAMES.has(repo.name.toLowerCase()))
    .map((repo) => {
      const curated = curatedByName.get(repo.name.toLowerCase());
      const remoteTags = [...new Set([repo.language, ...(repo.topics || [])].filter(Boolean))]
        .map((tag) => tag.toUpperCase());
      const createdYear = repo.created_at?.slice(0, 4);

      return {
        ...curated,
        id: curated?.id || String(repo.id),
        title: curated?.title || repo.name.replace(/[-_]/g, ' '),
        description: curated?.description || repo.description || `${repo.name} GitHub repository.`,
        year: createdYear || curated?.year,
        category: curated?.category || remoteTags[0] || 'PROJECT',
        image: curated?.image || `https://opengraph.githubassets.com/1/${repo.full_name}`,
        liveUrl: repo.homepage?.trim() || curated?.liveUrl || null,
        githubUrl: repo.html_url,
        tags: curated?.tags?.length ? curated.tags : remoteTags,
        color: curated?.color || '#64756C',
        accent: curated?.accent || '#788477',
      };
    });

  const remoteByName = new Map(
    publicProjects.map((project) => [repoNameFromUrl(project.githubUrl), project]),
  );
  const orderedCurated = curatedProjects
    .map((project) => remoteByName.get(repoNameFromUrl(project.githubUrl)))
    .filter(Boolean);
  const curatedNames = new Set(curatedByName.keys());
  const additionalProjects = publicProjects.filter(
    (project) => !curatedNames.has(repoNameFromUrl(project.githubUrl)),
  );

  return [...orderedCurated, ...additionalProjects].map((project, index) => ({
    ...project,
    num: String(index + 1).padStart(2, '0'),
  }));
}

function DiscTile({
  project,
  index = 0,
  isLast = false,
  compact = false,
  isExpanded = false,
  isBeingDragged = false,
  onHoverStart = () => {},
  onHoverEnd = () => {},
  onSelect,
  onDrag,
  onPointerHoldStart = () => {},
}) {
  const dragged = useRef(false);
  const reduceMotion = useReducedMotion();
  const accentColor = project?.accent || project?.color || '#C98265';

  const handleClick = (event) => {
    if (dragged.current) {
      event.preventDefault();
      event.stopPropagation();
      dragged.current = false;
      return;
    }
    onSelect(project, event);
  };

  const handleDragEnd = (event, info) => {
    onDrag('end', project, info);
    window.setTimeout(() => {
      dragged.current = false;
    }, 0);
  };

  const handleMouseDown = (event) => {
    if (compact || event.button !== 0) return;
    onPointerHoldStart(project, event);
  };

  if (compact) {
    return (
      <motion.button
        type="button"
        onClick={handleClick}
        whileHover={reduceMotion ? undefined : { x: 4 }}
        whileTap={reduceMotion ? undefined : { scale: 0.99 }}
        className="group relative flex w-full items-center gap-2.5 overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        aria-label={`Load ${project.title}`}
        data-cursor="pointer"
      >
        <span
          aria-hidden="true"
          className="h-5 w-1 shrink-0 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
        <span className="shrink-0 font-mono text-[9px] font-bold text-[var(--text-muted)]">
          {project.num || '01'}
        </span>
        <span className="min-w-0 flex-1 truncate font-display text-[11px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
          {project.title}
        </span>
        <DigitalCD
          project={project}
          size={26}
          isDraggable
          onDragStart={() => {
            dragged.current = true;
            onDrag('start');
          }}
          onDrag={(event, info) => onDrag('move', project, info)}
          onDragEnd={handleDragEnd}
          className="shrink-0 transition-transform duration-300 group-hover:rotate-45"
        />
      </motion.button>
    );
  }

  // Every other card stays 100% still — hovered card lifts slightly upward!
  const liftY = isExpanded && !isBeingDragged ? -28 : 0;

  return (
    <motion.div
      onMouseDown={handleMouseDown}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      initial={false}
      animate={
        reduceMotion
          ? { y: liftY }
          : {
              y: liftY,
              rotateX: -16,
            }
      }
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{
        transformOrigin: '50% 0%',
        transformStyle: 'preserve-3d',
        marginTop: index === 0 ? 0 : -190,
        marginBottom: isLast ? -186 : 0,
        zIndex: index + 1,
      }}
      className={`group relative h-[232px] w-full shrink-0 select-none overflow-hidden rounded-lg border transition-colors duration-200 ${
        isBeingDragged
          ? 'border-[var(--accent)]/60 bg-[var(--bg-primary)] opacity-70 cursor-grabbing'
          : isExpanded
            ? 'border-[var(--accent)] bg-[var(--bg-surface-elevated)] shadow-[0_18px_32px_-12px_rgba(0,0,0,0.45)] cursor-grab'
            : 'border-[var(--border-primary)] bg-[var(--bg-surface)] shadow-[0_-4px_10px_rgba(0,0,0,0.18)] hover:border-[var(--accent)]/60 cursor-grab'
      }`}
    >
      {/* Top Spine Strip (always visible when stacked inside the crate) */}
      <button
        type="button"
        onClick={handleClick}
        onFocus={onHoverStart}
        aria-label={`Load ${project.title}`}
        data-cursor="pointer"
        className={`flex h-[44px] w-full items-center gap-3 rounded-t-lg border-b border-[var(--border-subtle)] px-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] ${
          isExpanded
            ? 'bg-[var(--bg-surface-elevated)]'
            : 'bg-[var(--bg-surface)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="h-5 w-1.5 shrink-0 rounded-[2px]"
          style={{ backgroundColor: accentColor }}
        />
        <span
          className={`w-7 shrink-0 font-mono text-[10px] font-bold tracking-wider transition-colors ${
            isExpanded ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
          }`}
        >
          {project.num || '01'}
        </span>
        <span
          className={`min-w-0 flex-1 truncate font-display text-[12px] font-semibold tracking-tight transition-colors ${
            isExpanded ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)]/90'
          }`}
        >
          {project.title}
        </span>
      </button>

      {/* Interior Disc Pocket — larger glossy black optical disc */}
      <div
        onClick={handleClick}
        className="relative flex h-[186px] w-full cursor-pointer items-center justify-center rounded-b-lg bg-[var(--bg-primary)] shadow-[inset_0_8px_20px_rgba(0,0,0,0.32)]"
      >
        {/* Subtle circular disc seat */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-[176px] w-[176px] rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/40"
        />

        {/* Disc stays seated here unless pulled into hand */}
        <div
          className="relative z-10 transition-opacity duration-150"
          style={{
            opacity: isBeingDragged ? 0.15 : 1,
            pointerEvents: isExpanded || isLast ? 'auto' : 'none',
          }}
        >
          <DigitalCD
            project={project}
            size={172}
            isDraggable={false}
            isSpinning={isExpanded && !isBeingDragged}
            onDragStart={() => {
              dragged.current = true;
              onDrag('start');
            }}
            onDrag={(event, info) => onDrag('move', project, info)}
            onDragEnd={handleDragEnd}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function ProjectsSection({ projects = [] }) {
  const [githubProjects, setGithubProjects] = useState(projects);
  const [githubStatus, setGithubStatus] = useState('loading');
  const [githubError, setGithubError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [hoveredProjectId, setHoveredProjectId] = useState(null);
  const [heldDisc, setHeldDisc] = useState(null); // { project, x, y }
  const [flyingDisc, setFlyingDisc] = useState(null); // { project, fromX, fromY, toX, toY }
  const [trayProject, setTrayProject] = useState(null);
  const [isTrayOpen, setIsTrayOpen] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const holdOriginRef = useRef(null);
  const loadTimerRef = useRef(null);
  const playerRef = useRef(null);
  const getTrayTargetRef = useRef(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const libraryHeadingRef = useRef(null);
  const restoreFocusOnClose = useRef(false);
  const reduceMotion = useReducedMotion();
  const [isDesktopCrate, setIsDesktopCrate] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (event) => setIsDesktopCrate(event.matches);
    setIsDesktopCrate(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function syncPublicRepositories() {
      setGithubStatus('loading');
      try {
        const response = await fetch(GITHUB_REPOS_URL, {
          headers: { Accept: 'application/vnd.github+json' },
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`GitHub returned ${response.status}`);
        }

        const repositories = await response.json();
        if (!Array.isArray(repositories)) {
          throw new Error('GitHub returned an invalid repository list');
        }

        if (active) {
          setGithubProjects(mergeGitHubProjects(repositories, projects));
          setGithubError('');
          setGithubStatus('success');
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        console.error('Unable to sync public GitHub repositories.', error);
        if (active) {
          setGithubProjects(projects);
          setGithubError('GitHub is unavailable. Showing saved project details instead.');
          setGithubStatus('error');
        }
      }
    }

    syncPublicRepositories();
    return () => {
      active = false;
      controller.abort();
    };
  }, [projects, retryCount]);

  const currentProject = useMemo(
    () => githubProjects.find((project) => project.id === selectedProjectId) || null,
    [githubProjects, selectedProjectId],
  );
  const currentIndex = currentProject
    ? githubProjects.findIndex((project) => project.id === currentProject.id)
    : -1;
  const availableProjects = useMemo(
    () => githubProjects.filter((project) => project.id !== currentProject?.id),
    [currentProject, githubProjects],
  );

  const loadProject = useCallback((project, sourceEvent = null) => {
    restoreFocusOnClose.current = false;
    setIsDropTarget(false);

    // Clear any pending load timers
    if (loadTimerRef.current) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }

    // If modal is already open, no source element, or reduced motion is on -> load directly
    const playerBounds = playerRef.current?.getBoundingClientRect();
    const hasOrigin = sourceEvent?.currentTarget && playerBounds && playerBounds.width > 0;
    if (selectedProjectId || !hasOrigin || reduceMotion) {
      setTrayProject(project);
      setIsTrayOpen(false);
      setSelectedProjectId(project.id);
      setIsPlaying(true);
      return;
    }

    // Animate disc flying from clicked card -> 3D player open tray -> slide tray shut -> open modal
    const srcRect = sourceEvent.currentTarget.getBoundingClientRect();
    const fromX = srcRect.left + srcRect.width * 0.5;
    const fromY = srcRect.top + srcRect.height * 0.5;
    // Use exact Three.js camera projection when available; fallback to bounding box center
    const projected = getTrayTargetRef.current?.();
    const toX = projected ? projected.x : playerBounds.left + playerBounds.width * 0.39;
    const toY = projected ? projected.y : playerBounds.top + playerBounds.height * 0.72;
    const targetScale = projected ? projected.diameter / 156 : 0.85;

    setFlyingDisc({ project, fromX, fromY, toX, toY, targetScale });

    // Land disc on the 3D tray and start closing the tray
    loadTimerRef.current = window.setTimeout(() => {
      setFlyingDisc(null);
      setTrayProject(project);
      setIsTrayOpen(false);

      // Open preview modal once the tray slides inside the transparent deck
      loadTimerRef.current = window.setTimeout(() => {
        setSelectedProjectId(project.id);
        setIsPlaying(true);
        loadTimerRef.current = null;
      }, 1050);
    }, 950);
  }, [reduceMotion, selectedProjectId]);

  useEffect(() => () => {
    if (loadTimerRef.current) window.clearTimeout(loadTimerRef.current);
  }, []);

  const isPointOverPlayer = useCallback((point) => {
    const bounds = playerRef.current?.getBoundingClientRect();
    return Boolean(
      bounds &&
      point &&
      point.x >= bounds.left &&
      point.x <= bounds.right &&
      point.y >= bounds.top &&
      point.y <= bounds.bottom
    );
  }, []);

  const handleDiscDrag = useCallback((phase, project, info) => {
    if (phase === 'start') {
      setIsDropTarget(false);
      return;
    }

    const overPlayer = isPointOverPlayer(info?.point);
    setIsDropTarget(phase === 'move' && overPlayer);
    if (phase === 'end') {
      if (overPlayer && project) loadProject(project);
      setIsDropTarget(false);
    }
  }, [isPointOverPlayer, loadProject]);

  // "Hold card -> disc in hand" floating drag portal
  const handlePointerHoldStart = useCallback((project, event) => {
    holdOriginRef.current = { project, startX: event.clientX, startY: event.clientY, active: false };
  }, []);

  useEffect(() => {
    const onMove = (event) => {
      const origin = holdOriginRef.current;
      if (!origin) return;
      const dist = Math.hypot(event.clientX - origin.startX, event.clientY - origin.startY);
      if (!origin.active && dist > 6) {
        origin.active = true;
      }
      if (origin.active) {
        const point = { x: event.clientX, y: event.clientY };
        setHeldDisc({ project: origin.project, x: point.x, y: point.y });
        setIsDropTarget(isPointOverPlayer(point));
      }
    };

    const onUp = (event) => {
      const origin = holdOriginRef.current;
      holdOriginRef.current = null;
      if (!origin) return;
      if (origin.active) {
        const overPlayer = isPointOverPlayer({ x: event.clientX, y: event.clientY });
        if (overPlayer) loadProject(origin.project);
        // Prevent the synthetic click from firing right after a drag release outside
        const suppressClick = (e) => {
          e.preventDefault();
          e.stopPropagation();
        };
        window.addEventListener('click', suppressClick, { capture: true, once: true });
        window.setTimeout(() => {
          window.removeEventListener('click', suppressClick, { capture: true });
        }, 50);
      }
      setHeldDisc(null);
      setIsDropTarget(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isPointOverPlayer, loadProject]);

  const handleEject = useCallback(() => {
    if (loadTimerRef.current) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    restoreFocusOnClose.current = true;
    setSelectedProjectId(null);
    setTrayProject(null);
    setFlyingDisc(null);
    setIsTrayOpen(true);
    setIsPlaying(false);
    setIsDropTarget(false);
  }, []);

  const handleStep = useCallback((direction) => {
    if (!currentProject || githubProjects.length < 2) return;
    const nextIndex = (currentIndex + direction + githubProjects.length) % githubProjects.length;
    loadProject(githubProjects[nextIndex]);
  }, [currentIndex, currentProject, githubProjects, loadProject]);

  useEffect(() => {
    if (!currentProject) {
      if (restoreFocusOnClose.current) {
        libraryHeadingRef.current?.focus();
        restoreFocusOnClose.current = false;
      }
      return undefined;
    }

    closeButtonRef.current?.focus();

    const handleDialogTab = (event) => {
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleDialogTab);
    return () => {
      window.removeEventListener('keydown', handleDialogTab);
    };
  }, [currentProject]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && currentProject) {
        handleEject();
        return;
      }

      const target = event.target;
      const isTyping = target instanceof HTMLElement && (
        target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)
      );
      if (isTyping) return;

      if (event.key === 'ArrowRight' && currentProject) {
        handleStep(1);
      } else if (event.key === 'ArrowLeft' && currentProject) {
        handleStep(-1);
      } else if (event.key === ' ' && currentProject) {
        event.preventDefault();
        setIsPlaying((playing) => !playing);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentProject, handleEject, handleStep]);

  // Mobile/tablet: portal the preview to <body> so `fixed` resolves against the viewport
  // (the console box uses backdrop-blur, which otherwise traps fixed descendants inside it).
  const previewScreen = (
    <AnimatePresence initial={false}>
      {currentProject && (
        <motion.section
          ref={dialogRef}
          key="center-screen"
          role="dialog"
          aria-modal="true"
          aria-label={currentProject.title}
          aria-labelledby="project-preview-title"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : isDesktopCrate
                ? { opacity: 0, flexGrow: 0, width: 0, scale: 0.96 }
                : { opacity: 0, y: 16, scale: 0.98 }
          }
          animate={
            reduceMotion
              ? { opacity: 1 }
              : isDesktopCrate
                ? { opacity: 1, flexGrow: 1, width: 'auto', scale: 1 }
                : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            reduceMotion
              ? { opacity: 0 }
              : isDesktopCrate
                ? { opacity: 0, flexGrow: 0, width: 0, scale: 0.96 }
                : { opacity: 0, y: 16, scale: 0.98 }
          }
          transition={{ duration: reduceMotion ? 0 : 0.48, ease: [0.22, 1, 0.36, 1] }}
          className={
            isDesktopCrate
              ? 'flex flex-col overflow-hidden rounded-xl shadow-2xl min-h-[420px] min-w-0 max-h-[calc(100dvh-152px)] h-[calc(100dvh-152px)] flex-1'
              : 'fixed inset-x-2 top-[68px] bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] z-50 flex flex-col overflow-hidden rounded-xl shadow-2xl'
          }
        >
          <LargeProjectBrowser
            key={currentProject.id}
            project={currentProject}
            onPrev={() => handleStep(-1)}
            onNext={() => handleStep(1)}
            onClose={handleEject}
            currentIndex={currentIndex}
            totalProjects={githubProjects.length}
          />
        </motion.section>
      )}
    </AnimatePresence>
  );

  return (
    <section className="relative mx-auto flex h-full min-h-0 w-full max-w-[1720px] flex-col items-center justify-start lg:justify-center overflow-y-auto overscroll-contain px-3 py-3 pb-20 sm:px-6 sm:py-4 md:px-10 lg:pb-4 text-[var(--text-primary)]">
      {/* Unified Console Box containing Crate + Smooth Center Preview Screen + 3D CD Player */}
      <div
        className={`flex w-full flex-col items-stretch gap-3 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/95 p-3 shadow-[0_28px_64px_-24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-4 lg:flex-row lg:items-center lg:gap-4 ${
          currentProject ? 'max-w-[1620px]' : 'max-w-7xl md:p-5'
        }`}
      >
        {/* LEFT: Theme-aware CD List (mobile/tablet) + Stacked 3D CD Crate Box (lg+) */}
        <section
          className={`relative flex max-h-[42dvh] lg:max-h-[calc(100dvh-152px)] flex-col overflow-hidden self-center w-full shrink-0 rounded-xl border-[3px] lg:border-[5px] border-[var(--border-primary)] bg-[var(--bg-primary)] p-2 shadow-[inset_0_6px_18px_rgba(0,0,0,0.22)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-3 ${
            currentProject ? 'lg:w-[312px]' : 'lg:w-[54%]'
          }`}
        >
          {/* Screen-reader-only heading kept for Escape focus restore & accessibility */}
          <h2 ref={libraryHeadingRef} tabIndex="-1" className="sr-only focus:outline-none">
            Choose a project
          </h2>
          <span className="sr-only">
            {githubProjects.length} {githubProjects.length === 1 ? 'disc' : 'discs'}
          </span>

          {githubStatus === 'loading' && (
            <p role="status" className="sr-only">
              Syncing public GitHub repositories...
            </p>
          )}
          {githubError && (
            <div role="alert" className="relative z-10 mb-2 flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#202622] px-3 py-2">
              <p className="text-xs text-[#E8E5DC]">{githubError}</p>
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="shrink-0 font-mono text-[9px] uppercase text-[var(--accent)] underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                Retry
              </button>
            </div>
          )}

          {githubProjects.length ? (
            isDesktopCrate ? (
              /* 3D Overlapping CD Crate on desktop (lg+) */
              <div
                onMouseLeave={() => setHoveredProjectId(null)}
                style={{ perspective: '1100px' }}
                className="no-scrollbar relative z-10 flex flex-1 flex-col overflow-hidden px-1.5 pt-2 pb-2"
              >
                {availableProjects.map((project, idx) => (
                  <DiscTile
                    key={project.id}
                    index={idx}
                    isLast={idx === availableProjects.length - 1}
                    project={project}
                    isExpanded={hoveredProjectId === project.id}
                    isBeingDragged={heldDisc?.project?.id === project.id}
                    onHoverStart={() => setHoveredProjectId(project.id)}
                    onHoverEnd={() => setHoveredProjectId((cur) => (cur === project.id ? null : cur))}
                    onSelect={loadProject}
                    onDrag={handleDiscDrag}
                    onPointerHoldStart={handlePointerHoldStart}
                  />
                ))}
              </div>
            ) : (
              /* Compact scrollable disc list on phones & portrait tablets */
              <div className="relative z-10 flex flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain pr-0.5">
                {availableProjects.map((project, idx) => (
                  <DiscTile
                    key={`compact-${project.id}`}
                    index={idx}
                    compact
                    project={project}
                    onSelect={loadProject}
                    onDrag={handleDiscDrag}
                  />
                ))}
              </div>
            )
          ) : (
            <p className="relative z-10 flex flex-1 items-center justify-center px-4 text-center text-sm text-[#A2ADA0]">
              {githubStatus === 'loading'
                ? 'Loading your public projects...'
                : 'No public, non-fork projects were found on GitHub.'}
            </p>
          )}
        </section>

        {/* CENTER: Smoothly expanding Project Preview Screen (inline on desktop, full-viewport portal on mobile) */}
        {isDesktopCrate ? previewScreen : createPortal(previewScreen, document.body)}

        {/* RIGHT: Fixed Top-Down 3D Optical Player (perfectly centered) */}
        <div
          className={`flex shrink-0 items-center justify-center self-center transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            currentProject ? 'lg:w-[290px]' : 'lg:flex-1'
          }`}
        >
          <CDPlayer3D
            playerRef={playerRef}
            getTrayTargetRef={getTrayTargetRef}
            loadedProject={currentProject || trayProject}
            totalDiscs={githubProjects.length}
            isPlaying={currentProject ? isPlaying : Boolean(trayProject) && !isTrayOpen}
            isTrayOpen={currentProject ? false : isTrayOpen}
            onTogglePlay={() => setIsPlaying((playing) => !playing)}
            onNext={() => handleStep(1)}
            onPrev={() => handleStep(-1)}
            onEject={handleEject}
            isDropTarget={isDropTarget}
            compact={Boolean(currentProject)}
          />
        </div>
      </div>

      {/* Flying Disc Animation (click card -> lands on 3D tray -> slides in) */}
      {flyingDisc && createPortal(
        <motion.div
          aria-hidden="true"
          initial={{
            left: flyingDisc.fromX,
            top: flyingDisc.fromY,
            x: '-50%',
            y: '-50%',
            scale: 1,
            opacity: 1,
          }}
          animate={{
            left: flyingDisc.toX,
            top: flyingDisc.toY,
            x: '-50%',
            y: '-50%',
            scale: flyingDisc.targetScale || 0.85,
            opacity: 1,
          }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            zIndex: 9999,
            pointerEvents: 'none',
          }}
        >
          <DigitalCD
            project={flyingDisc.project}
            size={156}
            isDraggable={false}
            isSpinning
            isSelected
          />
        </motion.div>,
        document.body,
      )}

      {/* Floating "Disc in Hand" Portal — never clipped by any container */}
      {heldDisc && createPortal(
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: heldDisc.x,
            top: heldDisc.y,
            transform: 'translate(-50%, -50%)',
            zIndex: 9999,
            pointerEvents: 'none',
          }}
        >
          <DigitalCD
            project={heldDisc.project}
            size={156}
            isDraggable={false}
            isSpinning
            isSelected
          />
        </div>,
        document.body,
      )}

      {/* Center screen is rendered inline between Crate and Player above */}
    </section>
  );
}
