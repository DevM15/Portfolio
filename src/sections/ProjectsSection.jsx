import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { createPortal } from 'react-dom';
import DigitalCD from '../components/cd/DigitalCD';
import DigitalCDPlayer from '../components/cd/DigitalCDPlayer';
import LargeProjectBrowser from '../components/cd/LargeProjectBrowser';

const GITHUB_REPOS_URL = 'https://api.github.com/users/DevM15/repos?type=owner&sort=pushed&per_page=100';

function repoNameFromUrl(url = '') {
  return url.split('/').filter(Boolean).pop()?.toLowerCase() || '';
}

function mergeGitHubProjects(repositories, curatedProjects) {
  const curatedByName = new Map(
    curatedProjects.map((project) => [repoNameFromUrl(project.githubUrl), project]),
  );
  const publicProjects = repositories
    .filter((repo) => !repo.private && !repo.fork && !repo.archived)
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

function DiscTile({ project, compact = false, onSelect, onDrag }) {
  const dragged = useRef(false);
  const reduceMotion = useReducedMotion();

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

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      className={`group flex rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
        compact ? 'w-full items-center gap-2 p-2 text-left' : 'flex-col items-center p-2 text-center'
      } border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-primary)] hover:bg-[var(--bg-surface-elevated)]`}
      aria-label={`Load ${project.title}`}
      data-cursor="pointer"
    >
      <DigitalCD
        project={project}
        size={compact ? 48 : 74}
        isDraggable
        onDragStart={() => {
          dragged.current = true;
          onDrag('start');
        }}
        onDrag={(event, info) => onDrag('move', project, info)}
        onDragEnd={handleDragEnd}
        className={compact ? 'shrink-0' : ''}
      />
      <span className={`${compact ? 'min-w-0 flex-1' : 'mt-2 w-full'} block`}>
        <span className="flex items-center justify-between gap-2 font-mono text-[8px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
          <span>DISC {project.num || '01'}</span>
          <span>{project.year || ''}</span>
        </span>
        <span className="mt-1 block min-h-[2.4em] line-clamp-2 whitespace-normal break-words font-display text-[11px] font-semibold leading-tight text-[var(--text-primary)] group-hover:text-[var(--accent)]">
          {project.title}
        </span>
        <span className="mt-0.5 block truncate font-mono text-[8px] uppercase tracking-wide text-[var(--text-secondary)]">
          {project.category}
        </span>
      </span>
    </motion.button>
  );
}

