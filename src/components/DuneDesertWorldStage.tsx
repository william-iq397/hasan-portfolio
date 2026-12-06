import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import type { SceneConfig } from '../types/portfolio';

export interface DuneDesertStageHandle {
  flyToChapter: (
    targetIndex: number,
    onMidpoint?: () => void,
    onComplete?: () => void
  ) => void;
  diveIntoVision: (onMidpoint?: () => void) => void;
  returnFromVision: () => void;
  nudgeOrbit: (yawAngle: number) => void;
}

interface DuneDesertWorldStageProps {
  scenes: SceneConfig[];
  scrollProgressRef: React.MutableRefObject<number>;
  pointerOffsetRef: React.MutableRefObject<{ x: number; y: number }>;
  pointerViewport: { x: number; y: number };
  activeSceneIndex: number;
  reducedMotion: boolean;
}

interface ChapterCameraPose {
  pos: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  zenith: THREE.Color;
  horizon: THREE.Color;
  sand: THREE.Color;
  shadow: THREE.Color;
  sunColor: THREE.Color;
  sunDir: THREE.Vector3;
  fogDensity: number;
  eclipseAmount: number;
  nightFactor: number;
}

const CHAPTER_POSES: ChapterCameraPose[] = [
  // 0: Home — sweeping low over sunlit desert dunes with high golden sun
  {
    pos: new THREE.Vector3(-12, 9.5, 62),
    lookAt: new THREE.Vector3(4, 9.5, -35),
    fov: 49,
    zenith: new THREE.Color('#141118'),
    horizon: new THREE.Color('#CE8446'),
    sand: new THREE.Color('#CE8C4B'),
    shadow: new THREE.Color('#19120F'),
    sunColor: new THREE.Color('#FFE0A3'),
    sunDir: new THREE.Vector3(0.22, 0.34, -0.91).normalize(),
    fogDensity: 0.0044,
    eclipseAmount: 0.0,
    nightFactor: 0.05,
  },
  // 1: About — sweeps around western ridge facing sculpted sandstone mesas
  {
    pos: new THREE.Vector3(-48, 13.5, 24),
    lookAt: new THREE.Vector3(-18, 12.5, -24),
    fov: 46,
    zenith: new THREE.Color('#19120F'),
    horizon: new THREE.Color('#D99352'),
    sand: new THREE.Color('#D69450'),
    shadow: new THREE.Color('#16100D'),
    sunColor: new THREE.Color('#FFE6B5'),
    sunDir: new THREE.Vector3(-0.28, 0.38, -0.88).normalize(),
    fogDensity: 0.0048,
    eclipseAmount: 0.0,
    nightFactor: 0.04,
  },
  // 2: Experience — glides into shadowed canyon spires with crisp sunlit contrast
  {
    pos: new THREE.Vector3(28, 8.8, 18),
    lookAt: new THREE.Vector3(44, 11.5, -32),
    fov: 48,
    zenith: new THREE.Color('#0B101A'),
    horizon: new THREE.Color('#4A6984'),
    sand: new THREE.Color('#9A785A'),
    shadow: new THREE.Color('#0D121B'),
    sunColor: new THREE.Color('#F2C58A'),
    sunDir: new THREE.Vector3(0.36, 0.35, -0.86).normalize(),
    fogDensity: 0.0052,
    eclipseAmount: 0.25,
    nightFactor: 0.24,
  },
  // 3: Projects — climbs high above desert ridges following soaring desert falcons
  {
    pos: new THREE.Vector3(16, 25.0, 4),
    lookAt: new THREE.Vector3(-6, 16.5, -54),
    fov: 54,
    zenith: new THREE.Color('#15121B'),
    horizon: new THREE.Color('#C47542'),
    sand: new THREE.Color('#CA8345'),
    shadow: new THREE.Color('#171215'),
    sunColor: new THREE.Color('#FFD088'),
    sunDir: new THREE.Vector3(-0.14, 0.33, -0.93).normalize(),
    fogDensity: 0.0042,
    eclipseAmount: 0.12,
    nightFactor: 0.12,
  },
  // 4: Skills — wide desert basin beneath high radiant solar eclipse
  {
    pos: new THREE.Vector3(-20, 15.5, -42),
    lookAt: new THREE.Vector3(4, 21.0, -135),
    fov: 48,
    zenith: new THREE.Color('#0A0C16'),
    horizon: new THREE.Color('#7C5944'),
    sand: new THREE.Color('#A6764E'),
    shadow: new THREE.Color('#0E1019'),
    sunColor: new THREE.Color('#F7BA64'),
    sunDir: new THREE.Vector3(0.08, 0.36, -0.93).normalize(),
    fogDensity: 0.004,
    eclipseAmount: 0.92,
    nightFactor: 0.48,
  },
  // 5: Contact — ascends high overlooking quiet nocturnal desert horizon
  {
    pos: new THREE.Vector3(40, 32.0, -20),
    lookAt: new THREE.Vector3(-12, 12.0, -82),
    fov: 52,
    zenith: new THREE.Color('#06070D'),
    horizon: new THREE.Color('#2E3F54'),
    sand: new THREE.Color('#785F49'),
    shadow: new THREE.Color('#090A10'),
    sunColor: new THREE.Color('#E3A659'),
    sunDir: new THREE.Vector3(-0.18, 0.29, -0.94).normalize(),
    fogDensity: 0.0046,
    eclipseAmount: 0.78,
    nightFactor: 0.68,
  },
];

