import * as THREE from 'three';
import { createOpticalDiscMaterial } from './cdShader';
import { createVFDDisplay } from './vfdDisplay';

/**
 * Generates a subtle brushed anodized aluminum CanvasTexture
 * calibrated to avoid crushed blacks without requiring an external HDRI.
 */
function createBrushedMetalTexture(isDark = true) {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isDark ? '#38403B' : '#DFDCD3';
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y++) {
    const variance = (Math.sin(y * 12.9898) * 43758.5453) % 1;
    const alpha = Math.abs(variance) * (isDark ? 0.08 : 0.06);
    ctx.fillStyle = variance > 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(0, y, w, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp top-mounted tactile button cap texture.
 */
function createButtonCapTexture(symbol, isDark = true) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isDark ? '#2B322E' : '#EAE6DD';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(30,34,31,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, size - 8, size - 8);

  ctx.fillStyle = isDark ? '#F2F0E9' : '#252A27';
  ctx.font = '700 42px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, size / 2, size / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Top deck silk-screen branding label.
 */
function createBrandingTexture(isDark = true) {
  const w = 512;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = isDark ? 'rgba(242,240,233,0.92)' : 'rgba(37,42,39,0.9)';
  ctx.font = '800 28px Inter, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('CDP-01', 12, h / 2);

  ctx.fillStyle = isDark ? '#E08A68' : '#B96F52';
  ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('TRANSPARENT TOP DECK', 142, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Subtle glossy reflection streak overlay for the clear acrylic top window.
 */
function createGlassSheenTexture() {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  grad.addColorStop(0.2, 'rgba(255,255,255,0.08)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.18)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.0)');
  grad.addColorStop(0.78, 'rgba(255,255,255,0.07)');
  grad.addColorStop(0.86, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle etched corner crosshairs on the glass lid
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  const m = 22;
  const len = 18;
  // top-left
  ctx.beginPath(); ctx.moveTo(m, m + len); ctx.lineTo(m, m); ctx.lineTo(m + len, m); ctx.stroke();
  // top-right
  ctx.beginPath(); ctx.moveTo(w - m - len, m); ctx.lineTo(w - m, m); ctx.lineTo(w - m, m + len); ctx.stroke();
  // bottom-left
  ctx.beginPath(); ctx.moveTo(m, h - m - len); ctx.lineTo(m, h - m); ctx.lineTo(m + len, h - m); ctx.stroke();
  // bottom-right
  ctx.beginPath(); ctx.moveTo(w - m - len, h - m); ctx.lineTo(w - m, h - m); ctx.lineTo(w - m, h - m - len); ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCDPlayerRig(isDark = true, accentHex = '#C98265') {
  const disposables = [];
  const root = new THREE.Group();

  // Calibrated brushed aluminum PBR materials (low metalness so they read crisply with lights)
  const brushedTex = createBrushedMetalTexture(isDark);
  disposables.push(brushedTex);

  const chassisMat = new THREE.MeshStandardMaterial({
    map: brushedTex,
    color: isDark ? 0x626b65 : 0xf4f1ea,
    metalness: isDark ? 0.28 : 0.12,
    roughness: isDark ? 0.48 : 0.56,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x262c28 : 0x3b423e,
    metalness: 0.3,
    roughness: 0.42,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x181d1a : 0x262b28,
    metalness: 0.15,
    roughness: 0.72,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc2c8c4,
    metalness: 0.6,
    roughness: 0.3,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    metalness: 0.28,
    roughness: 0.38,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.16,
  });
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x121513,
    roughness: 0.9,
  });
  disposables.push(chassisMat, bezelMat, interiorMat, steelMat, accentMat, footMat);

  // Dimensions
  const W = 4.25;
  const H = 0.62;
  const D = 3.2;
  const wallT = 0.26;
  const floorY = -H / 2 + 0.08;

  // 1. Hollow Chassis Tub (base + 4 surrounding walls so top interior is truly visible!)
  const baseGeo = new THREE.BoxGeometry(W, 0.14, D);
  const baseMesh = new THREE.Mesh(baseGeo, interiorMat);
  baseMesh.position.y = -H / 2 + 0.07;
  baseMesh.receiveShadow = true;
  root.add(baseMesh);
  disposables.push(baseGeo);

  // Left wall
  const sideWallGeo = new THREE.BoxGeometry(wallT, H, D);
  const leftWall = new THREE.Mesh(sideWallGeo, chassisMat);
  leftWall.position.set(-W / 2 + wallT / 2, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  root.add(leftWall);

  // Right control deck panel (wider to hold VFD display & top-mounted buttons!)
  const rightDeckW = 1.48;
  const rightWallGeo = new THREE.BoxGeometry(rightDeckW, H, D);
  const rightWall = new THREE.Mesh(rightWallGeo, chassisMat);
  rightWall.position.set(W / 2 - rightDeckW / 2, 0, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  root.add(rightWall);
  disposables.push(sideWallGeo, rightWallGeo);

  // Back wall
  const backW = W - wallT - rightDeckW;
  const backWallGeo = new THREE.BoxGeometry(backW, H, 0.34);
  const backWall = new THREE.Mesh(backWallGeo, chassisMat);
  backWall.position.set(-W / 2 + wallT + backW / 2, 0, -D / 2 + 0.17);
  backWall.receiveShadow = true;
  root.add(backWall);
  disposables.push(backWallGeo);

  // Front top rail above tray slot (leaves open slot below for sliding tray!)
  const frontTopRailGeo = new THREE.BoxGeometry(backW, 0.22, 0.32);
  const frontTopRail = new THREE.Mesh(frontTopRailGeo, chassisMat);
  frontTopRail.position.set(-W / 2 + wallT + backW / 2, H / 2 - 0.11, D / 2 - 0.16);
  root.add(frontTopRail);
  disposables.push(frontTopRailGeo);

  // Front bottom chin below tray slot
  const frontChinGeo = new THREE.BoxGeometry(backW, 0.1, 0.32);
  const frontChin = new THREE.Mesh(frontChinGeo, bezelMat);
  frontChin.position.set(-W / 2 + wallT + backW / 2, -H / 2 + 0.05, D / 2 - 0.16);
  root.add(frontChin);
  disposables.push(frontChinGeo);

  // Subtle accent hairline separating left bay window from right control deck
  const dividerGeo = new THREE.BoxGeometry(0.035, H + 0.015, D - 0.04);
  const divider = new THREE.Mesh(dividerGeo, accentMat);
  divider.position.set(W / 2 - rightDeckW, 0.005, 0);
  root.add(divider);
  disposables.push(dividerGeo);

  // Outer perimeter metallic rim trim around the top deck
  const rimH = 0.04;
  const rimTopGeo = new THREE.BoxGeometry(W + 0.06, rimH, 0.06);
  const rimBack = new THREE.Mesh(rimTopGeo, bezelMat);
  rimBack.position.set(0, H / 2 + rimH / 2, -D / 2);
  const rimFront = new THREE.Mesh(rimTopGeo, bezelMat);
  rimFront.position.set(0, H / 2 + rimH / 2, D / 2);
  root.add(rimBack, rimFront);

  const rimSideGeo = new THREE.BoxGeometry(0.06, rimH, D + 0.06);
  const rimLeft = new THREE.Mesh(rimSideGeo, bezelMat);
  rimLeft.position.set(-W / 2, H / 2 + rimH / 2, 0);
  const rimRight = new THREE.Mesh(rimSideGeo, bezelMat);
  rimRight.position.set(W / 2, H / 2 + rimH / 2, 0);
  root.add(rimLeft, rimRight);
  disposables.push(rimTopGeo, rimSideGeo);

  // 4 isolation feet
  const footGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.1, 20);
  [
    [-W / 2 + 0.36, -H / 2 - 0.04, D / 2 - 0.36],
    [W / 2 - 0.36, -H / 2 - 0.04, D / 2 - 0.36],
    [-W / 2 + 0.36, -H / 2 - 0.04, -D / 2 + 0.36],
    [W / 2 - 0.36, -H / 2 - 0.04, -D / 2 + 0.36],
  ].forEach(([fx, fy, fz]) => {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, fy, fz);
    root.add(foot);
  });
  disposables.push(footGeo);

  // 2. Internal Optical Transport Mechanics (visible through transparent top!)
  const bayCenterX = -W / 2 + wallT + backW / 2;
  const railGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.55, 12);
  railGeo.rotateX(Math.PI / 2);
  const railL = new THREE.Mesh(railGeo, steelMat);
  railL.position.set(bayCenterX - 0.18, floorY + 0.055, 0.18);
  const railR = new THREE.Mesh(railGeo, steelMat);
  railR.position.set(bayCenterX + 0.18, floorY + 0.055, 0.18);
  root.add(railL, railR);
  disposables.push(railGeo);

  // Optical pickup laser sled & glowing red/blue lens
  const sledGeo = new THREE.BoxGeometry(0.46, 0.06, 0.34);
  const sled = new THREE.Mesh(sledGeo, bezelMat);
  sled.position.set(bayCenterX, floorY + 0.065, 0.42);
  root.add(sled);
  disposables.push(sledGeo);

  const lensGeo = new THREE.CylinderGeometry(0.055, 0.065, 0.04, 18);
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.9,
    roughness: 0.15,
  });
  const lens = new THREE.Mesh(lensGeo, lensMat);
  lens.position.set(bayCenterX, floorY + 0.1, 0.42);
  root.add(lens);
  disposables.push(lensGeo, lensMat);

  // Subtle ambient interior bay lighting strip (makes the transparent top pop!)
  const bayStripGeo = new THREE.BoxGeometry(backW - 0.16, 0.025, 0.04);
  const bayStripMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.55,
  });
  const bayStrip = new THREE.Mesh(bayStripGeo, bayStripMat);
  bayStrip.position.set(bayCenterX, floorY + 0.22, -D / 2 + 0.36);
  root.add(bayStrip);
  disposables.push(bayStripGeo, bayStripMat);

  // 3. Top Control Deck (Right side, facing straight UP for crisp top-view legibility!)
  const deckX = W / 2 - rightDeckW / 2;
  const deckTopY = H / 2 + 0.008;

  // Brand decal at top of right deck
  const brandTex = createBrandingTexture(isDark);
  const brandGeo = new THREE.PlaneGeometry(1.24, 0.16);
  brandGeo.rotateX(-Math.PI / 2);
  const brandMat = new THREE.MeshBasicMaterial({ map: brandTex, transparent: true });
  const brandMesh = new THREE.Mesh(brandGeo, brandMat);
  brandMesh.position.set(deckX, deckTopY + 0.005, -1.16);
  root.add(brandMesh);
  disposables.push(brandTex, brandGeo, brandMat);

  // Recessed smoked-glass VFD Display (top-facing!)
  const vfd = createVFDDisplay();
  disposables.push(vfd);

  const vfdBezelGeo = new THREE.BoxGeometry(1.26, 0.035, 0.44);
  const vfdBezel = new THREE.Mesh(vfdBezelGeo, bezelMat);
  vfdBezel.position.set(deckX, deckTopY, -0.58);
  root.add(vfdBezel);
  disposables.push(vfdBezelGeo);

  const vfdScreenGeo = new THREE.PlaneGeometry(1.16, 0.32);
  vfdScreenGeo.rotateX(-Math.PI / 2);
  const vfdScreenMat = new THREE.MeshBasicMaterial({ map: vfd.texture });
  const vfdScreen = new THREE.Mesh(vfdScreenGeo, vfdScreenMat);
  vfdScreen.position.set(deckX, deckTopY + 0.02, -0.58);
  root.add(vfdScreen);
  disposables.push(vfdScreenGeo, vfdScreenMat);

  // 4 Emissive Status LEDs on top deck
  const ledGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.035, 16);
  const createTopLed = (colorHex, x, z) => {
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.2,
      roughness: 0.25,
    });
    const mesh = new THREE.Mesh(ledGeo, mat);
    mesh.position.set(x, deckTopY + 0.012, z);
    root.add(mesh);
    disposables.push(mat);
    return mat;
  };
  disposables.push(ledGeo);

  const powerLedMat = createTopLed(0x5be0a5, deckX - 0.42, 0.02);
  const playLedMat = createTopLed(0x5be0a5, deckX - 0.14, 0.02);
  const pauseLedMat = createTopLed(0xf5b15d, deckX + 0.14, 0.02);
  const trayLedMat = createTopLed(new THREE.Color(accentHex).getHex(), deckX + 0.42, 0.02);

  // 4 Top-Mounted Tactile 3D Transport Buttons (2x2 clean grid)
  const interactiveButtons = [];
  const btnConfigs = [
    { action: 'prev', symbol: '◀◀', x: deckX - 0.31, z: 0.48 },
    { action: 'next', symbol: '▶▶', x: deckX + 0.31, z: 0.48 },
    { action: 'togglePlay', symbol: '▶', x: deckX - 0.31, z: 0.96 },
    { action: 'eject', symbol: '⏏', x: deckX + 0.31, z: 0.96 },
  ];
  const btnGeo = new THREE.BoxGeometry(0.52, 0.075, 0.36);
  disposables.push(btnGeo);

  btnConfigs.forEach((cfg) => {
    const capTex = createButtonCapTexture(cfg.symbol, isDark);
    const sideMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x202622 : 0xcbc5b9,
      metalness: 0.25,
      roughness: 0.5,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: capTex,
      metalness: 0.12,
      roughness: 0.38,
    });
    // BoxGeometry material order: +x, -x, +y (top!), -y, +z, -z
    const mats = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
    const mesh = new THREE.Mesh(btnGeo, mats);
    const restY = deckTopY + 0.032;
    mesh.position.set(cfg.x, restY, cfg.z);
    mesh.userData = { action: cfg.action, restY, pressed: false, hover: false };
    root.add(mesh);
    interactiveButtons.push(mesh);
    disposables.push(capTex, sideMat, topMat);
  });

  // 4. Motorized Sliding CD Tray Group (sits inside the hollow bay!)
  const trayGroup = new THREE.Group();
  const TRAY_CLOSED_Z = 0.0;
  const TRAY_OPEN_Z = 2.72;
  trayGroup.position.set(bayCenterX, floorY + 0.16, TRAY_CLOSED_Z);
  root.add(trayGroup);

  // Tray frame plate
  const trayPlateGeo = new THREE.BoxGeometry(2.28, 0.055, 2.3);
  const trayPlateMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x202622 : 0x2f3531,
    metalness: 0.22,
    roughness: 0.62,
  });
  const trayPlate = new THREE.Mesh(trayPlateGeo, trayPlateMat);
  trayPlate.castShadow = true;
  trayPlate.receiveShadow = true;
  trayGroup.add(trayPlate);
  disposables.push(trayPlateGeo, trayPlateMat);

  // Tray front drawer lip bezel
  const lipGeo = new THREE.BoxGeometry(backW - 0.04, 0.16, 0.12);
  const lipMesh = new THREE.Mesh(lipGeo, bezelMat);
  lipMesh.position.set(0, 0.02, 1.24);
  trayGroup.add(lipMesh);
  disposables.push(lipGeo);

  // Accent indicator strip along tray front lip
  const lipStripGeo = new THREE.BoxGeometry(0.76, 0.028, 0.02);
  const lipStripMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  const lipStrip = new THREE.Mesh(lipStripGeo, lipStripMat);
  lipStrip.position.set(0, 0.02, 1.305);
  trayGroup.add(lipStrip);
  disposables.push(lipStripGeo, lipStripMat);

  // Recessed circular platter well
  const wellGeo = new THREE.RingGeometry(0.18, 1.02, 64);
  wellGeo.rotateX(-Math.PI / 2);
  const wellMat = new THREE.MeshStandardMaterial({
    color: 0x0f1311,
    roughness: 0.72,
    metalness: 0.2,
  });
  const wellMesh = new THREE.Mesh(wellGeo, wellMat);
  wellMesh.position.set(0, 0.03, 0.0);
  trayGroup.add(wellMesh);
  disposables.push(wellGeo, wellMat);

  // Outer silver trim ring around platter well
  const ringGeo = new THREE.RingGeometry(0.99, 1.03, 64);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x5c665f, transparent: true, opacity: 0.8 });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.set(0, 0.033, 0.0);
  trayGroup.add(ringMesh);
  disposables.push(ringGeo, ringMat);

  // Center magnetic spindle chuck
  const spindleGeo = new THREE.CylinderGeometry(0.115, 0.14, 0.09, 32);
  const spindle = new THREE.Mesh(spindleGeo, steelMat);
  spindle.position.set(0, 0.055, 0.0);
  trayGroup.add(spindle);
  disposables.push(spindleGeo);

  // 5. 3D Optical Compact Disc (custom GLSL diffraction shader)
  const discGroup = new THREE.Group();
  discGroup.position.set(0, 0.068, 0.0);
  trayGroup.add(discGroup);

  const cdTopGeo = new THREE.CircleGeometry(0.96, 72);
  cdTopGeo.rotateX(-Math.PI / 2);
  const cdMat = createOpticalDiscMaterial(accentHex);
  const cdTopMesh = new THREE.Mesh(cdTopGeo, cdMat);
  discGroup.add(cdTopMesh);
  disposables.push(cdTopGeo, cdMat);

  // Subtle polycarbonate outer rim
  const cdRimGeo = new THREE.CylinderGeometry(0.96, 0.96, 0.02, 72, 1, true);
  const cdRimMat = new THREE.MeshStandardMaterial({
    color: 0xe6e8e4,
    metalness: 0.45,
    roughness: 0.2,
    transparent: true,
    opacity: 0.8,
  });
  const cdRim = new THREE.Mesh(cdRimGeo, cdRimMat);
  cdRim.position.y = -0.01;
  discGroup.add(cdRim);
  disposables.push(cdRimGeo, cdRimMat);

  discGroup.visible = false;

  // 6. Crystal-Clear Transparent Top Glass Window Lid!
  // Covers the bay opening so the inserted CD is fully visible from above while spinning.
  const glassW = backW - 0.06;
  const glassD = D - 0.68;
  const glassGeo = new THREE.PlaneGeometry(glassW, glassD);
  glassGeo.rotateX(-Math.PI / 2);
  const glassSheenTex = createGlassSheenTexture();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? 0xd8ebe2 : 0xf4f8f6,
    map: glassSheenTex,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  });
  const glassLid = new THREE.Mesh(glassGeo, glassMat);
  glassLid.position.set(bayCenterX, H / 2 + 0.012, 0.01);
  root.add(glassLid);
  disposables.push(glassGeo, glassSheenTex, glassMat);

  // Subtle inner metallic frame around the glass window
  const frameBarGeoH = new THREE.BoxGeometry(glassW + 0.06, 0.025, 0.045);
  const frameTop = new THREE.Mesh(frameBarGeoH, steelMat);
  frameTop.position.set(bayCenterX, H / 2 + 0.016, 0.01 - glassD / 2);
  const frameBot = new THREE.Mesh(frameBarGeoH, steelMat);
  frameBot.position.set(bayCenterX, H / 2 + 0.016, 0.01 + glassD / 2);
  root.add(frameTop, frameBot);
  disposables.push(frameBarGeoH);

  // Balanced studio lighting rig (bright enough that every brushed bevel & interior detail pops!)
  const setupLights = (scene) => {
    const hemi = new THREE.HemisphereLight(
      isDark ? 0xf2f4f0 : 0xffffff,
      isDark ? 0x3b443e : 0xbfb8aa,
      isDark ? 1.25 : 1.35,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff9f2, isDark ? 1.9 : 1.65);
    keyLight.position.set(2.8, 7.2, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(accentHex), isDark ? 0.85 : 0.55);
    rimLight.position.set(-4.2, 4.0, -3.2);
    scene.add(rimLight);

    const bayLight = new THREE.PointLight(0xffffff, isDark ? 1.4 : 0.8, 6);
    bayLight.position.set(bayCenterX, 1.4, 0.3);
    scene.add(bayLight);

    return { keyLight, rimLight, bayLight };
  };

  const dispose = () => {
    disposables.forEach((item) => {
      if (item && typeof item.dispose === 'function') item.dispose();
    });
  };

  return {
    root,
    trayGroup,
    discGroup,
    cdMat,
    vfd,
    lipStripMat,
    powerLedMat,
    playLedMat,
    pauseLedMat,
    trayLedMat,
    interactiveButtons,
    TRAY_CLOSED_Z,
    TRAY_OPEN_Z,
    setupLights,
    dispose,
  };
}