export default function ProjectsSection({ projects = [] }) {
  const [githubProjects, setGithubProjects] = useState(projects);
  const [githubStatus, setGithubStatus] = useState('loading');
  const [githubError, setGithubError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const playerRef = useRef(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const libraryHeadingRef = useRef(null);
  const restoreFocusOnClose = useRef(false);
  const reduceMotion = useReducedMotion();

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

  const loadProject = useCallback((project) => {
    restoreFocusOnClose.current = false;
    setSelectedProjectId(project.id);
    setIsPlaying(true);
    setIsDropTarget(false);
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

  const handleEject = useCallback(() => {
    restoreFocusOnClose.current = true;
    setSelectedProjectId(null);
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
    const appRoot = document.getElementById('root');
    const wasRootInert = Boolean(appRoot?.inert);
    const previousBodyOverflow = document.body.style.overflow;
    if (appRoot) appRoot.inert = true;
    document.body.style.overflow = 'hidden';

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
      if (appRoot) appRoot.inert = wasRootInert;
      document.body.style.overflow = previousBodyOverflow;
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

  return (
    <section className="relative mx-auto flex h-full min-h-0 w-full max-w-[1720px] flex-col overflow-y-auto px-3 py-2 text-[var(--text-primary)] sm:px-6 sm:py-4 md:px-10">
      <div
        aria-hidden={Boolean(currentProject)}
        inert={Boolean(currentProject)}
        className="grid min-h-0 flex-1 w-full max-w-7xl grid-cols-1 gap-4 py-2 md:mx-auto md:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.8fr)]"
      >
        <section className="relative flex min-h-[440px] flex-col overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-3 shadow-lg sm:p-5 md:min-h-0">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage: 'radial-gradient(var(--border-primary) 0.7px, transparent 0.7px)',
              backgroundSize: '22px 22px',
            }}
          />
          <header className="relative z-10 flex items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--accent)]">Project library</p>
              <h2
                ref={libraryHeadingRef}
                tabIndex="-1"
                className="mt-1 font-display text-xl font-semibold tracking-tight focus:outline-none sm:text-2xl"
              >
                Choose a project
              </h2>
            </div>
            <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
              {githubProjects.length} {githubProjects.length === 1 ? 'disc' : 'discs'}
            </span>
          </header>

          {githubStatus === 'loading' && (
            <p role="status" className="relative z-10 pt-2 font-mono text-[9px] text-[var(--text-muted)]">
              Syncing public GitHub repositories...
            </p>
          )}
          {githubError && (
            <div role="alert" className="relative z-10 mt-2 flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2">
              <p className="text-xs text-[var(--text-secondary)]">{githubError}</p>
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
            <div className="relative z-10 grid flex-1 content-start grid-cols-2 gap-2 overflow-y-auto py-3 sm:grid-cols-3 sm:gap-2.5 md:grid-cols-4">
              {availableProjects.map((project) => (
                <DiscTile
                  key={project.id}
                  project={project}
                  onSelect={loadProject}
                  onDrag={handleDiscDrag}
                />
              ))}
            </div>
          ) : (
            <p className="relative z-10 flex flex-1 items-center justify-center px-4 text-center text-sm text-[var(--text-secondary)]">
              {githubStatus === 'loading'
                ? 'Loading your public projects...'
                : 'No public, non-fork projects were found on GitHub.'}
            </p>
          )}

          <p className="relative z-10 border-t border-[var(--border-subtle)] pt-3 font-mono text-[9px] text-[var(--text-muted)]">
            Select a disc, or drag it onto the player to preview the project.
          </p>
        </section>

        <div className="flex items-center justify-center py-2 md:p-4">
          <DigitalCDPlayer
            playerRef={playerRef}
            loadedProject={null}
            isPlaying={false}
            isDropTarget={isDropTarget}
          />
        </div>
      </div>

      {currentProject && createPortal(
        <motion.div
            key="project-preview-overlay"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-2 backdrop-blur-sm sm:p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) handleEject();
            }}
          >
            <motion.section
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-preview-title"
              initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.24 }}
              className="flex max-h-[calc(100dvh-16px)] w-full max-w-[1320px] flex-col overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] shadow-2xl sm:max-h-[calc(100dvh-32px)]"
            >
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Project {currentIndex + 1} of {githubProjects.length}
                  </p>
                  <h2 id="project-preview-title" className="truncate font-display text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                    {currentProject.title}
                  </h2>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleEject}
                  aria-label="Close project preview"
                  className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 font-mono text-[10px] uppercase text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  Close <span aria-hidden="true" className="text-base leading-none">×</span>
                </button>
              </header>

              <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 sm:p-4 md:grid-cols-[minmax(0,1.65fr)_minmax(250px,0.75fr)] md:overflow-hidden">
                <div className="flex min-h-[340px] flex-col overflow-hidden md:min-h-0">
                  <LargeProjectBrowser
                    key={currentProject.id}
                    project={currentProject}
                    onPrev={() => handleStep(-1)}
                    onNext={() => handleStep(1)}
                    currentIndex={currentIndex}
                    totalProjects={githubProjects.length}
                  />
                </div>

                <aside className="flex min-h-0 flex-col items-center gap-3 md:overflow-y-auto">
                  <div className="shrink-0">
                    <DigitalCDPlayer
                      playerRef={playerRef}
                      loadedProject={currentProject}
                      isPlaying={isPlaying}
                      onTogglePlay={() => setIsPlaying((playing) => !playing)}
                      onNext={() => handleStep(1)}
                      onPrev={() => handleStep(-1)}
                      onEject={handleEject}
                      isDropTarget={isDropTarget}
                      compact
                    />
                  </div>
                  <section className="w-full shrink-0 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold">Other discs</h3>
                      <span className="font-mono text-[9px] text-[var(--text-muted)]">{availableProjects.length}</span>
                    </div>
                    <div className="grid max-h-52 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 md:grid-cols-1">
                      {availableProjects.map((project) => (
                        <DiscTile
                          key={project.id}
                          project={project}
                          compact
                          onSelect={loadProject}
                          onDrag={handleDiscDrag}
                        />
                      ))}
                    </div>
                  </section>
                </aside>
              </div>
            </motion.section>
        </motion.div>,
        document.body,
      )}
    </section>
  );
}
