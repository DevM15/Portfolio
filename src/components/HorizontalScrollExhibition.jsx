import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import HomeSection from '../sections/HomeSection';
import AboutSection from '../sections/AboutSection';
import ExperienceSection from '../sections/ExperienceSection';
import JourneySection from '../sections/JourneySection';

/**
 * HorizontalScrollExhibition:
 * 3D Curved Horizontal Scroll Gallery with Interactive Workspace Cards.
 *
 * Each card is a fully interactive, sized architectural room:
 * - Card 01: HERO WORKSPACE (Dev Mistry identity, TechText headline, DM Monogram flip card, WebGL works)
 * - Card 02: ABOUT WORKSPACE (Monolithic profile spec, WebGL DecayCard portrait showcase)
 * - Card 03: SKILLS WORKSPACE (Interactive 3D InfiniteSpiral language helix, domain matrix)
 * - Card 04: JOURNEY WORKSPACE (Evolution milestones & architectural trajectory)
 *
 * Physics & Controls:
 * - Mouse wheel scrolling directly glides the gallery horizontally with spring inertia (0 vertical scroll).
 * - Touch & pointer dragging with velocity toss and automatic card snapping.
 * - 3D circular perspective: inactive cards curve subtly in 3D (bend, scale, opacity, rotateY).
 * - Clicking any neighboring card smoothly glides it into the centered focus.
 */