// Analytical JS mirror of the GLSL heightfield so rock formations sit flush in dunes
function fract(x: number): number {
  return x - Math.floor(x);
}
function hash2(x: number, z: number): number {
  return fract(Math.sin(x * 127.1 + z * 311.7) * 43758.5453123);
}
function noise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
function sampleDuneHeight(x: number, z: number): number {
  const w1 = noise2(x * 0.018, z * 0.018) * 18.0;
  const phase1 = x * 0.055 + z * 0.025 + Math.sin(z * 0.032) * 1.4;
  const ridge1 = Math.pow(1.0 - Math.abs(Math.sin(phase1)), 1.45) * 9.5;
  const phase2 = x * 0.028 - z * 0.048 + Math.cos(x * 0.025) * 1.1;
  const ridge2 = Math.pow(1.0 - Math.abs(Math.sin(phase2)), 1.3) * 6.2;
  const fine = noise2(x * 0.075, z * 0.075) * 2.1;
  const dx = x - 38;
  const dz = z + 20;
  const valley = Math.exp(-(dx * dx + dz * dz) / 950) * -4.2;
  return w1 + ridge1 + ridge2 + fine + valley - 12.0;
}

// Sculpted weathered sandstone mesa / rock spire geometry (replaces primitive boxes)
function createSandstoneRockGeometry(
  topRadius: number,
  bottomRadius: number,
  height: number,
  seed: number
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(
    topRadius,
    bottomRadius,
    height,
    28,
    20,
    false
  );
  const posAttr = geo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const angle = Math.atan2(z, x);
    const yNorm = (y + height * 0.5) / height;

    // Sedimentary rock strata ledges + rugged natural crag ridges
    const strata = Math.sin(y * 1.15 + seed) * 0.14;
    const flutes = Math.sin(angle * 5.0 + seed * 2.1) * 0.18 +
      Math.cos(angle * 9.0 - y * 0.22 + seed) * 0.09;
    const taperBias = 1.0 - yNorm * 0.18;
    const scale = Math.max(0.45, (1.0 + strata + flutes) * taperBias);

    posAttr.setX(i, x * scale);
    posAttr.setZ(i, z * scale);
    // Subtle jagged ridge top
    if (yNorm > 0.92) {
      posAttr.setY(i, y + Math.sin(angle * 3.0 + seed) * 1.4);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

interface BirdRig {
  root: THREE.Group;
  leftInner: THREE.Group;
  leftOuter: THREE.Group;
  rightInner: THREE.Group;
  rightOuter: THREE.Group;
  tail: THREE.Mesh;
}

function createRealisticBird(
  scale: number,
  bodyMat: THREE.Material,
  wingMat: THREE.Material,
  beakMat: THREE.Material,
  disposableGeos: THREE.BufferGeometry[]
): BirdRig {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Sleek aerodynamic avian torso
  const bodyGeo = new THREE.SphereGeometry(0.3, 16, 12);
  bodyGeo.scale(0.82, 0.72, 2.45);
  disposableGeos.push(bodyGeo);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  root.add(body);

  // Neck + sculpted raptor head
  const headGeo = new THREE.SphereGeometry(0.155, 14, 10);
  headGeo.scale(0.88, 0.92, 1.35);
  disposableGeos.push(headGeo);
  const head = new THREE.Mesh(headGeo, bodyMat);
  head.position.set(0, 0.09, 0.76);
  root.add(head);

  // Curved falcon beak
  const beakGeo = new THREE.ConeGeometry(0.052, 0.24, 8);
  beakGeo.rotateX(Math.PI * 0.56);
  disposableGeos.push(beakGeo);
  const beak = new THREE.Mesh(beakGeo, beakMat);
  beak.position.set(0, 0.04, 0.98);
  root.add(beak);

  // Fanned feathered tail
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(-0.36, -0.82);
  tailShape.quadraticCurveTo(0, -0.96, 0.36, -0.82);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.025,
    bevelEnabled: false,
  });
  tailGeo.rotateX(Math.PI / 2);
  disposableGeos.push(tailGeo);
  const tail = new THREE.Mesh(tailGeo, wingMat);
  tail.position.set(0, 0.03, -0.62);
  root.add(tail);

  // Sculpted curved inner wing + swept primary-feathered outer pinion
  const makeInnerWingGeo = (side: 1 | -1) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.24);
    s.quadraticCurveTo(side * 0.65, 0.38, side * 1.32, 0.2);
    s.lineTo(side * 1.32, -0.28);
    // Subtle scalloped secondary feathers along trailing edge
    s.quadraticCurveTo(side * 0.85, -0.34, side * 0.45, -0.26);
    s.quadraticCurveTo(side * 0.2, -0.22, 0, -0.24);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    disposableGeos.push(g);
    return g;
  };

  const makeOuterWingGeo = (side: 1 | -1) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.2);
    // Swept falcon leading edge
    s.quadraticCurveTo(side * 0.78, 0.14, side * 1.38, -0.26);
    // Stepped primary feather tips
    s.lineTo(side * 1.18, -0.36);
    s.lineTo(side * 0.95, -0.31);
    s.lineTo(side * 0.72, -0.38);
    s.lineTo(side * 0.42, -0.32);
    s.lineTo(0, -0.28);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.026, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    disposableGeos.push(g);
    return g;
  };

  const leftInner = new THREE.Group();
  leftInner.position.set(-0.18, 0.08, 0.14);
  leftInner.add(new THREE.Mesh(makeInnerWingGeo(-1), wingMat));
  const leftOuter = new THREE.Group();
  leftOuter.position.set(-1.3, 0, 0);
  leftOuter.add(new THREE.Mesh(makeOuterWingGeo(-1), wingMat));
  leftInner.add(leftOuter);
  root.add(leftInner);

  const rightInner = new THREE.Group();
  rightInner.position.set(0.18, 0.08, 0.14);
  rightInner.add(new THREE.Mesh(makeInnerWingGeo(1), wingMat));
  const rightOuter = new THREE.Group();
  rightOuter.position.set(1.3, 0, 0);
  rightOuter.add(new THREE.Mesh(makeOuterWingGeo(1), wingMat));
  rightInner.add(rightOuter);
  root.add(rightInner);

  return { root, leftInner, leftOuter, rightInner, rightOuter, tail };
}

