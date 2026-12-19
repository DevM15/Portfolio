import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'framer-motion';
import { buildCDPlayerRig } from './playerGeometry';
import { getCDLabelTexture } from './cdLabelTexture';
import { playerAudio } from './playerAudio';

/**
 * Checks whether WebGL is available in this runtime (returns false in jsdom / unsupported GPUs).
 */
function canCreateWebGL() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export default function CDPlayer3D({
  loadedProject = null,
  totalDiscs = 0,
  isPlaying = false,
  isTrayOpen = true,
  onTogglePlay = () => {},
  onNext = () => {},
  onPrev = () => {},
  onEject = () => {},
  isDropTarget = false,
  playerRef,
  getTrayTargetRef,
  compact = false,
}) {
  const mountRef = useRef(null);
  const rigRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [webglReady, setWebglReady] = useState(() => canCreateWebGL());
  const [sfxMuted, setSfxMuted] = useState(true);
  const [isDark, setIsDark] = useState(() => {
    if (typeof document === 'undefined') return true;
    return (
      document.documentElement.classList.contains('dark') ||
      document.documentElement.getAttribute('data-theme') === 'dark'
    );
  });

  // Live props ref for the animation loop without recreating WebGL scene
  const stateRef = useRef({
    loadedProject,
    totalDiscs,
    isPlaying,
    isTrayOpen,
    isDropTarget,
    reduceMotion,
    onTogglePlay,
    onNext,
    onPrev,
    onEject,
  });

  useEffect(() => {
    stateRef.current = {
      loadedProject,
      totalDiscs,
      isPlaying,
      isTrayOpen,
      isDropTarget,
      reduceMotion,
      onTogglePlay,
      onNext,
      onPrev,
      onEject,
    };
  }, [loadedProject, totalDiscs, isPlaying, isTrayOpen, isDropTarget, reduceMotion, onTogglePlay, onNext, onPrev, onEject]);

  // Trigger subtle audio foley when tray state changes
  const prevTrayRef = useRef(isTrayOpen);
  useEffect(() => {
    if (prevTrayRef.current !== isTrayOpen) {
      playerAudio.playTray(isTrayOpen);
      if (!isTrayOpen && loadedProject) {
        window.setTimeout(() => playerAudio.playSpinUp(), 180);
      }
      prevTrayRef.current = isTrayOpen;
    }
  }, [isTrayOpen, loadedProject]);

  // Observe theme changes on <html>
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined;
    const observer = new MutationObserver(() => {
      setIsDark(
        document.documentElement.classList.contains('dark') ||
        document.documentElement.getAttribute('data-theme') === 'dark',
      );
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  // Build & drive Three.js WebGL scene
  useEffect(() => {
    if (!webglReady || !mountRef.current) return undefined;
    const container = mountRef.current;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return undefined;
    }

    const isSmallViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallViewport ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.12 : 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, compact ? 180 : 280);
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    // Strict fixed top-down view: center tightly when compact (tray closed), room for open tray otherwise
    if (compact) {
      camera.position.set(0.0, 6.4, 0.01);
      camera.lookAt(0.0, 0.0, 0.0);
    } else {
      camera.position.set(0.0, 9.3, 1.1);
      camera.lookAt(0.0, 0.0, 1.05);
    }

    const accentHex = isDark ? '#C98265' : '#B96F52';
    const rig = buildCDPlayerRig(isDark, accentHex);
    rigRef.current = rig;
    rig.setupLights(scene);
    scene.add(rig.root);

    // Register exact 3D-to-2D screen projection helper for the open tray spindle
    if (getTrayTargetRef) {
      getTrayTargetRef.current = () => {
        const rect = renderer.domElement.getBoundingClientRect();
        rig.root.updateMatrixWorld(true);
        const centerWorld = new THREE.Vector3(0, 0.068, 0);
        rig.trayGroup.localToWorld(centerWorld);
        const rimWorld = new THREE.Vector3(0.96, 0.068, 0);
        rig.trayGroup.localToWorld(rimWorld);

        const cNdc = centerWorld.clone().project(camera);
        const rNdc = rimWorld.clone().project(camera);

        const x = rect.left + (cNdc.x * 0.5 + 0.5) * rect.width;
        const y = rect.top + (-cNdc.y * 0.5 + 0.5) * rect.height;
        const rx = rect.left + (rNdc.x * 0.5 + 0.5) * rect.width;
        const diameter = Math.max(80, Math.round(Math.abs(rx - x) * 2));
        return { x, y, diameter };
      };
    }

    // Raycaster for direct 3D button clicks
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(0, 0);

    const getNormalizedPointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
      };
    };

    const handlePointerMove = (event) => {
      const np = getNormalizedPointer(event);
      pointer.set(np.x, np.y);

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rig.interactiveButtons, false);
      const hitMesh = hits[0]?.object || null;
      rig.interactiveButtons.forEach((btn) => {
        btn.userData.hover = btn === hitMesh;
      });
      renderer.domElement.style.cursor = hitMesh ? 'pointer' : 'default';
    };

    const handlePointerDown = (event) => {
      const np = getNormalizedPointer(event);
      raycaster.setFromCamera(new THREE.Vector2(np.x, np.y), camera);
      const hits = raycaster.intersectObjects(rig.interactiveButtons, false);
      if (!hits.length) return;
      const btn = hits[0].object;
      btn.userData.pressed = true;
      playerAudio.playClick();

      const { action } = btn.userData;
      const cur = stateRef.current;
      if (action === 'prev' && cur.loadedProject) cur.onPrev();
      else if (action === 'togglePlay' && cur.loadedProject) cur.onTogglePlay();
      else if (action === 'next' && cur.loadedProject) cur.onNext();
      else if (action === 'eject' && cur.loadedProject) cur.onEject();

      window.setTimeout(() => {
        btn.userData.pressed = false;
      }, 140);
    };

    const handlePointerLeave = () => {
      pointer.set(0, 0);
      rig.interactiveButtons.forEach((btn) => {
        btn.userData.hover = false;
        btn.userData.pressed = false;
      });
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 160);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop state
    let rafId = 0;
    let lastTime = performance.now();
    let trayZ = stateRef.current.isTrayOpen ? rig.TRAY_OPEN_Z : rig.TRAY_CLOSED_Z;
    let discSpeed = 0;
    let elapsedPlaySec = 0;
    let lastProjectId = null;

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;
      const cur = stateRef.current;

      // Update optical disc visibility & label texture when project changes
      const curId = cur.loadedProject?.id || null;
      if (curId !== lastProjectId) {
        lastProjectId = curId;
        elapsedPlaySec = 0;
        if (cur.loadedProject) {
          const labelTex = getCDLabelTexture(cur.loadedProject);
          rig.cdMat.uniforms.uLabelTexture.value = labelTex;
          rig.cdMat.uniforms.uHasLabel.value = labelTex ? 1.0 : 0.0;
          rig.cdMat.uniforms.uAccentColor.value.set(cur.loadedProject.accent || cur.loadedProject.color || accentHex);
          rig.discGroup.visible = true;
        } else {
          rig.discGroup.visible = false;
        }
      }

      // Smooth tray slide open/close
      const targetTrayZ = cur.isTrayOpen ? rig.TRAY_OPEN_Z : rig.TRAY_CLOSED_Z;
      trayZ += (targetTrayZ - trayZ) * (cur.reduceMotion ? 1 : Math.min(dt * 5.2, 1));
      rig.trayGroup.position.z = trayZ;

      // Smooth CD spin-up / spin-down
      const shouldSpin = Boolean(cur.loadedProject) && cur.isPlaying;
      const targetSpeed = shouldSpin ? 4.2 : (cur.loadedProject && cur.isTrayOpen ? 0.35 : 0.0);
      discSpeed += (targetSpeed - discSpeed) * Math.min(dt * 3.4, 1);
      if (!cur.reduceMotion && discSpeed > 0.01) {
        rig.discGroup.rotation.y += discSpeed * dt;
      }

      if (shouldSpin) elapsedPlaySec += dt;

      // Player stays completely fixed in top-down view (no sway, no pointer tilt)
      rig.root.rotation.set(0, 0, 0);

      // Keep optical shader light gently positioned overhead so disc iridescence reads crisply
      rig.cdMat.uniforms.uLightPos.value.set(1.6, 4.6, 1.4);
      rig.cdMat.uniforms.uTime.value = t;

      // Top-mounted button hover & press travel (Y-axis depression!)
      rig.interactiveButtons.forEach((btn) => {
        const offset = btn.userData.pressed ? -0.036 : btn.userData.hover ? -0.01 : 0;
        const targetY = btn.userData.restY + offset;
        btn.position.y += (targetY - btn.position.y) * Math.min(dt * 18, 1);
      });

      // Status LEDs
      rig.powerLedMat.emissiveIntensity = 1.15;
      rig.playLedMat.emissiveIntensity = shouldSpin ? 1.5 : 0.1;
      rig.pauseLedMat.emissiveIntensity = cur.loadedProject && !cur.isPlaying ? 1.4 : 0.1;
      rig.trayLedMat.emissiveIntensity = cur.isDropTarget ? 2.1 : cur.isTrayOpen ? 1.25 : 0.14;
      rig.lipStripMat.emissiveIntensity = cur.isDropTarget ? 2.2 : cur.isTrayOpen ? 0.55 : 0.18;

      // Update VFD canvas display
      const vfdMode = !cur.loadedProject
        ? 'open'
        : cur.isTrayOpen
          ? 'load'
          : cur.isPlaying
            ? 'play'
            : 'pause';
      rig.vfd.update({
        mode: vfdMode,
        trackNum: cur.loadedProject?.num || '01',
        elapsedSec: elapsedPlaySec,
        totalDiscs: cur.totalDiscs,
        title: cur.loadedProject?.title || '',
        accent: accentHex,
        blink: Math.floor(t * 2) % 2 === 0,
      });

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      rig.dispose();
      renderer.dispose();
      rigRef.current = null;
      if (getTrayTargetRef) getTrayTargetRef.current = null;
    };
  }, [webglReady, isDark, compact, getTrayTargetRef]);

  const handleToggleSfx = () => {
    const nextMuted = !sfxMuted;
    setSfxMuted(nextMuted);
    playerAudio.setMuted(nextMuted);
    if (!nextMuted) playerAudio.playClick();
  };

  return (
    <section
      ref={playerRef}
      aria-label="Compact disc player"
      className={`relative mx-auto flex w-full flex-col overflow-hidden rounded-2xl border transition-all duration-200 ${
        compact ? 'max-w-[300px]' : 'max-w-[490px]'
      } ${
        isDropTarget
          ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/35 shadow-[0_0_32px_-8px_var(--accent)]'
          : 'border-[var(--border-primary)]'
      }`}
      style={{
        background: isDark
          ? 'radial-gradient(ellipse at 50% 45%, #2D3630 0%, #191E1B 72%, #131715 100%)'
          : 'radial-gradient(ellipse at 50% 45%, #FFFFFF 0%, #ECE8DE 75%, #DED8CB 100%)',
        boxShadow: '0 22px 48px -28px rgba(15, 18, 16, 0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      {/* Pure 3D WebGL Viewport — all controls & VFD live directly on the deck */}
      <div
        className={`relative w-full overflow-hidden ${
          compact ? 'h-[190px] sm:h-[210px]' : 'h-[250px] sm:h-[340px] lg:h-[420px]'
        }`}
      >
        {webglReady ? (
          <div ref={mountRef} className="h-full w-full" aria-hidden="true" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-[var(--border-primary)] font-mono text-lg text-[var(--text-secondary)]">
              ◎
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--text-primary)]">
              {isDropTarget ? 'Release to load' : loadedProject ? loadedProject.title : 'Player is empty'}
            </span>
          </div>
        )}

        {/* Drop target highlight ring only when dragging over */}
        {isDropTarget && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--accent)]/10">
            <span className="rounded-full border border-[var(--accent)] bg-[var(--bg-primary)]/90 px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)] shadow-lg">
              Release disc onto tray
            </span>
          </div>
        )}
      </div>

      {/* Screen-reader-only synced metadata & transport controls for accessibility */}
      <div className="sr-only">
        <p>{loadedProject?.title || 'No disc loaded'}</p>
        <button type="button" onClick={handleToggleSfx}>
          SFX {sfxMuted ? 'OFF' : 'ON'}
        </button>
        <button type="button" onClick={onPrev} disabled={!loadedProject} aria-label="Previous project">
          Previous
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={!loadedProject}
          aria-label={isPlaying ? 'Pause project preview' : 'Play project preview'}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={onNext} disabled={!loadedProject} aria-label="Next project">
          Next
        </button>
        <button type="button" onClick={onEject} disabled={!loadedProject} aria-label="Eject disc">
          Eject
        </button>
      </div>
    </section>
  );
}