export default function HorizontalScrollExhibition({
  onOpenSection,
  onNavigateToProjects,
  onNavigateToContact,
  transitionPhase,
  phaseIndex,
  timelineStart,
  isCompleted = true,
}) {
  const containerRef = useRef(null);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragAxisRef = useRef(null); // null | 'x' | 'y'
  const dragStartProgressRef = useRef(0);
  const dragPointerIdRef = useRef(null);
  const dragLastTimeRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const progressTargetRef = useRef(0);
  const snapTimerRef = useRef(null);

  // Smooth damped spring for the horizontal track progress
  const smoothProgress = useSpring(0, {
    stiffness: 140,
    damping: 22,
    mass: 0.75,
  });

  const totalCards = 4;

  const wrapIndex = useCallback(
    (index) => ((Math.round(index) % totalCards) + totalCards) % totalCards,
    [totalCards]
  );

  // Move directly to an absolute (unwrapped) progress step for wheel/drag/arrow navigation
  const snapToStep = useCallback((step) => {
    const target = Math.round(step);
    progressTargetRef.current = target;
    smoothProgress.set(target);
    const wrapped = wrapIndex(target);
    setActiveCardIndex((prev) => (prev === wrapped ? prev : wrapped));
  }, [smoothProgress, wrapIndex]);

  // Move to a card index along the shortest circular arc around the infinite ring
  const goToCard = useCallback((index) => {
    const current = progressTargetRef.current;
    const wrappedCurrent = ((current % totalCards) + totalCards) % totalCards;
    let delta = index - wrappedCurrent;
    if (delta > totalCards / 2) delta -= totalCards;
    if (delta < -totalCards / 2) delta += totalCards;
    snapToStep(current + delta);
  }, [totalCards, snapToStep]);

  const WORKSPACE_ROOMS = useMemo(() => [
    {
      id: 'hero',
      num: '01',
      title: 'HERO WORKSPACE',
      category: 'IDENTITY & RUNTIME',
    },
    {
      id: 'about',
      num: '02',
      title: 'PROFILE SPECIFICATION',
      category: 'IDENTITY & DECAY SHADER',
      component: <AboutSection onBack={() => goToCard(0)} />,
    },
    {
      id: 'experience',
      num: '03',
      title: 'EXPERIENCE DOSSIER',
      category: 'CAREER TIMELINE & IMPACT LOG',
      component: <ExperienceSection onBack={() => goToCard(0)} />,
    },
    {
      id: 'journey',
      num: '04',
      title: 'SKILLS STACK',
      category: 'TECHNICAL TOOLKIT',
      component: <JourneySection onBack={() => goToCard(0)} />,
    },
  ], [goToCard]);

  // Synchronize active card index with spring output without redundant re-renders
  useEffect(() => {
    const unsub = smoothProgress.on('change', (latest) => {
      const wrapped = wrapIndex(latest);
      setActiveCardIndex((prev) => (prev === wrapped ? prev : wrapped));
    });
    return () => unsub();
  }, [smoothProgress, wrapIndex]);

  const isInteractive = isCompleted || phaseIndex >= 8;

  // Handle Mouse Wheel scrolling (infinite horizontal loop from vertical/horizontal wheel delta)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isInteractive) return;

    const handleWheel = (e) => {
      const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!rawDelta) return;

      e.preventDefault();

      // Normalize deltaMode (0: pixels, 1: lines, 2: pages) and clamp extreme spikes
      const unitScale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = Math.max(-240, Math.min(240, rawDelta * unitScale));

      const step = delta / 560;
      const nextTarget = progressTargetRef.current + step;
      progressTargetRef.current = nextTarget;
      smoothProgress.set(nextTarget);

      // Snap to nearest card once wheel/trackpad momentum settles
      clearTimeout(snapTimerRef.current);
      snapTimerRef.current = setTimeout(() => {
        snapToStep(progressTargetRef.current);
      }, 220);
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
      clearTimeout(snapTimerRef.current);
    };
  }, [smoothProgress, snapToStep, isInteractive]);

  // Keyboard navigation (Arrow keys)
  useEffect(() => {
    if (!isInteractive) return;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        snapToStep(Math.round(progressTargetRef.current) + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        snapToStep(Math.round(progressTargetRef.current) - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [snapToStep, isInteractive]);

  // Pointer drag interactions with axis-locking so vertical touch scroll works effortlessly
  const handlePointerDown = (e) => {
    if (!isInteractive) return;
    // Only primary mouse button or touch drags
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Don't drag if clicking buttons, links, or inputs
    if (e.target.closest('button, a, input, select, textarea, [data-cursor="button"]')) return;

    clearTimeout(snapTimerRef.current);
    dragStartRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    dragAxisRef.current = null;
    dragStartProgressRef.current = Math.round(progressTargetRef.current);
    dragPointerIdRef.current = e.pointerId;
    dragLastTimeRef.current = performance.now();
    dragVelocityRef.current = 0;

    // Only capture mouse immediately; let touch decide between vertical scroll and horizontal swipe
    if (e.pointerType === 'mouse') {
      setIsDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (dragPointerIdRef.current !== e.pointerId) return;

    const totalDx = e.clientX - dragStartRef.current;
    const totalDy = e.clientY - dragStartYRef.current;

    // Lock gesture axis after a small movement threshold
    if (dragAxisRef.current === null) {
      if (Math.abs(totalDx) < 8 && Math.abs(totalDy) < 8) return;
      if (Math.abs(totalDy) >= Math.abs(totalDx) && e.pointerType !== 'mouse') {
        // User is scrolling vertically inside a card — release control to native scroll
        dragAxisRef.current = 'y';
        dragPointerIdRef.current = null;
        return;
      }
      dragAxisRef.current = 'x';
      setIsDragging(true);
    }

    if (dragAxisRef.current !== 'x') return;

    const now = performance.now();
    const dt = Math.max(1, now - dragLastTimeRef.current);
    const deltaX = e.clientX - dragStartRef.current;
    dragStartRef.current = e.clientX;
    dragLastTimeRef.current = now;

    // Responsive swipe divisor so a short thumb flick easily switches rooms on phones
    const isTouch = e.pointerType !== 'mouse';
    const vpWidth = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const divisor = isTouch
      ? Math.max(200, Math.min(vpWidth * 0.62, 420))
      : Math.max(360, Math.min(vpWidth * 0.55, 760));

    const progressDelta = -deltaX / divisor;
    const nextTarget = progressTargetRef.current + progressDelta;
    dragVelocityRef.current = progressDelta / dt;
    progressTargetRef.current = nextTarget;
    smoothProgress.set(nextTarget);
  };

  const handlePointerUp = (e) => {
    if (dragPointerIdRef.current !== e.pointerId && !isDragging) return;
    const wasHorizontal = dragAxisRef.current === 'x';
    dragPointerIdRef.current = null;
    dragAxisRef.current = null;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!wasHorizontal) {
      dragVelocityRef.current = 0;
      return;
    }

    const startStep = dragStartProgressRef.current;
    const moved = progressTargetRef.current - startStep;
    const velocity = dragVelocityRef.current;
    dragVelocityRef.current = 0;

    // Easy threshold: >= 16% of a card width or a gentle flick advances the room
    if (moved > 0.16 || velocity > 0.0008) {
      snapToStep(startStep + 1);
    } else if (moved < -0.16 || velocity < -0.0008) {
      snapToStep(startStep - 1);
    } else {
      snapToStep(startStep);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-full overflow-hidden flex flex-col justify-between select-none touch-pan-y ${isInteractive && isDragging ? 'cursor-grabbing' : isInteractive ? 'cursor-grab' : 'cursor-default'
        }`}
      style={{ perspective: 1200 }}
    >
      {/* ==================== 1. TOP GALLERY HEADER (Clean minimal layout) ==================== */}

      {/* ==================== 2. MAIN 3D CURVED CARDS STAGE ==================== */}
      <div className="relative flex items-center justify-center flex-1 w-full h-full overflow-hidden pointer-events-auto">
        <div
          className="relative flex items-center justify-center w-full h-full"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {WORKSPACE_ROOMS.map((room, idx) => {
            return (
              <WorkspaceCard
                key={room.id}
                room={room}
                index={idx}
                totalCards={totalCards}
                smoothProgress={smoothProgress}
                isActive={idx === activeCardIndex}
                onSelect={() => goToCard(idx)}
                phaseIndex={phaseIndex}
                onOpenSection={onOpenSection}
                onNavigateToProjects={onNavigateToProjects}
                onNavigateToContact={onNavigateToContact}
                transitionPhase={transitionPhase}
                timelineStart={timelineStart}
              />
            );
          })}
        </div>
      </div>

      {/* ==================== 3. BOTTOM GALLERY HUD (Room Dots & Touch Nav) ==================== */}
      {isInteractive && (
        <div className="relative z-30 flex items-center justify-center gap-2 sm:gap-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-1 shrink-0 pointer-events-auto">
          <button
            type="button"
            onClick={() => snapToStep(Math.round(progressTargetRef.current) - 1)}
            aria-label="Previous room"
            className="w-8 h-8 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 backdrop-blur-sm flex items-center justify-center text-xs font-mono text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer sm:w-7 sm:h-7"
          >
            ←
          </button>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/75 backdrop-blur-sm">
            {WORKSPACE_ROOMS.map((room, idx) => {
              const active = idx === activeCardIndex;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => goToCard(idx)}
                  aria-label={`Go to ${room.title}`}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active
                      ? 'w-5 bg-[var(--accent)]'
                      : 'w-2 bg-[var(--text-muted)]/60 hover:bg-[var(--text-secondary)]'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => snapToStep(Math.round(progressTargetRef.current) + 1)}
            aria-label="Next room"
            className="w-8 h-8 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 backdrop-blur-sm flex items-center justify-center text-xs font-mono text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer sm:w-7 sm:h-7"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * WorkspaceCard:
 * 3D Curved Architectural Container holding each live section component.
 * Sized to fit gracefully inside the gallery card frame with subtle circular perspective.
 */
function WorkspaceCard({
  room,
  index,
  totalCards,
  smoothProgress,
  isActive,
  onSelect,
  phaseIndex = 10,
  onOpenSection,
  onNavigateToProjects,
  onNavigateToContact,
  transitionPhase,
  timelineStart,
}) {
  // Wrapped circular offset relative to smoothProgress (shortest arc around [-totalCards/2, totalCards/2])
  const offset = useTransform(smoothProgress, (p) => {
    const raw = (((index - p) % totalCards) + totalCards) % totalCards;
    return raw > totalCards / 2 ? raw - totalCards : raw;
  });

  // 3D curved horizontal position: Card width is ~1140px, spacing ~1200px
  const x = useTransform(offset, (o) => `${o * 105}%`);

  // Circular arc bend: rotate cards around Y axis as they move off-center
  const rotateY = useTransform(offset, (o) => Math.max(-24, Math.min(24, o * 14)));

  // Subtle circular depth translation
  const translateZ = useTransform(offset, (o) => -Math.abs(o) * 120);

  // Card scale: active card is 1.0, neighbor cards shrink slightly for depth
  const scale = useTransform(offset, (o) => {
    const abs = Math.abs(o);
    return Math.max(0.86, 1 - abs * 0.12);
  });

  // Opacity fade for off-screen cards (fades to 0 before the wrap seam so looping is seamless)
  const opacity = useTransform(offset, (o) => {
    if (index > 0 && phaseIndex < 8) return 0;
    const abs = Math.abs(o);
    if (abs < 0.6) return 1;
    if (abs < 1.4) return 0.5 + (1.4 - abs) * 0.5;
    return Math.max(0, 0.5 * (1 - (abs - 1.4) / 0.45));
  });

  // Dynamic stacking order driven directly by spring progress
  const zIndex = useTransform(offset, (o) => Math.round(20 - Math.abs(o) * 10));

  // Determine card frame presentation during intro and for frameless rooms
  const isIntroCard = index === 0 && phaseIndex < 8;
  const isFramelessCard = room.id === 'hero' || room.id === 'about' || room.id === 'experience' || room.id === 'journey';

  return (
    <motion.div
      onClick={!isActive ? onSelect : undefined}
      style={{
        x,
        rotateY,
        translateZ,
        scale,
        opacity,
        zIndex,
        transformStyle: 'preserve-3d',
      }}
      className={`absolute w-[min(94vw,1260px)] h-[min(calc(100dvh-132px),680px)] sm:h-[min(calc(100dvh-152px),660px)] rounded-[4px] transition-[border-color,background-color,box-shadow] duration-500 overflow-hidden will-change-transform ${isFramelessCard || isIntroCard
        ? 'border-transparent bg-transparent shadow-none pointer-events-auto'
        : isActive
          ? 'border-[var(--border-primary)] bg-[var(--bg-surface)]/95 shadow-2xl pointer-events-auto'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 shadow-xl cursor-pointer pointer-events-auto'
        }`}
    >
      {/* Internal Room Content Viewport */}
      <div className="relative w-full h-full overflow-y-auto overscroll-contain no-scrollbar">
        {room.id === 'hero' ? (
          <HomeSection
            onOpenSection={onOpenSection}
            onNavigateToProjects={onNavigateToProjects}
            onNavigateToContact={onNavigateToContact}
            transitionPhase={transitionPhase}
            phaseIndex={phaseIndex}
            timelineStart={timelineStart}
          />
        ) : (
          room.component
        )}
      </div>
    </motion.div>
  );
}
