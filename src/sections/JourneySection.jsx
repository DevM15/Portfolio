import { motion } from 'framer-motion';

const MILESTONES = [
  {
    year: '2023',
    stage: 'EDUCATION',
    focus: 'B.TECH STUDENT',
    headline: 'ST. FRANCIS INSTITUTE',
    description: 'Started the Bachelor of Technology in Electronics and Telecommunication Engineering. Current CGPA: 8.47.',
  },
  {
    year: '2025',
    stage: 'INTERNSHIP',
    focus: 'FULL-STACK SYSTEMS',
    headline: 'DIGITAL GURUJI',
    description: 'Built a Shopify AI extension with Node.js and LLM APIs. Tested across 5+ stores and 8+ themes.',
  },
  {
    year: '2025',
    stage: 'LEADERSHIP',
    focus: 'ISTE SFIT',
    headline: 'TECHNICAL EXECUTIVE',
    description: 'Built and launched the official ISTE SFIT community website and participated in college and research competitions.',
  },
  {
    year: '2026',
    stage: 'INTERNSHIP',
    focus: 'CLIENT DELIVERY',
    headline: 'HORIZON VIEW',
    description: 'Engineered a six-module CRM and shipped responsive client websites with on-time delivery and zero missed deadlines.',
  },
];

export default function JourneySection({ onBack }) {
  return (
    <div className="w-full h-full flex flex-col justify-between py-16 px-6 md:px-16 max-w-[1600px] mx-auto select-none text-[var(--text-primary)]">
      {/* Top Section Metadata */}
      <div className="flex items-center justify-between font-mono text-[11px] tracking-wider text-[var(--text-secondary)] uppercase border-b border-[var(--border-primary)] pb-4">
        <div className="flex items-center gap-3">
          <span className="text-[var(--accent)] font-bold">04 / JOURNEY</span>
          <span className="opacity-40">•</span>
          <span className="text-[var(--text-secondary)]">HORIZONTAL EVOLUTION TIMELINE</span>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            data-cursor="button"
            className="text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            ← BACK TO HOME
          </button>
        )}
      </div>

      {/* Main Horizontal Timeline Content */}
      <div className="my-auto py-8 overflow-x-auto no-scrollbar">
        <div className="flex items-stretch gap-6 min-w-[1100px] pb-4">
          {MILESTONES.map((m, idx) => (
            <motion.div
              key={m.year}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="flex-1 bg-[var(--bg-surface)] border border-[var(--border-primary)] rounded-[2px] p-6 flex flex-col justify-between shadow-xs hover:border-[var(--accent)] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[9px] text-[var(--text-secondary)] mb-4">
                  <span className="px-2 py-0.5 rounded-[1px] bg-[var(--accent)] text-[#F7F6F2] font-semibold">
                    {m.year}
                  </span>
                  <span>{m.stage}</span>
                </div>

                <div className="font-mono text-[10px] text-[var(--accent)] tracking-wider uppercase mb-1 font-semibold">
                  {m.focus}
                </div>

                <h3 className="font-display font-bold text-lg text-[var(--text-primary)] uppercase tracking-tight mb-2">
                  {m.headline}
                </h3>

                <p className="font-sans text-xs text-[var(--text-secondary)] font-normal leading-relaxed">
                  {m.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-[8px] text-[var(--text-secondary)] uppercase">
                <span>PHASE 0{idx + 1}</span>
                <span className="text-[var(--accent)]">MILESTONE</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Section Metadata */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-wider text-[var(--text-secondary)] uppercase border-t border-[var(--border-primary)] pt-4">
        <span>ARCHITECTURAL TIMELINE</span>
        <span>2023 - 2026</span>
      </div>
    </div>
  );
}
