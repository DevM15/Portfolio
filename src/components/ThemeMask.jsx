import React from 'react';
import { createPortal } from 'react-dom';

/**
 * ThemeMask:
 * Striped "shutter" curtain used as the mode transition.
 * 25 horizontal cells scale 0 -> 1.25 in a staggered wave (top & bottom toward the middle)
 * to cover the viewport in the incoming theme's background color, then collapse to reveal it.
 *
 * Kept mounted at all times (scale 0 when idle) so both the cover and reveal transitions run.
 */

const CELL_COUNT = 25;
// 0, 1, ... 12, 11, ... 0  -> wave starts at top & bottom edges and meets in the center
const CELL_INDICES = Array.from({ length: CELL_COUNT }, (_, i) =>
  i <= (CELL_COUNT - 1) / 2 ? i : CELL_COUNT - 1 - i,
);

export default function ThemeMask({ active = false, phase = 'enter', targetTheme = 'dark' }) {
  if (typeof document === 'undefined') return null;

  const isCovering = active && phase === 'enter';

  return createPortal(
    <div
      aria-hidden="true"
      className={`theme-mask ${targetTheme === 'light' ? 'theme-mask--to-light' : 'theme-mask--to-dark'}${
        isCovering ? ' is-covering' : ''
      }`}
    >
      {CELL_INDICES.map((index, cell) => (
        <div key={cell} style={{ '--i': index }} />
      ))}
    </div>,
    document.body,
  );
}
