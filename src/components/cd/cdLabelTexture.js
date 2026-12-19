import * as THREE from 'three';

/**
 * Generates high-resolution circular CD label CanvasTextures for Three.js.
 * Keeps crisp typography, subtle grain, and CORS-safe image compositing.
 */

const textureCache = new Map();

function drawFallbackPattern(ctx, size, accentColor, baseColor) {
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, baseColor || '#262B28');
  grad.addColorStop(0.55, '#191D1B');
  grad.addColorStop(1, '#101311');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric architectural arcs
  ctx.strokeStyle = `${accentColor}40`;
  ctx.lineWidth = 2;
  [0.24, 0.32, 0.39, 0.44].forEach((ratio) => {
    ctx.beginPath();
    ctx.arc(cx, cy, size * ratio, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Radial accent glow
  const glow = ctx.createRadialGradient(cx * 0.72, cy * 0.7, 10, cx, cy, size * 0.52);
  glow.addColorStop(0, `${accentColor}66`);
  glow.addColorStop(0.5, `${accentColor}1C`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
}

function drawLabelText(ctx, size, project, accentColor) {
  const cx = size / 2;
  const cy = size / 2;

  // Fine inner and outer ring accents
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.462, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `${accentColor}99`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.175, 0, Math.PI * 2);
  ctx.stroke();

  // Top metadata strip (disc number + year)
  ctx.fillStyle = 'rgba(242,240,233,0.78)';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`DISC ${project.num || '01'}  ·  ${project.year || '2026'}`, cx, size * 0.21);

  // Project Title cleanly positioned above center hole
  const title = (project.title || 'UNTITLED').toUpperCase();
  const displayTitle = title.length > 20 ? `${title.slice(0, 19)}…` : title;
  ctx.fillStyle = '#F7F6F2';
  ctx.font = '800 30px Inter, system-ui, sans-serif';
  ctx.fillText(displayTitle, cx, size * 0.285);

  // Bottom category label
  const category = (project.category || 'PROJECT').toUpperCase();
  ctx.fillStyle = accentColor;
  ctx.font = '700 16px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(category, cx, size * 0.74);

  // Small compact disc badge at bottom
  ctx.fillStyle = 'rgba(242,240,233,0.52)';
  ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('OPTICAL ARCHIVE', cx, size * 0.805);
}

function drawDiscComposite(canvas, project, img) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const accentColor = project.accent || project.color || '#C98265';
  const baseColor = project.color || '#2A312D';

  ctx.clearRect(0, 0, size, size);
  drawFallbackPattern(ctx, size, accentColor, baseColor);

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    ctx.restore();

    // Scrim for guaranteed label legibility
    const scrim = ctx.createRadialGradient(size / 2, size / 2, size * 0.14, size / 2, size / 2, size * 0.5);
    scrim.addColorStop(0, 'rgba(14,17,15,0.55)');
    scrim.addColorStop(0.65, 'rgba(14,17,15,0.68)');
    scrim.addColorStop(1, 'rgba(10,12,11,0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, size, size);
  }

  drawLabelText(ctx, size, project, accentColor);
}

export function getCDLabelTexture(project) {
  if (!project) return null;
  const cacheKey = `${project.id}:${project.title}:${project.image || ''}:${project.accent || ''}`;
  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey);
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  drawDiscComposite(canvas, project, null);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  if (project.image) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        drawDiscComposite(canvas, project, img);
        texture.needsUpdate = true;
      } catch {
        // Ignore tainted canvas errors from non-CORS hosts
      }
    };
    img.src = project.image;
  }

  textureCache.set(cacheKey, texture);
  return texture;
}

export function disposeAllCDLabelTextures() {
  textureCache.forEach((tex) => tex.dispose());
  textureCache.clear();
}