const TERRAIN_VERTEX = `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float duneHeight(vec2 p, out float crestOut) {
    float w1 = noise2(p * 0.018) * 18.0;
    float phase1 = p.x * 0.055 + p.y * 0.025 + sin(p.y * 0.032) * 1.4;
    float r1 = pow(1.0 - abs(sin(phase1)), 1.45);
    float phase2 = p.x * 0.028 - p.y * 0.048 + cos(p.x * 0.025) * 1.1;
    float r2 = pow(1.0 - abs(sin(phase2)), 1.3);
    float fine = noise2(p * 0.075) * 2.1;
    vec2 d = p - vec2(38.0, -20.0);
    float valley = exp(-dot(d, d) / 950.0) * -4.2;
    crestOut = clamp(r1 * 0.65 + r2 * 0.35, 0.0, 1.0);
    return w1 + r1 * 9.5 + r2 * 6.2 + fine + valley - 12.0;
  }

  void main() {
    vec4 worldBase = modelMatrix * vec4(position, 1.0);
    vec2 p = worldBase.xz;
    float crest = 0.0;
    float h = duneHeight(p, crest);

    float eps = 0.55;
    float cTmp = 0.0;
    float hL = duneHeight(p - vec2(eps, 0.0), cTmp);
    float hR = duneHeight(p + vec2(eps, 0.0), cTmp);
    float hD = duneHeight(p - vec2(0.0, eps), cTmp);
    float hU = duneHeight(p + vec2(0.0, eps), cTmp);

    vec3 displaced = vec3(worldBase.x, h, worldBase.z);
    vWorldPos = displaced;
    vNormal = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));
    vCrest = crest;

    gl_Position = projectionMatrix * viewMatrix * vec4(displaced, 1.0);
  }
`;

const TERRAIN_FRAGMENT = `
  uniform float uTime;
  uniform vec3 uSandColor;
  uniform vec3 uShadowColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uFogDensity;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float rippleCoord = dot(vWorldPos.xz, vec2(2.7, 1.5)) + sin(vWorldPos.z * 0.35 + uTime * 0.04) * 1.4;
    float rippleWave = sin(rippleCoord);
    float flatMask = smoothstep(0.45, 0.88, N.y);
    N = normalize(N + vec3(rippleWave * 0.07 * flatMask, 0.0, rippleWave * 0.04 * flatMask));

    float ndotl = dot(N, L);
    float diff = smoothstep(-0.22, 0.88, ndotl);
    float bounce = smoothstep(-0.6, 0.4, -ndotl) * 0.14;

    vec3 sandBase = mix(uShadowColor, uSandColor, diff + bounce);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float sunRim = pow(max(dot(-V, L), 0.0), 2.4);
    sandBase += uSunColor * (vCrest * 0.25 * diff + fresnel * (0.14 + sunRim * 0.36));
    sandBase += uSunColor * (rippleWave * 0.035 * flatMask * diff);

    vec2 cell = floor(vWorldPos.xz * 4.5);
    float spark = hash21(cell);
    float glintMask = step(0.9968, spark) * (0.35 + 0.65 * (1.0 - diff));
    float twinkle = 0.5 + 0.5 * sin(uTime * 2.2 + spark * 60.0);
    sandBase += vec3(0.95, 0.78, 0.48) * glintMask * twinkle * 0.45;

    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 1.48));
    vec3 fogTint = mix(uHorizonColor, uSunColor, pow(max(dot(-V, L), 0.0), 4.0) * 0.45);
    vec3 finalCol = mix(sandBase, fogTint, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

// Sculpted Sandstone Mesa & Cliff Shader (matches sunlit strata & desert fog — no flat black boxes)
const ROCK_VERTEX = `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ROCK_FRAGMENT = `
  uniform vec3 uHorizonColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform vec3 uShadowColor;
  uniform float uFogDensity;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Warm layered desert sandstone strata
    float strata = sin(vWorldPos.y * 1.45 + vWorldPos.x * 0.25) * 0.5 + 0.5;
    vec3 sandstoneWarm = mix(vec3(0.42, 0.24, 0.14), vec3(0.68, 0.42, 0.24), strata);
    vec3 sandstoneDark = mix(uShadowColor, vec3(0.18, 0.12, 0.09), 0.55);

    float ndotl = dot(N, L);
    float diff = smoothstep(-0.25, 0.85, ndotl);
    vec3 col = mix(sandstoneDark, sandstoneWarm, diff);

    // Sunlit golden rim light along cliff ridges
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8);
    col += uSunColor * rim * (0.28 + 0.35 * max(ndotl, 0.0));

    // Match desert terrain atmospheric fog seamlessly
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 1.48));
    vec3 fogTint = mix(uHorizonColor, uSunColor, pow(max(dot(-V, L), 0.0), 4.0) * 0.45);
    col = mix(col, fogTint, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SKY_VERTEX = `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = `
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uNightFactor;
  uniform float uTime;

  varying vec3 vWorldDir;

  float hash31(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y * 1.15 + 0.08, 0.0, 1.0);
    vec3 sky = mix(uHorizonColor, uZenithColor, pow(h, 0.65));

    float sunAlign = max(dot(dir, normalize(uSunDir)), 0.0);
    sky += uSunColor * pow(sunAlign, 5.0) * 0.46;
    sky += uSunColor * pow(sunAlign, 36.0) * 0.68;

    float dustBand = exp(-abs(dir.y) * 9.0);
    sky = mix(sky, uHorizonColor * 1.08, dustBand * 0.45);

    if (uNightFactor > 0.15 && dir.y > 0.08) {
      vec3 cell = floor(dir * 260.0);
      float star = step(0.9968, hash31(cell));
      float pulse = 0.65 + 0.35 * sin(uTime * 1.4 + hash31(cell) * 40.0);
      sky += vec3(0.92, 0.88, 0.82) * star * pulse * (uNightFactor - 0.15) * smoothstep(0.08, 0.35, dir.y);
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

const ECLIPSE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ECLIPSE_FRAGMENT = `
  uniform vec3 uSunColor;
  uniform float uEclipseAmount;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 uv = (vUv - 0.5) * 2.0;
    float d = length(uv);
    float angle = atan(uv.y, uv.x);

    // Radiant solar corona & subtle sunbeam rays
    float rays = 0.88 + 0.12 * sin(angle * 8.0 + uTime * 0.4) * cos(angle * 5.0 - uTime * 0.25);
    float corona = (exp(-d * 3.2) * 0.85 + exp(-abs(d - 0.32) * 20.0) * 0.85) * rays;
    vec3 col = uSunColor * corona;

    // Bright solar core when un-eclipsed, dark planetary disc when eclipsed
    float core = smoothstep(0.34, 0.2, d) * (1.0 - uEclipseAmount * 0.92);
    col += mix(uSunColor, vec3(1.0, 0.97, 0.9), 0.55) * core * 1.65;

    float discRadius = mix(0.0, 0.31, uEclipseAmount);
    float occ = smoothstep(discRadius - 0.02, discRadius + 0.02, d);
    col *= mix(1.0, occ, smoothstep(0.12, 0.35, uEclipseAmount));

    float alpha = clamp(corona + core, 0.0, 1.0) * smoothstep(1.0, 0.65, d);
    if (d > 0.98) alpha = 0.0;
    gl_FragColor = vec4(col, alpha);
  }
