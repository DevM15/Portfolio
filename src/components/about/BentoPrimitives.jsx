import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

/**
 * SpotlightCard:
 * Editorial bento container with a subtle cursor-following radial spotlight sheen.
 * Updates CSS custom properties directly on the DOM node for 60fps zero-rerender tracking.
 */
export function SpotlightCard({ children, className = '', as = 'div', ...props }) {
  const ref = useRef(null);

  const handlePointerMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const Component = as === 'article' ? 'article' : 'div';

  return (
    <Component
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`about-spotlight-card relative overflow-hidden rounded-[3px] border border-[var(--border-primary)] bg-[var(--bg-surface)]/92 transition-colors duration-300 hover:border-[var(--accent)]/55 ${className}`}
      {...props}
    >
      <div className="relative z-10 h-full w-full">{children}</div>
    </Component>
  );
}

/**
 * KineticLine:
 * Masked editorial typography reveal that slides up from behind an overflow clip
 * with subtle skew settling for print-inspired motion weight.
 */
export function KineticLine({ children, delay = 0, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className="block overflow-hidden">
      <motion.span
        className={`block will-change-transform ${className}`}
        initial={{ y: '108%', skewY: 4, opacity: 0 }}
        animate={{ y: '0%', skewY: 0, opacity: 1 }}
        transition={{
          duration: 0.78,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * MagneticButton:
 * Spring-physics wrapper that gently pulls buttons/links toward the cursor.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  as = 'button',
  href,
  target,
  rel,
  onClick,
  type = 'button',
  title,
  ariaLabel,
  dataCursor = 'button',
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (e) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (as === 'a') {
    return (
      <motion.a
        ref={ref}
        href={href}
        target={target}
        rel={rel}
        title={title}
        aria-label={ariaLabel}
        data-cursor={dataCursor}
        style={{ x: springX, y: springY }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className={className}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      data-cursor={dataCursor}
      style={{ x: springX, y: springY }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/**
 * AnimatedCounter:
 * Smooth eased counter with tabular numerals for resume impact metrics.
 */
export function AnimatedCounter({ value, decimals = 0, suffix = '', duration = 900 }) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(shouldReduceMotion ? value : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(value);
      return;
    }

    let frameId;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Ease out expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(value * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration, shouldReduceMotion]);

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * LiveClock:
 * Ticking local time clock for Mumbai (Asia/Kolkata / IST).
 */
export function LiveClock({ timezone = 'Asia/Kolkata' }) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const formatNow = () => {
      try {
        return new Intl.DateTimeFormat('en-IN', {
          timeZone: timezone,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
      } catch {
        return new Date().toTimeString().slice(0, 8);
      }
    };

    setTimeStr(formatNow());
    const id = setInterval(() => setTimeStr(formatNow()), 1000);
    return () => clearInterval(id);
  }, [timezone]);

  return (
    <span className="tabular-nums font-mono tracking-tight">
      {timeStr || '--:--:--'}
    </span>
  );
}

/**
 * TechMarquee:
 * Seamless GPU-accelerated infinite horizontal marquee of resume technologies.
 * Pauses cleanly on hover with soft left/right mask fades.
 */
export function TechMarquee({ items = [] }) {
  const loopItems = [...items, ...items];

  return (
    <div
      className="about-marquee-wrapper relative w-full overflow-hidden rounded-[3px] border border-[var(--border-primary)] bg-[var(--bg-surface)]/85 py-2"
      aria-label="Core technical stack"
    >
      <div className="about-marquee-track flex w-max items-center gap-2.5 px-2">
        {loopItems.map((tech, idx) => (
          <span
            key={`${tech}-${idx}`}
            className="inline-flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-primary)]"
          >
            <span className="h-1 w-1 rounded-full bg-[var(--accent)] opacity-75" />
            <span className="whitespace-nowrap">{tech}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
