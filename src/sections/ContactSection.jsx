import { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import TypewriterComposer from '../components/TypewriterComposer';

export default function ContactSection({ onOpenMessage }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    scope: 'Full-Stack Web Development',
    message: '',
  });
  const [isSent, setIsSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isTypewriterActive, setIsTypewriterActive] = useState(false);
  const [cameraTransform, setCameraTransform] = useState({ x: 0, y: 0, scale: 1 });
  const cameraRef = useRef(null);
  const textboxRef = useRef(null);

  const activateTypewriter = useCallback(() => {
    if (isTypewriterActive) return;
    // Skip camera zoom on narrow viewports so the composer never overflows off-screen
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      const tb = textboxRef.current;
      const cam = cameraRef.current;
      if (tb && cam) {
        const tbRect = tb.getBoundingClientRect();
        const camRect = cam.getBoundingClientRect();
        const tbCenterX = tbRect.left + tbRect.width / 2;
        const tbCenterY = tbRect.top + tbRect.height / 2;
        const vpCenterX = window.innerWidth / 2;
        const vpCenterY = window.innerHeight / 2;

        // Smooth framing that uses most of the screen width for the typewriter
        const scale = Math.min(2.35, Math.max(1.75, (window.innerWidth * 0.78) / Math.max(tbRect.width, 1)));
        const originX = camRect.left + camRect.width / 2;
        const originY = camRect.top + camRect.height / 2;
        const x = vpCenterX - (originX + (tbCenterX - originX) * scale);
        const y = vpCenterY - (originY + (tbCenterY - originY) * scale);

        setCameraTransform({ x, y, scale });
      }
    }
    setIsTypewriterActive(true);
  }, [isTypewriterActive]);

  const deactivateTypewriter = useCallback(() => {
    setIsTypewriterActive(false);
    setCameraTransform({ x: 0, y: 0, scale: 1 });
  }, []);

  useEffect(() => {
    // Re-center if the window resizes while zoomed in
    if (!isTypewriterActive) return;
    const handleResize = () => {
      setCameraTransform({ x: 0, y: 0, scale: 1 });
      setIsTypewriterActive(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isTypewriterActive]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name && !formData.email && !formData.message) return;

    const endpoint = process.env.REACT_APP_WEB_APP_URL;
    if (!endpoint) {
      setSubmitError('Sheet endpoint is not configured.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      setIsSent(true);
      setFormData({
        name: '',
        email: '',
        scope: 'Full-Stack Web Development',
        message: '',
      });
      setTimeout(() => setIsSent(false), 4500);
    } catch (err) {
      setSubmitError('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (isTypewriterActive && textboxRef.current && !textboxRef.current.contains(e.target)) {
          deactivateTypewriter();
        }
      }}
      className="w-full h-full flex flex-col justify-start lg:justify-center py-6 pb-20 sm:py-10 lg:pb-10 px-3 sm:px-8 md:px-14 max-w-[1540px] mx-auto text-[var(--text-primary)] overflow-y-auto overscroll-contain"
    >
      {/* Camera Rig: smoothly and gently zooms into the MESSAGE textbox */}
      <motion.div
        ref={cameraRef}
        animate={{
          x: cameraTransform.x,
          y: cameraTransform.y,
          scale: cameraTransform.scale,
        }}
        transition={{
          duration: isTypewriterActive ? 0.95 : 0.75,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="w-full my-auto will-change-transform origin-center"
      >
      {/* Main Dual-Wing Composition */}
      <div className="grid items-center grid-cols-1 gap-8 py-4 my-auto lg:grid-cols-12 lg:gap-12">
        {/* Left Wing: Architectural Studio Dossier & Direct Access Channels */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-[2px] font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              TRANSMISSION TERMINAL
            </div>

            <h1 className="text-3xl min-[400px]:text-4xl sm:text-5xl md:text-6xl font-black font-display tracking-tight uppercase text-[var(--text-primary)] leading-[0.94]">
              LET&apos;S ARCHITECT <br />
              <span className="text-[var(--accent)] font-serif italic font-normal lowercase tracking-normal">something</span> RESILIENT.
            </h1>

            <p className="font-sans text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-md">
              Whether you need scalable cloud microservices, multi-agent LLM reasoning workflows, or full-stack web platforms, send an architectural dispatch directly to my desk.
            </p>
          </motion.div>

          {/* Direct Access Channel Badges */}
          <div className="space-y-2.5 font-mono text-xs w-full max-w-md">
            {/* Channel 1: Primary Email */}
            <a
              href="mailto:devmistry1501@gmail.com"
              className="group flex items-center justify-between p-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-primary)] hover:border-[var(--accent)] rounded-[3px] transition-all shadow-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">
                    DIRECT DISPATCH
                  </span>
                  <span className="text-[var(--text-primary)] group-hover:text-[var(--accent)] font-bold text-xs sm:text-sm transition-colors break-all sm:break-normal">
                    devmistry1501@gmail.com
                  </span>
                </div>
              </div>
              <span className="text-sm font-bold text-[var(--text-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all">
                ↗
              </span>
            </a>

            {/* Channel 2: LinkedIn & GitHub Split Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href="https://www.linkedin.com/in/dev-mistry-828586298/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between p-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-primary)] hover:border-[var(--accent)] rounded-[3px] transition-all shadow-xs"
              >
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">
                    NETWORK
                  </span>
                  <span className="text-[var(--text-primary)] group-hover:text-[var(--accent)] font-bold text-xs transition-colors">
                    LINKEDIN ↗
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)]">CONNECT</span>
              </a>

              <a
                href="https://github.com/DevM15"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between p-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] border border-[var(--border-primary)] hover:border-[var(--accent)] rounded-[3px] transition-all shadow-xs"
              >
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[var(--text-muted)] block font-semibold">
                    SOURCE CODE
                  </span>
                  <span className="text-[var(--text-primary)] group-hover:text-[var(--accent)] font-bold text-xs transition-colors">
                    GITHUB ↗
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)]">REPOS</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Wing: Modern Architectural Dispatch Postcard */}
        <div className="flex justify-center lg:col-span-7 lg:justify-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[650px] bg-[var(--bg-surface)] border border-[var(--border-primary)] p-4 sm:p-8 md:p-9 rounded-[4px] shadow-2xl"
          >
            {/* Telemetry Stamps (Top Right Header) */}
            <div className="hidden min-[440px]:flex absolute items-center gap-2 sm:gap-3 pointer-events-none select-none top-4 right-4 sm:top-6 sm:right-6">
              {/* Circular Verification Seal Stamp */}
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full border border-dashed border-[var(--accent)]/70 text-[var(--accent)] flex flex-col items-center justify-center font-mono text-[6px] sm:text-[7px] font-bold uppercase rotate-[-8deg]">
                <span>MUMBAI</span>
                <span className="text-[5px] sm:text-[6px] tracking-widest opacity-80">VERIFIED</span>
                <span>2026</span>
              </div>

              {/* Serrated Priority Stamp */}
              <div className="w-11 h-10 sm:w-13 sm:h-12 bg-[var(--accent)] text-[#F7F6F2] p-1 sm:p-1.5 flex flex-col justify-between items-center border border-dashed border-[#F7F6F2]/60 shadow-xs rotate-[3deg]">
                <span className="font-mono text-[5.5px] sm:text-[6px] tracking-wider uppercase font-bold">PRIORITY</span>
                <span className="text-sm sm:text-base leading-none">✉</span>
              </div>
            </div>

            {/* Header / Subject */}
            <div className="mb-5 sm:mb-6 pr-0 min-[440px]:pr-28">

              <h3 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight text-[var(--text-primary)]">
                TRANSMISSION BRIEF
              </h3>
              <p className="font-mono text-xs text-[var(--text-secondary)] mt-1">
                To: <strong className="text-[var(--text-primary)]">Dev Mistry</strong> • Software Architect, Mumbai
              </p>
            </div>

            {/* The Message Form */}
            <form onSubmit={handleSubmit} className="grid items-start grid-cols-1 gap-6 md:grid-cols-12">
              {/* Left Column: Ruled Note Writing Surface that transforms into the typewriter */}
              <div ref={textboxRef} className="flex flex-col justify-between md:col-span-7">
                <TypewriterComposer
                  isActive={isTypewriterActive}
                  value={formData.message}
                  onChange={(nextMsg) => setFormData((prev) => ({ ...prev, message: nextMsg }))}
                  onActivate={activateTypewriter}
                  onDeactivate={deactivateTypewriter}
                />
              </div>

              {/* Right Column: Sender Coordinates & Scope */}
              <div
                className={`md:col-span-5 flex flex-col justify-between space-y-4 pt-2 border-t md:border-t-0 md:border-l md:border-[var(--border-subtle)] md:pl-6 transition-opacity duration-500 ${
                  isTypewriterActive ? 'opacity-15 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div>
                  <label className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)] font-bold block mb-1">
                    FROM (YOUR NAME):
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Name / Organization"
                    className="w-full bg-transparent border-b border-[var(--border-primary)] focus:border-[var(--accent)] pb-1.5 font-mono text-base sm:text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)] font-bold block mb-1">
                    REPLY ADDRESS (EMAIL):
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@company.com"
                    className="w-full bg-transparent border-b border-[var(--border-primary)] focus:border-[var(--accent)] pb-1.5 font-mono text-base sm:text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)] font-bold block mb-1">
                    PROJECT FOCUS:
                  </label>
                  <select
                    value={formData.scope}
                    onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-primary)] focus:border-[var(--accent)] px-2 py-2 sm:py-1.5 font-mono text-base sm:text-xs text-[var(--text-primary)] focus:outline-none transition-colors rounded-[2px]"
                  >
                    <option value="Full-Stack Web Development">Full-Stack Web Development</option>
                    <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                    <option value="AI Systems">AI Systems</option>
                    <option value="Full-Time Role">Full-Time Role</option>
                    <option value="Freelance Project">Freelance Project</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                {/* Dispatch Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-[#F7F6F2] font-mono text-xs uppercase tracking-widest font-bold rounded-[3px] shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {isSubmitting
                        ? 'TRANSMITTING...'
                        : isSent
                          ? 'DISPATCH TRANSMITTED ✓'
                          : 'TRANSMIT MESSAGE →'}
                    </span>
                  </button>
                  {submitError && (
                    <p className="mt-2 font-mono text-[10px] text-red-500">
                      {submitError}
                    </p>
                  )}
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
      </motion.div>
    </div>
  );
}
