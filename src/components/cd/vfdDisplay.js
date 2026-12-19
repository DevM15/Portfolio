import * as THREE from 'three';

/**
 * Dynamic Canvas-rendered 7-segment Vacuum Fluorescent Display (VFD)
 * Inspired by PaulSlocum/3dplayer's P3dUINumericDisplay.js
 */

const SEGMENT_MAP = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  'A': [1, 1, 1, 0, 1, 1, 1],
  'C': [1, 0, 0, 1, 1, 1, 0],
  'D': [0, 1, 1, 1, 1, 0, 1],
  'E': [1, 0, 0, 1, 1, 1, 1],
  'L': [0, 0, 0, 1, 1, 1, 0],
  'N': [0, 0, 1, 0, 1, 0, 1],
  'O': [1, 1, 1, 1, 1, 1, 0],
  'P': [1, 1, 0, 0, 1, 1, 1],
  'R': [0, 0, 0, 0, 1, 0, 1],
  'S': [1, 0, 1, 1, 0, 1, 1],
  'Y': [0, 1, 1, 1, 0, 1, 1],
  '-': [0, 0, 0, 0, 0, 0, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

function drawSevenSegmentChar(ctx, char, x, y, w, h, activeColor, ghostColor) {
  const segs = SEGMENT_MAP[char] || SEGMENT_MAP[' '];
  const t = Math.max(2.5, w * 0.17);
  const halfH = h / 2;

  const rects = [
    [x + t, y, w - t * 2, t], // a (top)
    [x + w - t, y + t * 0.7, t, halfH - t * 1.1], // b (top-right)
    [x + w - t, y + halfH + t * 0.4, t, halfH - t * 1.1], // c (bottom-right)
    [x + t, y + h - t, w - t * 2, t], // d (bottom)
    [x, y + halfH + t * 0.4, t, halfH - t * 1.1], // e (bottom-left)
    [x, y + t * 0.7, t, halfH - t * 1.1], // f (top-left)
    [x + t, y + halfH - t * 0.5, w - t * 2, t], // g (middle)
  ];

  rects.forEach((r, idx) => {
    const on = segs[idx] === 1;
    ctx.fillStyle = on ? activeColor : ghostColor;
    ctx.shadowColor = on ? activeColor : 'transparent';
    ctx.shadowBlur = on ? 8 : 0;
    ctx.fillRect(r[0], r[1], r[2], r[3]);
  });
  ctx.shadowBlur = 0;
}

export function createVFDDisplay() {
  const width = 512;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let lastSignature = '';

  function update({
    mode = 'open',
    trackNum = '00',
    elapsedSec = 0,
    totalDiscs = 0,
    title = '',
    accent = '#E08A68',
    blink = true,
  } = {}) {
    const secInt = Math.floor(elapsedSec);
    const sig = `${mode}|${trackNum}|${secInt}|${totalDiscs}|${title}|${accent}|${blink ? 1 : 0}`;
    if (sig === lastSignature || !ctx) return;
    lastSignature = sig;

    // Recessed smoked-glass backing
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#070908');
    bg.addColorStop(0.5, '#0B0F0D');
    bg.addColorStop(1, '#060807');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle phosphor grid scanlines
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1);
    }

    const active = mode === 'play' ? '#7CE5B7' : accent;
    const ghost = 'rgba(255,255,255,0.045)';

    // Top indicator row
    ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textBaseline = 'top';
    const badges = [
      { label: 'DISC', on: mode === 'play' || mode === 'pause' || mode === 'load', x: 24 },
      { label: 'PLAY', on: mode === 'play', x: 80 },
      { label: 'PAUSE', on: mode === 'pause', x: 138 },
      { label: 'OPEN', on: mode === 'open', x: 206 },
      { label: 'LOAD', on: mode === 'load', x: 266 },
    ];
    badges.forEach((b) => {
      ctx.fillStyle = b.on ? active : 'rgba(255,255,255,0.12)';
      ctx.shadowColor = b.on ? active : 'transparent';
      ctx.shadowBlur = b.on ? 6 : 0;
      ctx.fillText(b.label, b.x, 14);
    });
    ctx.shadowBlur = 0;

    // Right top track count label
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.textAlign = 'right';
    ctx.fillText('TRACK', width - 24, 14);
    ctx.textAlign = 'left';

    // 7-segment display readout
    let mainText = 'OPEN';
    let showColon = false;
    if (mode === 'load') {
      mainText = 'LOAD';
    } else if (mode === 'play' || mode === 'pause') {
      const mm = String(Math.floor(secInt / 60)).padStart(2, '0').slice(-2);
      const ss = String(secInt % 60).padStart(2, '0');
      mainText = `${mm}${ss}`;
      showColon = mode === 'play' ? blink : true;
    } else if (mode === 'stop') {
      mainText = '----';
    }

    const startX = 28;
    const digitY = 44;
    const digitW = 30;
    const digitH = 54;

    if (mode === 'play' || mode === 'pause') {
      drawSevenSegmentChar(ctx, mainText[0], startX, digitY, digitW, digitH, active, ghost);
      drawSevenSegmentChar(ctx, mainText[1], startX + 38, digitY, digitW, digitH, active, ghost);

      // Colon
      ctx.fillStyle = showColon ? active : ghost;
      ctx.shadowColor = showColon ? active : 'transparent';
      ctx.shadowBlur = showColon ? 8 : 0;
      ctx.fillRect(startX + 76, digitY + 14, 6, 7);
      ctx.fillRect(startX + 76, digitY + 34, 6, 7);
      ctx.shadowBlur = 0;

      drawSevenSegmentChar(ctx, mainText[2], startX + 90, digitY, digitW, digitH, active, ghost);
      drawSevenSegmentChar(ctx, mainText[3], startX + 128, digitY, digitW, digitH, active, ghost);
    } else {
      for (let i = 0; i < 4; i++) {
        drawSevenSegmentChar(ctx, mainText[i] || ' ', startX + i * 40, digitY, digitW, digitH, active, ghost);
      }
    }

    // Track number on right side (2 big digits)
    const rightTrack = mode === 'open'
      ? String(totalDiscs || 0).padStart(2, '0').slice(-2)
      : String(trackNum || '01').padStart(2, '0').slice(-2);
    drawSevenSegmentChar(ctx, rightTrack[0], width - 102, digitY, 30, digitH, accent, ghost);
    drawSevenSegmentChar(ctx, rightTrack[1], width - 62, digitY, 30, digitH, accent, ghost);

    // Bottom subtle marquee text
    ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(242,240,233,0.68)';
    const footerText = title
      ? title.toUpperCase().slice(0, 34)
      : mode === 'open'
        ? 'INSERT OR DROP A DISC'
        : 'READY';
    ctx.fillText(footerText, 24, 108);

    texture.needsUpdate = true;
  }

  function dispose() {
    texture.dispose();
  }

  update();
  return { texture, update, dispose };
}
