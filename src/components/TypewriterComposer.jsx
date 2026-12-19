import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * TypewriterComposer (inline mode)
 * Lives directly inside the MESSAGE column of ContactSection.
 * - Uses an exact mirror div + marker span to measure the real visual (x, y)
 *   caret position inside the <textarea>, fixing soft-wrap & unbroken string tracking.
 * - Shows the warm light cone ONLY in dark mode (:root.dark / [data-theme='dark']).
 */
export default function TypewriterComposer({
  isActive,
  value,
  onChange,
  onActivate,
  onDeactivate,
}) {
  const textareaRef = useRef(null);
  const mirrorRef = useRef(null);
  const caretMarkerRef = useRef(null);
  const lineContainerRef = useRef(null);
  const audioCtxRef = useRef(null);

  const [isDark, setIsDark] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hammerActive, setHammerActive] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const [caretBeforeText, setCaretBeforeText] = useState('');
  const [carriagePos, setCarriagePos] = useState({ x: 8, y: 36 });
  const hammerTimerRef = useRef(null);
  const returnTimerRef = useRef(null);

  const lineHeight = 28;
  const paddingX = 8; // matches Tailwind p-2
  const paddingY = 8;

  // Watch theme changes so the light cone only renders in dark mode
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const checkDark = () => {
      const root = document.documentElement;
      setIsDark(root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark');
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const getAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playMechanicalSound = useCallback(
    (type = 'key') => {
      if (!soundEnabled) return;
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;

        if (type === 'bell') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1480, now);
          osc.frequency.exponentialRampToValueAtTime(1320, now + 0.55);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.68);
          return;
        }

        const bufferSize = Math.floor(ctx.sampleRate * 0.028);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value =
          type === 'space' ? 520 : type === 'backspace' ? 980 : 1220 + Math.random() * 340;
        filter.Q.value = 1.4;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(type === 'space' ? 0.14 : 0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);

        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(type === 'space' ? 110 : 165, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.032);
        oscGain.gain.setValueAtTime(type === 'space' ? 0.1 : 0.07, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      } catch {
        // Ignore audio errors if blocked
      }
    },
    [soundEnabled, getAudioContext]
  );

  const pulseHammer = useCallback(() => {
    setHammerActive(true);
    if (hammerTimerRef.current) clearTimeout(hammerTimerRef.current);
    hammerTimerRef.current = setTimeout(() => setHammerActive(false), 95);
  }, []);

  const syncCaret = useCallback(() => {
    const el = textareaRef.current;
    const text = el ? el.value : value;
    const selStart = el ? el.selectionStart ?? text.length : text.length;
    setCaretBeforeText(text.slice(0, selStart));
  }, [value]);

  // Measure the real visual caret (x, y) using the mirror div (handles soft wraps!)
  const updateCarriageFromMirror = useCallback(() => {
    const marker = caretMarkerRef.current;
    const container = lineContainerRef.current;
    const ta = textareaRef.current;
    if (!marker || !container || !ta) return;

    const maxX = Math.max(container.clientWidth - paddingX, paddingX);
    const maxY = Math.max(ta.clientHeight - 4, paddingY + lineHeight);
    const rawX = marker.offsetLeft;
    const rawY = marker.offsetTop - ta.scrollTop + lineHeight;

    setCarriagePos({
      x: Math.max(paddingX, Math.min(rawX, maxX)),
      y: Math.max(paddingY + lineHeight, Math.min(rawY, maxY)),
    });
  }, [lineHeight]);

  useEffect(() => {
    updateCarriageFromMirror();
  }, [caretBeforeText, isActive, updateCarriageFromMirror]);

  useEffect(() => {
    if (!isActive) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        textareaRef.current?.blur();
        onDeactivate();
      }
    };
    const handleResize = () => requestAnimationFrame(updateCarriageFromMirror);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && lineContainerRef.current
        ? new ResizeObserver(handleResize)
        : null;
    if (resizeObserver && lineContainerRef.current) {
      resizeObserver.observe(lineContainerRef.current);
    }
    window.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleResize);
    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleResize);
    };
  }, [isActive, onDeactivate, updateCarriageFromMirror]);

  useEffect(() => {
    return () => {
      if (hammerTimerRef.current) clearTimeout(hammerTimerRef.current);
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    };
  }, []);

  const handleChange = (e) => {
    onChange(e.target.value);
    requestAnimationFrame(() => {
      syncCaret();
      requestAnimationFrame(updateCarriageFromMirror);
    });
  };

  const handleKeyDown = (e) => {
    if (!isActive || e.key === 'Escape') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Enter') {
      playMechanicalSound('bell');
      pulseHammer();
      setIsReturning(true);
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
      returnTimerRef.current = setTimeout(() => setIsReturning(false), 320);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      playMechanicalSound('backspace');
      pulseHammer();
    } else if (e.key === ' ') {
      playMechanicalSound('space');
      pulseHammer();
    } else if (e.key.length === 1) {
      playMechanicalSound('key');
      pulseHammer();
    }
    requestAnimationFrame(syncCaret);
  };

  return (
    <div className="relative flex flex-col justify-between w-full">
      {/* Header Row: Label + inline typewriter controls when active */}
      <div className="flex items-center justify-between mb-1.5 min-h-[18px]">
        <label className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">
          MESSAGE:
        </label>

        <AnimatePresence>
          {isActive && (
            <motion.div
              key="tw-controls"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSoundEnabled((prev) => !prev);
                  textareaRef.current?.focus();
                }}
                className="px-1.5 py-0.5 rounded-[2px] font-mono text-[6.5px] uppercase tracking-wider border border-[var(--border-primary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer bg-[var(--bg-surface)]"
              >
                {soundEnabled ? 'SFX ON' : 'SFX OFF'}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  textareaRef.current?.blur();
                  onDeactivate();
                }}
                className="px-2 py-0.5 rounded-[2px] font-mono text-[6.5px] uppercase tracking-wider bg-[var(--accent)] text-[#F7F6F2] font-bold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                DONE
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ruled Paper Textbox Surface (transforms directly into the typewriter) */}
      <div
        ref={lineContainerRef}
        onClick={() => {
          onActivate();
          textareaRef.current?.focus();
        }}
        className={`relative w-full border-b transition-colors duration-500 rounded-[2px] overflow-visible ${
          isActive
            ? 'border-[var(--accent)]/60'
            : 'border-[var(--border-primary)] hover:border-[var(--accent)]'
        }`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(transparent, transparent 27px, var(--border-subtle) 28px)',
          minHeight: `${6 * lineHeight + 16}px`,
        }}
      >
        {/* Subtle paper wash when active */}
        <motion.div
          animate={{ opacity: isActive ? 1 : 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 pointer-events-none rounded-[2px]"
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(20, 18, 16, 0.25) 0%, rgba(12, 10, 8, 0.35) 100%)'
              : 'linear-gradient(180deg, rgba(143, 133, 118, 0.1) 0%, rgba(111, 102, 89, 0.16) 100%)',
          }}
        />

        {/* Mirror div matching textarea layout verbatim for exact soft-wrap caret measurement */}
        <div
          ref={mirrorRef}
          aria-hidden="true"
          className="absolute inset-0 invisible pointer-events-none p-2 font-mono text-xs sm:text-sm whitespace-pre-wrap break-words overflow-hidden"
          style={{
            lineHeight: `${lineHeight}px`,
            wordBreak: 'break-word',
          }}
        >
          {caretBeforeText}
          <span ref={caretMarkerRef} className="inline-block w-0 h-0 align-top" />
        </div>

        {/* The Actual Native Textarea */}
        <textarea
          ref={textareaRef}
          rows={6}
          required
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onKeyUp={syncCaret}
          onScroll={updateCarriageFromMirror}
          onClick={() => {
            onActivate();
            syncCaret();
          }}
          onFocus={() => {
            onActivate();
            syncCaret();
          }}
          placeholder="Drop a note regarding your project vision, timeline, cloud requirements, or just say hi..."
          className={`relative z-10 w-full bg-transparent border-0 p-2 font-mono text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none resize-none cursor-text break-words ${
            isActive ? 'caret-transparent' : ''
          }`}
          style={{
            lineHeight: `${lineHeight}px`,
          }}
        />

        {/* Mechanical Typewriter Rail + Sliding Carriage Pill (+ Light Cone in Dark Mode only) */}
        <AnimatePresence>
          {isActive && (
            <motion.div
              key="inline-rail-assembly"
              initial={{ opacity: 0, scaleX: 0.9 }}
              animate={{ opacity: 1, scaleX: 1, y: carriagePos.y }}
              exit={{ opacity: 0, scaleX: 0.92 }}
              transition={{
                opacity: { duration: 0.35, delay: 0.12 },
                scaleX: { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
                y: { type: 'spring', stiffness: 280, damping: 28 },
              }}
              className="absolute inset-x-0 top-0 pointer-events-none z-20 flex items-center"
            >
              {/* Thin Metallic Horizontal Rail */}
              <div
                className="w-full h-[3px] rounded-full"
                style={{
                  background:
                    'linear-gradient(180deg, #4b4843 0%, #1c1a17 55%, #3a3733 100%)',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.28)',
                }}
              />

              {/* Carriage Pill positioned at exact measured caret X */}
              <motion.div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
                animate={{ x: carriagePos.x }}
                transition={
                  isReturning
                    ? { type: 'spring', stiffness: 280, damping: 24 }
                    : { duration: 0.06, ease: 'easeOut' }
                }
              >
                {/* Warm Light Cone — DARK MODE ONLY */}
                {isDark && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute bottom-[10px] w-[150px] h-[68px] pointer-events-none"
                    style={{
                      clipPath: 'polygon(44% 100%, 56% 100%, 100% 0%, 0% 0%)',
                      background:
                        'linear-gradient(to top, rgba(255, 224, 168, 0.34) 0%, rgba(255, 232, 185, 0.14) 55%, rgba(255, 232, 185, 0) 100%)',
                      filter: 'blur(3px)',
                    }}
                  />
                )}

                {/* Tiny T-Shaped Strike Hammer Cursor */}
                <motion.div
                  animate={{ y: hammerActive ? -4 : 0, scaleY: hammerActive ? 1.15 : 1 }}
                  transition={{ duration: 0.06 }}
                  className="relative -mb-[1.5px] flex flex-col items-center"
                >
                  <div className="w-2.5 h-[2px] bg-[#1e1e1e] rounded-full" />
                  <div className="w-[1.5px] h-2 bg-[#1e1e1e]" />
                  <div className="w-3 h-[2px] rounded-full bg-[var(--accent)] shadow-[0_0_5px_var(--accent)]" />
                </motion.div>

                {/* Compact Sliding Carriage Pill */}
                <div
                  className="w-8 h-3.5 rounded-full flex items-center justify-center gap-[3px]"
                  style={{
                    background:
                      'linear-gradient(180deg, #faf7f0 0%, #dbd2c3 70%, #bab0a0 100%)',
                    boxShadow:
                      '0 3px 8px rgba(0,0,0,0.32), inset 0 1px 0.5px rgba(255,255,255,0.9)',
                  }}
                >
                  <span className="w-[3px] h-[3px] rounded-full bg-[#4bd964] shadow-[0_0_3px_#4bd964]" />
                  <span className="w-[3px] h-[3px] rounded-full bg-[#4bd964] shadow-[0_0_3px_#4bd964]" />
                  <span
                    className={`w-[3px] h-[3px] rounded-full transition-colors duration-75 ${
                      hammerActive
                        ? 'bg-[#e07a3c] shadow-[0_0_4px_#e07a3c]'
                        : 'bg-[#543a2a]'
                    }`}
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
