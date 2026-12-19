import * as THREE from 'three';

/**
 * Custom GLSL Optical Compact Disc Shader
 * Recreated from scratch, inspired by PaulSlocum/3dplayer's anisotropic groove shader.
 *
 * Features:
 * - True transparent polycarbonate inner clamping ring (r < 0.25)
 * - Mirror band with subtle metallic sheen (0.25 <= r < 0.34)
 * - Fine concentric micro-grooves & dual-ridge anisotropic specular diffraction
 * - Rainbow spectral dispersion reactive to shifting light & disc rotation
 * - Clean alpha-masked top label blend so silver edge rings remain visible
 */

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLightPos;
  uniform sampler2D uLabelTexture;
  uniform float uHasLabel;
  uniform float uAccentMix;
  uniform vec3 uAccentColor;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }

  float grooveSpecular(vec3 N, vec3 radialDir, vec3 L, vec3 V, float pitch, float power) {
    vec3 tiltedN = normalize(N - radialDir * pitch);
    vec3 H = normalize(L + V);
    float spec = max(dot(tiltedN, H), 0.0);
    return pow(spec, power);
  }

  void main() {
    // Disc lies in local XZ plane for CylinderGeometry top cap, or XY for Ring/Circle.
    // vUv is centered at (0.5, 0.5) spanning [0, 1].
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);

    // Discard outside disc edge and true inner spindle hole
    if (r > 1.0 || r < 0.145) {
      discard;
    }

    // Clear dark-smoked polycarbonate clamping ring
    if (r < 0.27) {
      float edgeRing = smoothstep(0.145, 0.165, r) * (1.0 - smoothstep(0.25, 0.27, r));
      float frosted = smoothstep(0.19, 0.205, r) * (1.0 - smoothstep(0.22, 0.235, r));
      vec3 polyColor = mix(vec3(0.12, 0.14, 0.13), vec3(0.32, 0.34, 0.35), frosted);
      float alpha = mix(0.45, 0.68, edgeRing * 0.4 + frosted * 0.6);
      gl_FragColor = vec4(polyColor, alpha);
      return;
    }

    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Radial direction in world plane approximation from UV
    vec2 radial2D = normalize(centered + vec2(1e-5));
    vec3 radialDir = normalize(vec3(radial2D.x, 0.0, -radial2D.y));

    // Fine concentric micro-grooves
    float fineGrooves = 0.5 + 0.5 * sin(r * 340.0);
    float macroBands = 0.5 + 0.5 * sin(r * 52.0);
    float grooveShade = mix(0.76, 1.18, fineGrooves) * mix(0.9, 1.08, macroBands);

    // Dual-ridge anisotropic specular highlights (authentic black optical disc bowtie sheen)
    float specIn = grooveSpecular(N, radialDir, L, V, 0.34, 12.0);
    float specOut = grooveSpecular(N, radialDir, L, V, -0.34, 12.0);
    float specWide = grooveSpecular(N, radialDir, L, V, 0.2, 3.6);
    float broadSheen = pow(max(dot(N, normalize(L + V)), 0.0), 22.0);

    float specTotal = clamp(specIn + specOut + specWide * 0.4, 0.0, 1.6);

    // Subtle cool prismatic glint inside the white/silver specular highlight
    float angle = atan(centered.y, centered.x);
    float hue = fract(r * 0.8 + sin(angle * 2.0 + dot(L.xz, radial2D) * 2.0) * 0.14 + 0.55);
    vec3 glintTint = hsv2rgb(vec3(hue, 0.32, 0.92));

    // Obsidian glossy black polycarbonate substrate
    vec3 blackBase = vec3(0.055, 0.062, 0.058) * grooveShade;
    vec3 foilColor = blackBase + mix(vec3(0.88, 0.91, 0.93), glintTint, 0.28) * specTotal * 0.36;
    foilColor += vec3(0.95) * broadSheen * 0.2;

    // Inner dark-chrome clamping band (0.27 - 0.34)
    if (r < 0.34) {
      float mirrorHighlight = pow(max(dot(N, normalize(L + V)), 0.0), 30.0);
      vec3 mirrorCol = mix(vec3(0.14, 0.16, 0.15), vec3(0.62, 0.65, 0.67), mirrorHighlight);
      float bandLine = smoothstep(0.325, 0.335, r) * (1.0 - smoothstep(0.335, 0.34, r));
      foilColor = mix(mirrorCol, vec3(0.03), bandLine * 0.5);
    }

    // Subtle outer rim darkening
    float outerRim = smoothstep(0.93, 0.99, r);
    foilColor = mix(foilColor, foilColor * 0.72 + vec3(0.04), outerRim);

    // Keep subtle accent ring around inner hub if label texture is present
    vec3 finalColor = foilColor;
    if (uAccentMix > 0.01) {
      float accentRing = smoothstep(0.345, 0.352, r) * (1.0 - smoothstep(0.36, 0.368, r));
      finalColor = mix(finalColor, uAccentColor, accentRing * 0.55);
    }

    // Subtle specular outer bevel rim highlight
    float edgeHighlight = smoothstep(0.975, 0.995, r);
    finalColor += vec3(0.14) * edgeHighlight;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export function createOpticalDiscMaterial(accentHex = '#C98265') {
  const uniforms = {
    uLightPos: { value: new THREE.Vector3(2.2, 3.8, 3.5) },
    uLabelTexture: { value: null },
    uHasLabel: { value: 0.0 },
    uAccentMix: { value: 0.3 },
    uAccentColor: { value: new THREE.Color(accentHex) },
    uTime: { value: 0.0 },
  };

  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    side: THREE.FrontSide,
    depthWrite: true,
  });
}
