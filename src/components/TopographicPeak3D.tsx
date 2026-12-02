import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Layers, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

interface TopographicPeak3DProps {
  destinationName: string;
}

type ViewPresetId = 'overview' | 'putri' | 'suryakencana' | 'kawah';

interface CameraPreset {
  id: ViewPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Gede–Pangrango',
    position: [3.4, 2.25, 3.6],
    target: [0.05, 0.45, 0.0],
  },
  {
    id: 'putri',
    label: 'Jalur Putri',
    position: [3.9, 1.8, 0.45],
    target: [1.15, 0.52, -0.08],
  },
  {
    id: 'suryakencana',
    label: 'Suryakencana',
    position: [1.45, 1.55, 2.25],
    target: [0.58, 0.82, 0.34],
  },
  {
    id: 'kawah',
    label: 'Kawah Gede',
    position: [1.1, 2.05, -1.65],
    target: [0.16, 0.9, -0.05],
  },
];

interface LandmarkDef {
  id: string;
  label: string;
  x: number;
  z: number;
  yOffset: number;
}

const LANDMARKS: LandmarkDef[] = [
  { id: 'pangrango', label: 'Pangrango 3.020m', x: -1.18, z: -0.35, yOffset: 0.14 },
  { id: 'kandang-badak', label: 'Kandang Badak 2.400m', x: -0.38, z: -0.26, yOffset: 0.11 },
  { id: 'gede', label: 'Puncak Gede 2.962m', x: 0.16, z: 0.12, yOffset: 0.14 },
  { id: 'suryakencana', label: 'Suryakencana 2.750m', x: 0.62, z: 0.38, yOffset: 0.1 },
  { id: 'putri', label: 'Gerbang Putri 1.525m', x: 2.18, z: -0.88, yOffset: 0.1 },
];

