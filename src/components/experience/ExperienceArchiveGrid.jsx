import { motion } from 'framer-motion';

export default function ExperienceArchiveGrid({ items, onInspect }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
      {items.map((item, idx) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: idx * 0.08 }}
          onClick={() => onInspect(idx)}
          data-cursor="button"
          className="group p-7 bg-[var(--bg-surface)] border border-[var(--border-primary)] rounded-[2px] flex flex-col justify-between shadow-xs hover:border-[var(--accent)] transition-colors cursor-pointer min-h-[340px]"
        >
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] tracking-wider uppercase mb-3">
              <span className="text-[var(--accent)] font-semibold">
                {`${item.id} // ${item.badge}`}
              </span>
              <span className="text-[var(--text-secondary)]">{item.period}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] uppercase tracking-tight leading-none mb-1">
              {item.company}
            </h3>

            <div className="font-mono text-[11px] text-[var(--text-secondary)] uppercase tracking-wider mb-4">
              {item.role} <span className="opacity-40">•</span> {item.location}
            </div>

            <p className="font-sans text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
              {item.summary}
            </p>
          </div>

          <div>
            <div className="grid grid-cols-3 gap-3 py-3 border-y border-[var(--border-subtle)] mb-4">
              {item.metrics.map((metric) => (
                <div key={metric.label}>
                  <div className="font-display text-lg font-bold text-[var(--accent)] leading-none">
                    {metric.value}{metric.suffix}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-secondary)] mt-1">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
              <span className="text-[var(--text-secondary)]">{item.technologies.slice(0, 3).join(' · ')}</span>
              <span className="text-[var(--accent)] group-hover:translate-x-1 transition-transform">
                OPEN DOSSIER ↗
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