`;

const DUST_VERTEX = `
  uniform float uTime;
  uniform float uWindBoost;
  attribute float aScale;
  attribute float aSeed;
  varying float vSeed;
  varying float vAlpha;

  void main() {
    vSeed = aSeed;
    vec3 p = position;
    float speed = (4.0 + aSeed * 4.5) * (1.0 + uWindBoost);
    p.x = mod(p.x + uTime * speed + 130.0, 260.0) - 130.0;
    p.z = mod(p.z + uTime * speed * 0.35 + 130.0, 260.0) - 130.0;
    p.y += sin(uTime * 1.1 + aSeed * 18.0) * 1.3;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float dist = -mvPos.z;
    vAlpha = smoothstep(180.0, 30.0, dist) * smoothstep(2.0, 10.0, dist);
    gl_PointSize = clamp(aScale * (205.0 / max(dist, 1.0)), 1.2, 11.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAGMENT = `
  varying float vSeed;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, r);

    vec3 sandGold = vec3(0.85, 0.61, 0.31);
    vec3 skyBlue = vec3(0.29, 0.61, 0.83);
    vec3 dustBone = vec3(0.92, 0.88, 0.82);

    vec3 col = vSeed > 0.9 ? skyBlue : mix(sandGold, dustBone, vSeed * 0.5);
    gl_FragColor = vec4(col, soft * vAlpha * (0.34 + vSeed * 0.32));
  }
`;

export const DuneDesertWorldStage = forwardRef<
  DuneDesertStageHandle,
  DuneDesertWorldStageProps
>(function DuneDesertWorldStage(
  {
    scenes,
    scrollProgressRef,
    pointerOffsetRef,
    pointerViewport,
    activeSceneIndex,
    reducedMotion,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const flightRef = useRef<{
    active: boolean;
    startTime: number;
    duration: number;
    startPos: THREE.Vector3;
    startLook: THREE.Vector3;
    midPos: THREE.Vector3;
    midLook: THREE.Vector3;
    endIndex: number;
    startFov: number;
    rollSign: number;
    midpointFired: boolean;
    onMidpoint?: () => void;
    onComplete?: () => void;
  }>({
    active: false,
    startTime: 0,
    duration: 1.75,
    startPos: CHAPTER_POSES[0].pos.clone(),
    startLook: CHAPTER_POSES[0].lookAt.clone(),
    midPos: CHAPTER_POSES[0].pos.clone(),
    midLook: CHAPTER_POSES[0].lookAt.clone(),
    endIndex: 0,
    startFov: 49,
    rollSign: 1,
    midpointFired: false,
  });

  const visionRef = useRef<{ active: boolean; amount: number }>({
    active: false,
    amount: 0,
  });
  const orbitNudgeRef = useRef<{ target: number; current: number }>({
    target: 0,
    current: 0,
  });
  const currentCamStateRef = useRef<{
    pos: THREE.Vector3;
    lookAt: THREE.Vector3;
    fov: number;
    clockTime: number;
  }>({
    pos: CHAPTER_POSES[0].pos.clone(),
    lookAt: CHAPTER_POSES[0].lookAt.clone(),
    fov: CHAPTER_POSES[0].fov,
    clockTime: 0,
  });

  useImperativeHandle(
    ref,
    () => ({
      flyToChapter: (targetIndex, onMidpoint, onComplete) => {
        const clamped = Math.max(0, Math.min(CHAPTER_POSES.length - 1, targetIndex));
        const targetPose = CHAPTER_POSES[clamped];
        const currPos = currentCamStateRef.current.pos.clone();
        const currLook = currentCamStateRef.current.lookAt.clone();

        const chord = targetPose.pos.clone().sub(currPos);
        const dist = Math.max(chord.length(), 14);
        const dir = chord.clone().normalize();
        const rollSign = clamped % 2 === 0 ? 1 : -1;
        const lateral = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(
          rollSign * Math.min(Math.max(dist * 0.42, 24), 56)
        );
        const lift = new THREE.Vector3(0, Math.min(Math.max(dist * 0.22, 11), 22), 0);

        const midPos = currPos
          .clone()
          .lerp(targetPose.pos, 0.5)
          .add(lateral)
          .add(lift);
        const midLook = currLook.clone().lerp(targetPose.lookAt, 0.55);

        flightRef.current = {
          active: true,
          startTime: currentCamStateRef.current.clockTime,
          duration: reducedMotion ? 0.25 : 1.75,
          startPos: currPos,
          startLook: currLook,
          midPos,
          midLook,
          endIndex: clamped,
          startFov: currentCamStateRef.current.fov,
          rollSign,
          midpointFired: false,
          onMidpoint,
          onComplete,
        };
      },
      diveIntoVision: (onMidpoint) => {
        visionRef.current.active = true;
        window.setTimeout(() => {
          onMidpoint?.();
        }, reducedMotion ? 80 : 380);
      },
      returnFromVision: () => {
        visionRef.current.active = false;
      },
      nudgeOrbit: (yawAngle) => {
        orbitNudgeRef.current.target = yawAngle;
      },
    }),
    [reducedMotion]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      CHAPTER_POSES[0].fov,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.5,
      650
    );
    camera.position.copy(CHAPTER_POSES[0].pos);
    camera.lookAt(CHAPTER_POSES[0].lookAt);

    // 1. Sky Dome
    const skyUniforms = {
      uZenithColor: { value: CHAPTER_POSES[0].zenith.clone() },
      uHorizonColor: { value: CHAPTER_POSES[0].horizon.clone() },
      uSunColor: { value: CHAPTER_POSES[0].sunColor.clone() },
      uSunDir: { value: CHAPTER_POSES[0].sunDir.clone() },
      uNightFactor: { value: CHAPTER_POSES[0].nightFactor },
      uTime: { value: 0 },
    };
    const skyGeo = new THREE.SphereGeometry(360, 48, 32);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // 2. Elevated Radiant Desert Sun & Corona
    const eclipseUniforms = {
      uSunColor: { value: CHAPTER_POSES[0].sunColor.clone() },
      uEclipseAmount: { value: CHAPTER_POSES[0].eclipseAmount },
      uTime: { value: 0 },
    };
    const eclipseGeo = new THREE.PlaneGeometry(105, 105);
    const eclipseMat = new THREE.ShaderMaterial({
      uniforms: eclipseUniforms,
      vertexShader: ECLIPSE_VERTEX,
      fragmentShader: ECLIPSE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const eclipseMesh = new THREE.Mesh(eclipseGeo, eclipseMat);
    scene.add(eclipseMesh);

    const moonCoreGeo = new THREE.CircleGeometry(15.5, 48);
    const moonCoreMat = new THREE.MeshBasicMaterial({
      color: 0x070609,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const moonCoreMesh = new THREE.Mesh(moonCoreGeo, moonCoreMat);
    scene.add(moonCoreMesh);

    // 3. Infinite Wind-Carved Dune Terrain
    const terrainUniforms = {
      uTime: { value: 0 },
      uSandColor: { value: CHAPTER_POSES[0].sand.clone() },
      uShadowColor: { value: CHAPTER_POSES[0].shadow.clone() },
      uHorizonColor: { value: CHAPTER_POSES[0].horizon.clone() },
      uSunColor: { value: CHAPTER_POSES[0].sunColor.clone() },
      uSunDir: { value: CHAPTER_POSES[0].sunDir.clone() },
      uFogDensity: { value: CHAPTER_POSES[0].fogDensity },
    };
    const terrainGeo = new THREE.PlaneGeometry(460, 460, 240, 240);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = new THREE.ShaderMaterial({
      uniforms: terrainUniforms,
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    const disposableGeos: THREE.BufferGeometry[] = [
      skyGeo,
      eclipseGeo,
      moonCoreGeo,
      terrainGeo,
    ];
    const disposableMats: THREE.Material[] = [
      skyMat,
      eclipseMat,
      moonCoreMat,
      terrainMat,
    ];

    // 4. Sculpted Layered Sandstone Mesas & Canyon Spires (replaces rectangular boxes)
    const rockUniforms = {
      uHorizonColor: terrainUniforms.uHorizonColor,
      uSunColor: terrainUniforms.uSunColor,
      uSunDir: terrainUniforms.uSunDir,
      uShadowColor: terrainUniforms.uShadowColor,
      uFogDensity: terrainUniforms.uFogDensity,
    };
    const rockMat = new THREE.ShaderMaterial({
      uniforms: rockUniforms,
      vertexShader: ROCK_VERTEX,
      fragmentShader: ROCK_FRAGMENT,
    });
    disposableMats.push(rockMat);

    const rockFormations = [
      // Western Desert Mesa Outcrops
      { x: -24, z: -24, topR: 3.4, botR: 11.5, h: 30, seed: 1.4, tiltZ: -0.09 },
      { x: -13, z: -31, topR: 2.1, botR: 8.2, h: 22, seed: 3.1, tiltZ: 0.08 },
      { x: -34, z: -33, topR: 4.0, botR: 12.8, h: 20, seed: 5.2, tiltZ: -0.05 },
      // Eastern Canyon Spires
      { x: 54, z: -30, topR: 2.6, botR: 11.0, h: 31, seed: 7.8, tiltZ: 0.08 },
      { x: 35, z: -38, topR: 2.2, botR: 9.8, h: 26, seed: 9.4, tiltZ: -0.09 },
      { x: 46, z: -48, topR: 3.2, botR: 12.0, h: 21, seed: 11.1, tiltZ: 0.04 },
    ];

    rockFormations.forEach((cfg, idx) => {
      const y = sampleDuneHeight(cfg.x, cfg.z);
      const geo = createSandstoneRockGeometry(cfg.topR, cfg.botR, cfg.h, cfg.seed);
      disposableGeos.push(geo);
      const rock = new THREE.Mesh(geo, rockMat);
      rock.position.set(cfg.x, y + cfg.h * 0.34, cfg.z);
      rock.rotation.set(0.04 * (idx % 2 ? 1 : -1), idx * 0.7, cfg.tiltZ);
      scene.add(rock);
    });

    // 5. Realistic Soaring Desert Falcons (Lead Bird + 2 Distant Companion Birds)
    const birdBodyMat = new THREE.MeshStandardMaterial({
      color: 0x2d1e15,
      roughness: 0.58,
      metalness: 0.08,
    });
    const birdWingMat = new THREE.MeshStandardMaterial({
      color: 0x452d1f,
      roughness: 0.52,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });
    const birdBeakMat = new THREE.MeshStandardMaterial({
      color: 0xd99b4e,
      roughness: 0.4,
      metalness: 0.25,
    });
    disposableMats.push(birdBodyMat, birdWingMat, birdBeakMat);

    const birds: {
      rig: BirdRig;
      phaseOffset: number;
      radiusX: number;
      radiusZ: number;
      baseY: number;
      centerX: number;
      centerZ: number;
      speed: number;
    }[] = [
      {
        rig: createRealisticBird(1.25, birdBodyMat, birdWingMat, birdBeakMat, disposableGeos),
        phaseOffset: 0,
        radiusX: 22,
        radiusZ: 16,
        baseY: 19.2,
        centerX: -6,
        centerZ: -50,
        speed: 0.21,
      },
      {
        rig: createRealisticBird(0.88, birdBodyMat, birdWingMat, birdBeakMat, disposableGeos),
        phaseOffset: -0.45,
        radiusX: 24,
        radiusZ: 18,
        baseY: 21.4,
        centerX: -12,
        centerZ: -55,
        speed: 0.21,
      },
      {
        rig: createRealisticBird(0.76, birdBodyMat, birdWingMat, birdBeakMat, disposableGeos),
        phaseOffset: -0.9,
        radiusX: 20,
        radiusZ: 15,
        baseY: 22.8,
        centerX: -1,
        centerZ: -58,
        speed: 0.21,
      },
    ];
    birds.forEach((b) => scene.add(b.rig.root));

    // Warm desert directional light & cool shadow sky fill for sculpted birds
    const dirLight = new THREE.DirectionalLight(0xffe0a3, 2.4);
    dirLight.position.copy(CHAPTER_POSES[0].sunDir).multiplyScalar(120);
    scene.add(dirLight);
    const hemiLight = new THREE.HemisphereLight(0x88b4d8, 0x3b2416, 0.72);
    scene.add(hemiLight);

    // 6. Volumetric Wind-Blown Desert Sand & Dust Particles
    const particleCount = 2400;
    const pPos = new Float32Array(particleCount * 3);
    const pScale = new Float32Array(particleCount);
    const pSeed = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const px = (Math.random() - 0.5) * 260;
      const pz = (Math.random() - 0.5) * 260;
      const groundY = sampleDuneHeight(px, pz);
      pPos[i * 3] = px;
      pPos[i * 3 + 1] = groundY + 0.6 + Math.pow(Math.random(), 1.6) * 28;
      pPos[i * 3 + 2] = pz;
      pScale[i] = 0.7 + Math.random() * 2.1;
      pSeed[i] = Math.random();
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    dustGeo.setAttribute('aScale', new THREE.BufferAttribute(pScale, 1));
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
    disposableGeos.push(dustGeo);

    const dustUniforms = {
      uTime: { value: 0 },
      uWindBoost: { value: 0 },
    };
    const dustMat = new THREE.ShaderMaterial({
      uniforms: dustUniforms,
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposableMats.push(dustMat);
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    const scrollPosCurve = new THREE.CatmullRomCurve3(
      CHAPTER_POSES.map((p) => p.pos.clone())
    );
    const scrollLookCurve = new THREE.CatmullRomCurve3(
      CHAPTER_POSES.map((p) => p.lookAt.clone())
    );

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const dampedPos = CHAPTER_POSES[0].pos.clone();
    const dampedLook = CHAPTER_POSES[0].lookAt.clone();
    const tmpSunDir = CHAPTER_POSES[0].sunDir.clone();
    const tmpColorA = new THREE.Color();
    const tmpColorB = new THREE.Color();
    let dampedFov = CHAPTER_POSES[0].fov;
    let dampedRoll = 0;
    let windBoost = 0;

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      currentCamStateRef.current.clockTime = elapsed;

      const visionTarget = visionRef.current.active ? 1 : 0;
      visionRef.current.amount +=
        (visionTarget - visionRef.current.amount) * Math.min(1, dt * 6);

      orbitNudgeRef.current.current +=
        (orbitNudgeRef.current.target - orbitNudgeRef.current.current) *
        Math.min(1, dt * 3.5);

      const flight = flightRef.current;
      let envFloatIndex = Math.max(
        0,
        Math.min(CHAPTER_POSES.length - 1, scrollProgressRef.current * (CHAPTER_POSES.length - 1))
      );

      if (flight.active) {
        const rawT = Math.min(
          1,
          (elapsed - flight.startTime) / Math.max(flight.duration, 0.01)
        );
        const t =
          rawT < 0.5
            ? 16 * Math.pow(rawT, 5)
            : 1 - Math.pow(-2 * rawT + 2, 5) / 2;

        const endPose = CHAPTER_POSES[flight.endIndex];
        const inv = 1 - t;
        targetPos
          .set(0, 0, 0)
          .addScaledVector(flight.startPos, inv * inv)
          .addScaledVector(flight.midPos, 2 * inv * t)
          .addScaledVector(endPose.pos, t * t);

        targetLook
          .set(0, 0, 0)
          .addScaledVector(flight.startLook, inv * inv)
          .addScaledVector(flight.midLook, 2 * inv * t)
          .addScaledVector(endPose.lookAt, t * t);

        const arcIntensity = Math.sin(t * Math.PI);
        const desiredFov = flight.startFov * (1 - t) + endPose.fov * t + arcIntensity * 14;
        const desiredRoll = reducedMotion ? 0 : arcIntensity * 0.14 * flight.rollSign;
        windBoost = arcIntensity * 2.5;

        dampedPos.copy(targetPos);
        dampedLook.copy(targetLook);
        dampedFov += (desiredFov - dampedFov) * 0.25;
        dampedRoll += (desiredRoll - dampedRoll) * 0.2;

        envFloatIndex = THREE.MathUtils.lerp(envFloatIndex, flight.endIndex, t);

        if (!flight.midpointFired && rawT >= 0.58) {
          flight.midpointFired = true;
          flight.onMidpoint?.();
        }
        if (rawT >= 1) {
          flight.active = false;
          flight.onComplete?.();
        }
      } else {
        const u = Math.max(0, Math.min(1, scrollProgressRef.current));
        scrollPosCurve.getPoint(u, targetPos);
        scrollLookCurve.getPoint(u, targetLook);

        if (!reducedMotion) {
          targetPos.x += pointerOffsetRef.current.x * 2.4 + Math.sin(orbitNudgeRef.current.current) * 6.0;
          targetPos.y += pointerOffsetRef.current.y * -1.4;
          targetLook.x += Math.sin(orbitNudgeRef.current.current) * 4.0;
        }

        const vAmt = visionRef.current.amount;
        if (vAmt > 0.001) {
          const fwd = targetLook.clone().sub(targetPos).normalize();
          targetPos.addScaledVector(fwd, vAmt * 18);
          targetPos.y -= vAmt * 3.5;
        }

        const idxA = Math.floor(envFloatIndex);
        const idxB = Math.min(CHAPTER_POSES.length - 1, idxA + 1);
        const frac = envFloatIndex - idxA;
        const desiredFov =
          THREE.MathUtils.lerp(CHAPTER_POSES[idxA].fov, CHAPTER_POSES[idxB].fov, frac) +
          vAmt * 8;

        const dampFactor = reducedMotion ? 1 : Math.min(1, dt * 4.5);
        dampedPos.lerp(targetPos, dampFactor);
        dampedLook.lerp(targetLook, dampFactor);
        dampedFov += (desiredFov - dampedFov) * dampFactor;
        dampedRoll += (0 - dampedRoll) * dampFactor;
        windBoost += (vAmt * 1.4 - windBoost) * Math.min(1, dt * 4.0);
      }

      camera.position.copy(dampedPos);
      camera.lookAt(dampedLook);
      if (Math.abs(dampedRoll) > 0.0005) {
        camera.rotateZ(dampedRoll);
      }
      if (Math.abs(camera.fov - dampedFov) > 0.02) {
        camera.fov = dampedFov;
        camera.updateProjectionMatrix();
      }

      currentCamStateRef.current.pos.copy(dampedPos);
      currentCamStateRef.current.lookAt.copy(dampedLook);
      currentCamStateRef.current.fov = dampedFov;

      const i0 = Math.floor(envFloatIndex);
      const i1 = Math.min(CHAPTER_POSES.length - 1, i0 + 1);
      const f = envFloatIndex - i0;
      const p0 = CHAPTER_POSES[i0];
      const p1 = CHAPTER_POSES[i1];

      tmpColorA.copy(p0.zenith).lerp(p1.zenith, f);
      skyUniforms.uZenithColor.value.copy(tmpColorA);

      tmpColorB.copy(p0.horizon).lerp(p1.horizon, f);
      skyUniforms.uHorizonColor.value.copy(tmpColorB);
      terrainUniforms.uHorizonColor.value.copy(tmpColorB);

      terrainUniforms.uSandColor.value.copy(p0.sand).lerp(p1.sand, f);
      terrainUniforms.uShadowColor.value.copy(p0.shadow).lerp(p1.shadow, f);

      tmpColorA.copy(p0.sunColor).lerp(p1.sunColor, f);
      skyUniforms.uSunColor.value.copy(tmpColorA);
      terrainUniforms.uSunColor.value.copy(tmpColorA);
      eclipseUniforms.uSunColor.value.copy(tmpColorA);
      dirLight.color.copy(tmpColorA);

      tmpSunDir.copy(p0.sunDir).lerp(p1.sunDir, f).normalize();
      skyUniforms.uSunDir.value.copy(tmpSunDir);
      terrainUniforms.uSunDir.value.copy(tmpSunDir);
      dirLight.position.copy(tmpSunDir).multiplyScalar(120);

      terrainUniforms.uFogDensity.value = THREE.MathUtils.lerp(
        p0.fogDensity,
        p1.fogDensity,
        f
      );
      eclipseUniforms.uEclipseAmount.value = THREE.MathUtils.lerp(
        p0.eclipseAmount,
        p1.eclipseAmount,
        f
      );
      skyUniforms.uNightFactor.value = THREE.MathUtils.lerp(
        p0.nightFactor,
        p1.nightFactor,
        f
      );

      skyMesh.position.copy(camera.position);
      eclipseMesh.position
        .copy(camera.position)
        .addScaledVector(tmpSunDir, 225);
      eclipseMesh.lookAt(camera.position);

      const eclipseAmt = eclipseUniforms.uEclipseAmount.value;
      moonCoreMesh.position
        .copy(camera.position)
        .addScaledVector(tmpSunDir, 222);
      moonCoreMesh.lookAt(camera.position);
      moonCoreMesh.scale.setScalar(Math.max(0.01, eclipseAmt));
      moonCoreMat.opacity = eclipseAmt > 0.3 ? (eclipseAmt - 0.3) * 1.35 : 0;

      // Natural soaring & wingbeat cycle for realistic desert falcons
      if (!reducedMotion) {
        birds.forEach((b) => {
          const theta = elapsed * b.speed + b.phaseOffset;
          const bx = b.centerX + Math.sin(theta) * b.radiusX;
          const bz = b.centerZ + Math.cos(theta) * b.radiusZ;
          const by = b.baseY + Math.sin(theta * 2.0) * 1.6;

          const vx = Math.cos(theta) * b.radiusX * b.speed;
          const vz = -Math.sin(theta) * b.radiusZ * b.speed;
          b.rig.root.position.set(bx, by, bz);
          b.rig.root.rotation.y = Math.atan2(vx, vz);
          // Bank smoothly into the turn
          b.rig.root.rotation.z = -0.22 * Math.cos(theta);
          b.rig.root.rotation.x = Math.cos(theta * 2.0) * -0.06;

          // Alternating natural glide (most of cycle) and 3-4 graceful wingbeats
          const cycle = (elapsed + b.phaseOffset * 2.0) % 6.5;
          const flapEnv =
            cycle < 2.2
              ? Math.sin((cycle / 2.2) * Math.PI)
              : 0;
          const flapWave = Math.sin(elapsed * 8.5 + b.phaseOffset * 3.0);
          const innerAngle = 0.08 + flapEnv * flapWave * 0.42;
          const outerLag = -0.06 + flapEnv * Math.sin(elapsed * 8.5 - 0.65 + b.phaseOffset * 3.0) * 0.48;

          b.rig.leftInner.rotation.z = -innerAngle;
          b.rig.rightInner.rotation.z = innerAngle;
          b.rig.leftOuter.rotation.z = -outerLag;
          b.rig.rightOuter.rotation.z = outerLag;
          b.rig.tail.rotation.x = Math.sin(elapsed * 1.4) * 0.06;
        });
      }

      const animT = reducedMotion ? 0 : elapsed;
      skyUniforms.uTime.value = animT;
      terrainUniforms.uTime.value = animT;
      eclipseUniforms.uTime.value = animT;
      dustUniforms.uTime.value = animT;
      dustUniforms.uWindBoost.value = windBoost;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pointerOffsetRef, reducedMotion, scrollProgressRef]);

  const fallbackScene = scenes[activeSceneIndex] ?? scenes[0];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0A0807]"
    >
      {webglFailed && fallbackScene && (
        <img
          src={fallbackScene.image}
          alt=""
          className="h-full w-full object-cover object-center opacity-80"
        />
      )}

      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {!reducedMotion && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(520px circle at ${pointerViewport.x}% ${pointerViewport.y}%, rgba(217, 155, 78, 0.11), transparent 72%)`,
          }}
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0807]/68 via-transparent to-[#0A0807]/42" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0A0807]/58 via-[#0A0807]/14 to-transparent" />

      <div className="film-grain absolute inset-0 opacity-45" />
    </div>
  );
});