// Deterministic PRNG & 2D Gradient Noise
function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, z: number): number {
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

function fbm2D(x: number, z: number, octaves = 5): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * (valueNoise2D(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

function ridgedFbm2D(x: number, z: number, octaves = 5): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let weight = 1;
  for (let i = 0; i < octaves; i++) {
    const n = valueNoise2D(x * freq, z * freq) * 2 - 1;
    let signal = 1 - Math.abs(n);
    signal = signal * signal * weight;
    weight = THREE.MathUtils.clamp(signal * 1.8, 0, 1);
    sum += signal * amp;
    freq *= 2.1;
    amp *= 0.5;
  }
  return sum;
}

function distToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const c1 = vx * wx + vz * wz;
  if (c1 <= 0) return Math.hypot(px - ax, pz - az);
  const c2 = vx * vx + vz * vz;
  if (c2 <= c1) return Math.hypot(px - bx, pz - bz);
  const b = c1 / c2;
  return Math.hypot(px - (ax + b * vx), pz - (az + b * vz));
}

function getSuryakencanaFactor(x: number, z: number): number {
  // Elongated alpine meadow stretching WSW->ENE below Gede & above Gumuruh
  const d = distToSegment(x, z, 0.34, 0.42, 0.96, 0.28);
  return Math.exp(-(d * d) / 0.042);
}

function getCraterFactor(x: number, z: number): number {
  // Kawah Ratu / Kawah Gunung Gede immediately north of Puncak Gede rim
  const dx = x - 0.18;
  const dz = z + 0.08;
  return Math.exp(-(dx * dx + dz * dz) / 0.046);
}

function radialGullies(
  x: number,
  z: number,
  cx: number,
  cz: number,
  arms: number,
  innerRadius: number,
  outerRadius: number,
): number {
  const dx = x - cx;
  const dz = z - cz;
  const r = Math.hypot(dx, dz);
  if (r < 0.04 || r > outerRadius) return 0;
  const theta = Math.atan2(dz, dx);
  const warp = fbm2D(x * 1.8, z * 1.8, 3) * 0.7;
  const gullyWave = Math.abs(Math.sin(theta * arms + warp + r * 1.2));
  const radialEnv =
    THREE.MathUtils.smoothstep(r, innerRadius, innerRadius + 0.35) *
    (1 - THREE.MathUtils.smoothstep(r, outerRadius * 0.55, outerRadius));
  return (gullyWave - 0.45) * radialEnv;
}

/**
 * True-proportion heightfield calibrated to the official JICA TNGGP map:
 * Max elevation ~3,020m -> ~1.12 units over a 5.6 x 4.5 unit footprint (~14-22° slopes).
 */
function terrainHeight(x: number, z: number): number {
  // 1. Gunung Pangrango (3,020m) & Mandalawangi (2,987m) - Broad Northwest stratovolcano
  const dPang = Math.hypot(x + 1.18, z + 0.35);
  const pangrangoCone = 1.08 * Math.exp(-(dPang * dPang) / 1.45);
  const mandalawangiDip = -0.045 * Math.exp(-(dPang * dPang) / 0.032);
  const pangGullies = 0.085 * radialGullies(x, z, -1.18, -0.35, 7, 0.22, 1.85);

  // 2. Kandang Badak Saddle (2,400m) + Cibodas Valley Gorge (North)
  const dSaddle = distToSegment(x, z, -0.85, -0.3, -0.15, -0.18);
  const saddleRidge = 0.36 * Math.exp(-(dSaddle * dSaddle) / 0.35);
  const dCibodasValley = distToSegment(x, z, -0.38, -0.32, -0.25, -1.95);
  const cibodasGorge = -0.14 * Math.exp(-(dCibodasValley * dCibodasValley) / 0.24);

  // 3. Gunung Gede Massif (2,962m) & Kawah Ratu Crater
  const dGede = Math.hypot(x - 0.22, z - 0.04);
  const gedeMassif = 1.02 * Math.exp(-(dGede * dGede) / 1.65);
  const gedeGullies = 0.08 * radialGullies(x, z, 0.22, 0.04, 6, 0.26, 1.9);

  // Puncak Gede Southern Crater Rim (2,962m)
  const dRim = distToSegment(x, z, -0.02, 0.14, 0.36, 0.09);
  const rimCrags = 0.024 * ridgedFbm2D(x * 3.8, z * 3.8, 3);
  const summitRim = (0.19 + rimCrags) * Math.exp(-(dRim * dRim) / 0.065);

  // Kawah Gede sunken caldera opening north
  const craterBowl = -0.32 * getCraterFactor(x, z);
  const northBreach = -0.14 * Math.exp(-((x - 0.26) ** 2 + (z + 0.32) ** 2) / 0.14);

  // 4. Gunung Gumuruh (2,930m) & Sela (2,701m) Southern Rim Framing Suryakencana
  const dGumuruh = distToSegment(x, z, 0.22, 0.78, 0.92, 0.62);
  const gumuruhRidge = 0.34 * Math.exp(-(dGumuruh * dGumuruh) / 0.16);

  // 5. Jalur Putri Broad Northeast Ascent Ridge (H4 Gerbang Putri 1,525m -> G7 Suryakencana 2,750m)
  const dPutriRidge = distToSegment(x, z, 0.96, 0.28, 2.25, -0.92);
  const putriRidge = 0.42 * Math.exp(-(dPutriRidge * dPutriRidge) / 0.48);

  // Multi-octave natural volcanic ridges (gentle amplitude for realism)
  const ridgeDetail = 0.068 * ridgedFbm2D(x * 1.7 + 2.3, z * 1.7 - 1.4, 5);
  const fineStrata = 0.015 * fbm2D(x * 6.5, z * 6.5, 3);

  let raw =
    pangrangoCone +
    mandalawangiDip +
    pangGullies +
    saddleRidge +
    cibodasGorge +
    gedeMassif +
    gedeGullies +
    summitRim +
    craterBowl +
    northBreach +
    gumuruhRidge +
    putriRidge +
    ridgeDetail +
    fineStrata;

  // Flatten Alun-alun Suryakencana alpine meadow (2,750m -> ~0.92 units)
  const skFactor = getSuryakencanaFactor(x, z);
  const plateauTarget = 0.91 + 0.012 * fbm2D(x * 3.0, z * 3.0, 2);
  raw = THREE.MathUtils.lerp(
    raw,
    plateauTarget,
    THREE.MathUtils.clamp(skFactor * 0.92, 0, 0.92),
  );

  // Gradual natural perimeter transition down to base foothills
  const normDist = Math.hypot(x / 2.85, z / 2.28);
  const edgeFalloff = THREE.MathUtils.clamp(1 - Math.pow(normDist, 3.0), 0, 1);

  return Math.max(0.035, raw * edgeFalloff);
}

// Accurate NE -> SW -> W Jalur Putri path matching JICA TNGGP map (H4 -> G6 -> G7 -> F7 -> E6)
const JALUR_PUTRI_WAYPOINTS: [number, number][] = [
  [2.18, -0.88], // Gerbang Gunungputri (1.525m)
  [1.92, -0.62], // Tanah Merah (1.750m)
  [1.68, -0.4],  // Shelter Baru (1.850m)
  [1.46, -0.18], // Legok Leunca (1.962m)
  [1.26, 0.04],  // Buntut Lutung (2.262m)
  [1.12, 0.19],  // Lawang Saketeng (2.412m)
  [1.02, 0.27],  // Simpang Maleber (2.675m)
  [0.92, 0.3],   // Alun-alun Timur Suryakencana (2.750m)
  [0.62, 0.38],  // Tengah Suryakencana
  [0.36, 0.42],  // Alun-alun Barat Suryakencana (2.750m)
  [0.24, 0.28],  // Tanjakan Puncak
  [0.16, 0.12],  // Puncak Gunung Gede (2.962m)
];

function createProceduralSurfaceTextures(maxAnisotropy: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = x / 22;
      const ny = y / 22;
      const grain = fbm2D(nx, ny, 4);
      const micro = (hash2(x * 1.7, y * 2.3) - 0.5) * 0.25;
      const v = THREE.MathUtils.clamp(0.86 + grain * 0.14 + micro * 0.1, 0.65, 1.05);
      const cVal = Math.round(v * 240);
      aImg.data[idx] = cVal;
      aImg.data[idx + 1] = cVal;
      aImg.data[idx + 2] = cVal;
      aImg.data[idx + 3] = 255;

      const bumpVal = Math.round(
        THREE.MathUtils.clamp(128 + grain * 80 + micro * 55, 0, 255),
      );
      bImg.data[idx] = bumpVal;
      bImg.data[idx + 1] = bumpVal;
      bImg.data[idx + 2] = bumpVal;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.repeat.set(4, 3);
  albedoTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(5, 4);
  bumpTex.anisotropy = maxAnisotropy;

  return { albedoTex, bumpTex };
}

function createSoftCloudTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(245, 243, 236, 0.5)');
  grad.addColorStop(0.45, 'rgba(221, 231, 217, 0.2)');
  grad.addColorStop(1, 'rgba(221, 231, 217, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildCutawaySkirtGeometry(
  terrainGeo: THREE.BufferGeometry,
  segX: number,
  segZ: number,
  bottomY: number,
): THREE.BufferGeometry {
  const posAttr = terrainGeo.attributes.position;
  const vertices: number[] = [];
  const colors: number[] = [];

  const cols = segX + 1;
  const rows = segZ + 1;

  const cTop = new THREE.Color(0x1b3729);
  const cMid = new THREE.Color(0x232a24);
  const cBottom = new THREE.Color(0x131b16);

  const pushQuad = (idx1: number, idx2: number) => {
    const x1 = posAttr.getX(idx1);
    const y1 = posAttr.getY(idx1);
    const z1 = posAttr.getZ(idx1);
    const x2 = posAttr.getX(idx2);
    const y2 = posAttr.getY(idx2);
    const z2 = posAttr.getZ(idx2);

    vertices.push(x1, y1, z1, x1, bottomY, z1, x2, y2, z2);
    colors.push(
      cTop.r, cTop.g, cTop.b,
      cBottom.r, cBottom.g, cBottom.b,
      cTop.r, cTop.g, cTop.b,
    );

    vertices.push(x2, y2, z2, x1, bottomY, z1, x2, bottomY, z2);
    colors.push(
      cMid.r, cMid.g, cMid.b,
      cBottom.r, cBottom.g, cBottom.b,
      cBottom.r, cBottom.g, cBottom.b,
    );
  };

  for (let c = 0; c < segX; c++) pushQuad(c + 1, c);
  for (let c = 0; c < segX; c++) {
    const base = (rows - 1) * cols;
    pushQuad(base + c, base + c + 1);
  }
  for (let r = 0; r < segZ; r++) pushQuad(r * cols, (r + 1) * cols);
  for (let r = 0; r < segZ; r++) {
    pushQuad((r + 1) * cols + segX, r * cols + segX);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createMiniTentGroup(tentBodyColor: number): THREE.Group {
  const group = new THREE.Group();
  const flyGeo = new THREE.ConeGeometry(0.032, 0.028, 4);
  flyGeo.rotateY(Math.PI / 4);
  const flyMat = new THREE.MeshStandardMaterial({
    color: tentBodyColor,
    roughness: 0.72,
    metalness: 0.05,
  });
  const flyMesh = new THREE.Mesh(flyGeo, flyMat);
  flyMesh.position.y = 0.014;
  group.add(flyMesh);

  const floorGeo = new THREE.BoxGeometry(0.044, 0.005, 0.044);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x1d2520,
    roughness: 0.9,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = 0.0025;
  group.add(floorMesh);

  return group;
}

function StaticTopographicFallback() {
  return (
    <svg
      viewBox="0 0 420 300"
      className="h-full w-full"
      role="img"
      aria-label="Peta kontur topografi Gunung Gede Pangrango via Jalur Putri"
    >
      <rect width="420" height="300" fill="#183629" />
      <g fill="none" stroke="#DDE7D9" strokeOpacity="0.28" strokeWidth="1.2">
        <ellipse cx="128" cy="112" rx="82" ry="62" />
        <ellipse cx="128" cy="112" rx="60" ry="44" />
        <ellipse cx="128" cy="112" rx="38" ry="27" />
        <ellipse cx="128" cy="112" rx="18" ry="12" />
      </g>
      <g fill="none" stroke="#DDE7D9" strokeOpacity="0.3" strokeWidth="1.2">
        <ellipse cx="268" cy="164" rx="98" ry="68" />
        <ellipse cx="264" cy="160" rx="74" ry="48" />
        <ellipse cx="252" cy="148" rx="44" ry="30" />
        <path d="M234 142 C245 130 264 134 266 148 C268 160 246 164 236 155" />
      </g>
      <path
        d="M368 82 Q335 128 294 176 Q268 185 252 152"
        fill="none"
        stroke="#F5F3EC"
        strokeWidth="2.4"
        strokeDasharray="5 4"
        strokeLinecap="round"
      />
      <circle cx="128" cy="112" r="3.5" fill="#F5F3EC" />
      <circle cx="252" cy="152" r="3.5" fill="#F5F3EC" />
      <circle cx="368" cy="82" r="3.5" fill="#DDE7D9" />
    </svg>
  );
}

export function TopographicPeak3D({ destinationName }: TopographicPeak3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const presetActionRef = useRef<((preset: CameraPreset) => void) | null>(null);
  const zoomActionRef = useRef<((factor: number) => void) | null>(null);
  const contourGroupRef = useRef<THREE.LineSegments | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);

  const [activePreset, setActivePreset] = useState<ViewPresetId>('overview');
  const [showContours, setShowContours] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    if (contourGroupRef.current) {
      contourGroupRef.current.visible = showContours;
      requestRenderRef.current?.();
    }
  }, [showContours]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;

    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglUnavailable(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    let width = Math.max(240, container.clientWidth);
    let height = Math.max(240, container.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x152d22;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.06);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45);
    const initialPreset = CAMERA_PRESETS[0];
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.minDistance = 1.8;
    controls.maxDistance = 6.5;
    controls.update();

    // Outdoor golden-hour 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xe5ede0, 0x13261d, 0.88);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffe9c7, 2.25);
    sunLight.position.set(5.4, 5.0, 3.8);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 18;
    sunLight.shadow.camera.left = -3.8;
    sunLight.shadow.camera.right = 3.8;
    sunLight.shadow.camera.top = 3.8;
    sunLight.shadow.camera.bottom = -3.8;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x88a894, 0.78);
    rimLight.position.set(-4.8, 3.0, -3.8);
    scene.add(rimLight);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    // 1. Broad, true-proportion terrain mesh (5.6 x 4.5 footprint, 180 x 144 grid)
    const widthX = 5.6;
    const depthZ = 4.5;
    const segX = 180;
    const segZ = 144;
    const terrainGeo = new THREE.PlaneGeometry(widthX, depthZ, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, terrainHeight(x, z));
    }
    terrainGeo.computeVertexNormals();

    const normAttr = terrainGeo.attributes.normal;
    const colors = new Float32Array(posAttr.count * 3);

    const cDeepForest = new THREE.Color(0x163626);
    const cMidForest = new THREE.Color(0x285a43);
    const cSubAlpine = new THREE.Color(0x4b6b50);
    const cCliffRock = new THREE.Color(0x52564e);
    const cSummitScree = new THREE.Color(0x86857a);
    const cMeadow = new THREE.Color(0xaab384);
    const cCraterAsh = new THREE.Color(0x7c786d);
    const cSulfur = new THREE.Color(0xc2b688);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const slopeY = normAttr.getY(i);

      const elevT = THREE.MathUtils.clamp(y / 1.12, 0, 1);
      if (elevT < 0.38) {
        tmpCol.copy(cDeepForest).lerp(cMidForest, elevT / 0.38);
      } else if (elevT < 0.78) {
        tmpCol.copy(cMidForest).lerp(cSubAlpine, (elevT - 0.38) / 0.4);
      } else {
        tmpCol.copy(cSubAlpine).lerp(cSummitScree, (elevT - 0.78) / 0.22);
      }

      const cliffMask = THREE.MathUtils.smoothstep(0.9 - slopeY, 0.0, 0.2);
      if (cliffMask > 0) {
        tmpCol.lerp(cCliffRock, cliffMask * 0.85);
      }

      const sk = getSuryakencanaFactor(x, z);
      if (sk > 0.04) {
        tmpCol.lerp(cMeadow, THREE.MathUtils.clamp(sk * 0.94, 0, 0.94));
      }

      const crater = getCraterFactor(x, z);
      if (crater > 0.06) {
        tmpCol.lerp(cCraterAsh, THREE.MathUtils.clamp(crater * 1.1, 0, 0.96));
        if (crater > 0.45) {
          tmpCol.lerp(cSulfur, (crater - 0.45) * 0.75);
        }
      }

      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { albedoTex, bumpTex } = createProceduralSurfaceTextures(maxAniso);

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: albedoTex,
      bumpMap: bumpTex,
      bumpScale: 0.032,
      roughness: 0.92,
      metalness: 0.02,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.castShadow = !isSoftwareGl;
    terrainMesh.receiveShadow = true;
    modelGroup.add(terrainMesh);

    // 2. Geological Cutaway Diorama Skirt & Plinth
    const bottomY = -0.18;
    const skirtGeo = buildCutawaySkirtGeometry(terrainGeo, segX, segZ, bottomY);
    const skirtMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.04,
    });
    const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    skirtMesh.receiveShadow = true;
    modelGroup.add(skirtMesh);

    const plinthGeo = new THREE.BoxGeometry(widthX + 0.14, 0.07, depthZ + 0.14);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0f1f17,
      roughness: 0.65,
      metalness: 0.14,
    });
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
    plinthMesh.position.y = bottomY - 0.035;
    plinthMesh.receiveShadow = true;
    modelGroup.add(plinthMesh);

    // 3. Instanced Montane Forest Canopy (~560 multi-tiered trees)
    const tier1 = new THREE.ConeGeometry(0.036, 0.072, 6);
    tier1.translate(0, 0.042, 0);
    const tier2 = new THREE.ConeGeometry(0.026, 0.058, 6);
    tier2.translate(0, 0.078, 0);
    const treeGeo = mergeGeometries([tier1, tier2]);
    tier1.dispose();
    tier2.dispose();

    const treeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.0,
    });

    const treeTransforms: { x: number; y: number; z: number; s: number; rot: number; color: number }[] = [];
    const treePalette = [0x173a28, 0x1f4b35, 0x285a43, 0x35684b, 0x204431];

    const getSlopeY = (x: number, z: number): number => {
      const eps = 0.04;
      const hx = (terrainHeight(x + eps, z) - terrainHeight(x - eps, z)) / (2 * eps);
      const hz = (terrainHeight(x, z + eps) - terrainHeight(x, z - eps)) / (2 * eps);
      return 1 / Math.sqrt(hx * hx + 1 + hz * hz);
    };

    const isNearTrail = (x: number, z: number): boolean => {
      for (let i = 0; i < JALUR_PUTRI_WAYPOINTS.length - 1; i++) {
        const [ax, az] = JALUR_PUTRI_WAYPOINTS[i];
        const [bx, bz] = JALUR_PUTRI_WAYPOINTS[i + 1];
        if (distToSegment(x, z, ax, az, bx, bz) < 0.09) return true;
      }
      return false;
    };

    for (let i = 0; i < 1800 && treeTransforms.length < 560; i++) {
      const rx = (hash2(i * 1.13, 7.3) - 0.5) * (widthX - 0.35);
      const rz = (hash2(i * 2.41, 13.7) - 0.5) * (depthZ - 0.35);
      const ry = terrainHeight(rx, rz);

      if (ry < 0.09 || ry > 0.84) continue;
      if (getSuryakencanaFactor(rx, rz) > 0.14) continue;
      if (getCraterFactor(rx, rz) > 0.12) continue;
      if (isNearTrail(rx, rz)) continue;
      if (getSlopeY(rx, rz) < 0.8) continue;

      treeTransforms.push({
        x: rx,
        y: ry - 0.01,
        z: rz,
        s: 0.65 + hash2(i, 41.2) * 0.6,
        rot: hash2(i, 91.5) * Math.PI * 2,
        color: treePalette[i % treePalette.length],
      });
    }

    const treeInstanced = new THREE.InstancedMesh(
      treeGeo,
      treeMat,
      treeTransforms.length,
    );
    treeInstanced.castShadow = !isSoftwareGl;
    treeInstanced.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const instColor = new THREE.Color();
    treeTransforms.forEach((t, idx) => {
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.s, t.s * (0.9 + (idx % 3) * 0.12), t.s);
      dummy.updateMatrix();
      treeInstanced.setMatrixAt(idx, dummy.matrix);
      instColor.setHex(t.color);
      treeInstanced.setColorAt(idx, instColor);
    });
    treeInstanced.instanceMatrix.needsUpdate = true;
    if (treeInstanced.instanceColor) treeInstanced.instanceColor.needsUpdate = true;
    treeInstanced.computeBoundingSphere();
    modelGroup.add(treeInstanced);

    // 4. Instanced Volcanic Boulders around Kawah Ratu & Summit Ridges
    const rockGeo = new THREE.DodecahedronGeometry(0.028, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.04,
      flatShading: true,
    });
    const rockTransforms: { x: number; y: number; z: number; sx: number; sy: number; sz: number; rx: number; ry: number; color: number }[] = [];
    const rockPalette = [0x61635b, 0x76756b, 0x8a8679, 0x4e514b];

    for (let i = 0; i < 650 && rockTransforms.length < 110; i++) {
      const rx = (hash2(i * 3.17, 19.1) - 0.5) * 3.8;
      const rz = (hash2(i * 4.23, 29.9) - 0.5) * 2.6;
      const ry = terrainHeight(rx, rz);
      const nearCrater = getCraterFactor(rx, rz) > 0.08;
      const highRidge = ry > 0.88;
      const steepCliff = getSlopeY(rx, rz) < 0.78 && ry > 0.45;
      if (!nearCrater && !highRidge && !steepCliff) continue;
      if (getSuryakencanaFactor(rx, rz) > 0.35) continue;

      rockTransforms.push({
        x: rx,
        y: ry - 0.006,
        z: rz,
        sx: 0.7 + hash2(i, 3.1) * 1.1,
        sy: 0.55 + hash2(i, 5.7) * 0.75,
        sz: 0.7 + hash2(i, 8.9) * 1.1,
        rx: hash2(i, 12.4) * Math.PI,
        ry: hash2(i, 17.8) * Math.PI,
        color: rockPalette[i % rockPalette.length],
      });
    }

    const rockInstanced = new THREE.InstancedMesh(
      rockGeo,
      rockMat,
      rockTransforms.length,
    );
    rockInstanced.castShadow = !isSoftwareGl;
    rockInstanced.receiveShadow = true;
    rockTransforms.forEach((r, idx) => {
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(r.rx, r.ry, 0);
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      rockInstanced.setMatrixAt(idx, dummy.matrix);
      instColor.setHex(r.color);
      rockInstanced.setColorAt(idx, instColor);
    });
    rockInstanced.instanceMatrix.needsUpdate = true;
    if (rockInstanced.instanceColor) rockInstanced.instanceColor.needsUpdate = true;
    rockInstanced.computeBoundingSphere();
    modelGroup.add(rockInstanced);

    // 5. Miniature Campsite Tents in Alun-alun Suryakencana
    const tentSpots: [number, number, number][] = [
      [0.64, 0.36, 0x285a43],
      [0.72, 0.39, 0xf5f3ec],
      [0.44, 0.4, 0xd4a34f],
      [0.84, 0.32, 0x285a43],
    ];
    const tentGroups: THREE.Group[] = [];
    for (const [tx, tz, col] of tentSpots) {
      const tent = createMiniTentGroup(col);
      tent.position.set(tx, terrainHeight(tx, tz), tz);
      tent.rotation.y = (tx + tz) * 2.1;
      modelGroup.add(tent);
      tentGroups.push(tent);
    }

    // 6. Subtle Sea of Clouds around foothills
    const cloudCount = 85;
    const cloudPos = new Float32Array(cloudCount * 3);
    for (let i = 0; i < cloudCount; i++) {
      const angle = (i / cloudCount) * Math.PI * 2 + hash2(i, 51.3) * 0.4;
      const radius = 1.78 + hash2(i, 62.7) * 0.72;
      const cx = Math.cos(angle) * radius * 1.15;
      const cz = Math.sin(angle) * radius * 0.85;
      const cy = Math.max(terrainHeight(cx, cz) + 0.06, 0.14 + hash2(i, 74.1) * 0.14);
      cloudPos[i * 3] = cx;
      cloudPos[i * 3 + 1] = cy;
      cloudPos[i * 3 + 2] = cz;
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPos, 3));
    const cloudTex = createSoftCloudTexture();
    const cloudMat = new THREE.PointsMaterial({
      size: 0.44,
      map: cloudTex,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const cloudPoints = new THREE.Points(cloudGeo, cloudMat);
    modelGroup.add(cloudPoints);

    // 7. Toggleable Topographic Contour Lines
    const contourPoints: number[] = [];
    const levels = [0.18, 0.32, 0.46, 0.6, 0.74, 0.88, 1.0];
    const index = terrainGeo.index;

    if (index) {
      const idxArr = index.array;
      const vA = new THREE.Vector3();
      const vB = new THREE.Vector3();
      const vC = new THREE.Vector3();

      const interpEdge = (
        p1: THREE.Vector3,
        p2: THREE.Vector3,
        level: number,
      ): THREE.Vector3 | null => {
        if ((p1.y < level && p2.y < level) || (p1.y >= level && p2.y >= level)) {
          return null;
        }
        const ratio = (level - p1.y) / (p2.y - p1.y);
        return new THREE.Vector3(
          p1.x + ratio * (p2.x - p1.x),
          level + 0.007,
          p1.z + ratio * (p2.z - p1.z),
        );
      };

      for (const level of levels) {
        for (let i = 0; i < idxArr.length; i += 3) {
          vA.fromBufferAttribute(posAttr, idxArr[i]);
          vB.fromBufferAttribute(posAttr, idxArr[i + 1]);
          vC.fromBufferAttribute(posAttr, idxArr[i + 2]);

          const hits: THREE.Vector3[] = [];
          const ab = interpEdge(vA, vB, level);
          const bc = interpEdge(vB, vC, level);
          const ca = interpEdge(vC, vA, level);
          if (ab) hits.push(ab);
          if (bc) hits.push(bc);
          if (ca) hits.push(ca);

          if (hits.length === 2) {
            contourPoints.push(
              hits[0].x,
              hits[0].y,
              hits[0].z,
              hits[1].x,
              hits[1].y,
              hits[1].z,
            );
          }
        }
      }
    }

    const contourGeo = new THREE.BufferGeometry();
    contourGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(contourPoints, 3),
    );
    const contourMat = new THREE.LineBasicMaterial({
      color: 0xe8efe4,
      transparent: true,
      opacity: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const contourLines = new THREE.LineSegments(contourGeo, contourMat);
    contourGroupRef.current = contourLines;
    contourLines.visible = showContours;
    modelGroup.add(contourLines);

    // 8. Jalur Putri 3D Trail Ribbon
    const sampledTrailPts: THREE.Vector3[] = [];
    const baseCurve = new THREE.CatmullRomCurve3(
      JALUR_PUTRI_WAYPOINTS.map(([wx, wz]) => new THREE.Vector3(wx, 0, wz)),
    );
    for (let s = 0; s <= 64; s++) {
      const p = baseCurve.getPoint(s / 64);
      sampledTrailPts.push(
        new THREE.Vector3(p.x, terrainHeight(p.x, p.z) + 0.015, p.z),
      );
    }
    const trailCurve = new THREE.CatmullRomCurve3(sampledTrailPts);
    const trailGeo = new THREE.TubeGeometry(trailCurve, 76, 0.013, 6, false);
    const trailMat = new THREE.MeshStandardMaterial({
      color: 0xf5f3ec,
      emissive: 0xdde7d9,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const trailMesh = new THREE.Mesh(trailGeo, trailMat);
    modelGroup.add(trailMesh);

    // 9. Landmark Beacons
    const pinGeo = new THREE.SphereGeometry(0.025, 12, 12);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xf5f3ec,
      emissive: 0xf5f3ec,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    const landmarkWorldPositions = new Map<string, THREE.Vector3>();
    for (const lm of LANDMARKS) {
      const y = terrainHeight(lm.x, lm.z);
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(lm.x, y + 0.02, lm.z);
      modelGroup.add(pin);
      landmarkWorldPositions.set(
        lm.id,
        new THREE.Vector3(lm.x, y + lm.yOffset, lm.z),
      );
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const desiredCamPos = new THREE.Vector3(...initialPreset.position);
    const desiredTarget = new THREE.Vector3(...initialPreset.target);
    let isTransitioning = false;
    const _proj = new THREE.Vector3();
    const _dir = new THREE.Vector3();

    function updateProjectedLabels() {
      for (const lm of LANDMARKS) {
        const el = labelRefs.current[lm.id];
        const worldPos = landmarkWorldPositions.get(lm.id);
        if (!el || !worldPos) continue;
        _proj.copy(worldPos).project(camera);
        if (_proj.z > 1) {
          el.style.opacity = '0';
          continue;
        }
        const sx = ((_proj.x + 1) / 2) * width;
        const sy = ((-_proj.y + 1) / 2) * height;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
      }
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const glCtx = renderer.getContext() as WebGL2RenderingContext;
      if (!glCtx || typeof glCtx.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      glCtx.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && glCtx.getSyncParameter(sync, glCtx.SYNC_STATUS);
        if (state === glCtx.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) glCtx.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const delta = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (isTransitioning) {
          if (prefersReducedMotion || isSoftwareGl) {
            camera.position.copy(desiredCamPos);
            controls.target.copy(desiredTarget);
            isTransitioning = false;
          } else {
            const lambda = 7.5;
            camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, lambda, delta);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, lambda, delta);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, lambda, delta);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, lambda, delta);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, lambda, delta);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, lambda, delta);

            if (
              camera.position.distanceTo(desiredCamPos) < 0.015 &&
              controls.target.distanceTo(desiredTarget) < 0.015
            ) {
              camera.position.copy(desiredCamPos);
              controls.target.copy(desiredTarget);
              isTransitioning = false;
            }
          }
        }

        controls.update();
        renderer.render(scene, camera);
        updateProjectedLabels();

        const done = () => {
          renderBusy = false;
          if (renderDirty || isTransitioning) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    const onControlChange = () => {
      updateProjectedLabels();
      requestRender();
    };
    const onControlStart = () => {
      isTransitioning = false;
    };

    controls.addEventListener('change', onControlChange);
    controls.addEventListener('start', onControlStart);

    presetActionRef.current = (preset: CameraPreset) => {
      desiredCamPos.set(...preset.position);
      desiredTarget.set(...preset.target);
      isTransitioning = true;
      lastTime = performance.now();
      requestRender();
    };

    zoomActionRef.current = (factor: number) => {
      _dir.copy(camera.position).sub(controls.target);
      const currentDist = _dir.length();
      const nextDist = THREE.MathUtils.clamp(
        currentDist * factor,
        controls.minDistance,
        controls.maxDistance,
      );
      _dir.normalize().multiplyScalar(nextDist);
      desiredTarget.copy(controls.target);
      desiredCamPos.copy(controls.target).add(_dir);
      isTransitioning = true;
      lastTime = performance.now();
      requestRender();
    };

    const handleResize = () => {
      if (!container || disposed) return;
      width = Math.max(240, container.clientWidth);
      height = Math.max(240, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      requestRender();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();

      terrainGeo.dispose();
      terrainMat.dispose();
      albedoTex.dispose();
      bumpTex.dispose();
      skirtGeo.dispose();
      skirtMat.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      treeGeo.dispose();
      treeMat.dispose();
      rockGeo.dispose();
      rockMat.dispose();
      tentGroups.forEach((g) => {
        g.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      });
      cloudGeo.dispose();
      cloudMat.dispose();
      cloudTex.dispose();
      contourGeo.dispose();
      contourMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      envTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      contourGroupRef.current = null;
      presetActionRef.current = null;
      zoomActionRef.current = null;
      requestRenderRef.current = null;
    };
  }, []);

  const handleSelectPreset = (preset: CameraPreset) => {
    setActivePreset(preset.id);
    presetActionRef.current?.(preset);
  };

  const titleLabel =
    destinationName.trim() || 'Gunung Gede Pangrango · Jalur Putri';

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#152D22] shadow-xl">
      <div className="relative h-[300px] w-full sm:h-[360px] lg:h-[400px]">
        {webglUnavailable ? (
          <StaticTopographicFallback />
        ) : (
          <>
            <div
              ref={mountRef}
              className="h-full w-full cursor-grab active:cursor-grabbing"
              aria-label="Diorama 3D topografi Gunung Gede Pangrango skala proporsional dan Jalur Putri"
            />

            {/* Projected 3D landmark annotations */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {LANDMARKS.map((lm) => (
                <div
                  key={lm.id}
                  ref={(el) => {
                    labelRefs.current[lm.id] = el;
                  }}
                  style={{ opacity: 0 }}
                  className="absolute left-0 top-0 select-none rounded bg-[#0F1F17]/90 px-2 py-0.5 text-[10px] font-semibold tracking-tight text-[#F5F3EC] ring-1 ring-white/15 whitespace-nowrap"
                >
                  {lm.label}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Compact viewpoint controls & caption */}
      <div className="border-t border-white/10 bg-[#0F1F17] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 truncate text-xs text-[#DDE7D9]">
            <span className="font-semibold text-white">{titleLabel}</span>
            <span className="mx-1.5 text-white/40" aria-hidden="true">
              ·
            </span>
            <span className="text-[#DDE7D9]/80">Elevasi Proporsional TNGGP</span>
          </div>

          {!webglUnavailable && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => zoomActionRef.current?.(0.8)}
                aria-label="Perbesar tampilan 3D"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#1D4232] text-white transition-colors hover:bg-[#285A43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDE7D9]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => zoomActionRef.current?.(1.25)}
                aria-label="Perkecil tampilan 3D"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#1D4232] text-white transition-colors hover:bg-[#285A43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDE7D9]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowContours((v) => !v)}
                aria-pressed={showContours}
                className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDE7D9] ${
                  showContours
                    ? 'border-white/25 bg-[#285A43] text-white'
                    : 'border-white/15 bg-[#1D4232] text-[#DDE7D9]/80 hover:text-white'
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>Kontur</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset(CAMERA_PRESETS[0])}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-white/15 bg-[#1D4232] px-2 text-[11px] font-medium text-white transition-colors hover:bg-[#285A43] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDE7D9]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        {!webglUnavailable && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {CAMERA_PRESETS.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDE7D9] ${
                    isActive
                      ? 'bg-[#285A43] text-white ring-1 ring-white/25'
                      : 'bg-white/5 text-[#DDE7D9]/85 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
