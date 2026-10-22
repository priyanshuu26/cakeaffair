// A small WebGL "stage" shared by the hero cake and the anatomy cake:
// transparent renderer (DPR capped at 1.5), warm studio lights, a RoomEnvironment
// for reflections on the gold stand, a soft contact shadow, auto-fit camera,
// and a render loop that only runs while the canvas is on screen and the tab is visible.
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, DirectionalLight, HemisphereLight,
  NeutralToneMapping, PCFShadowMap, Mesh, PlaneGeometry, MeshBasicMaterial,
  CanvasTexture, SRGBColorSpace, Vector3, Group,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface StageOptions {
  /** World-space box the camera must keep in frame: [width, height]. */
  fit: [number, number];
  /** Point the camera looks at. */
  target: Vector3;
  /** Camera elevation (radians above the horizon). */
  elevation?: number;
  fov?: number;
  /** Extra margin factor around the fit box. */
  margin?: number;
}

export interface Stage {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  root: Group;
  /** Called every frame with (dt seconds, elapsed seconds). */
  onFrame: (cb: (dt: number, t: number) => void) => void;
  /** Render a single frame (used for reduced motion). */
  renderOnce: () => void;
  setFit: (fit: [number, number], target?: Vector3) => void;
  /** True while the loop is allowed to run (visible + tab active). */
  readonly running: boolean;
  dispose: () => void;
}

function radialTexture(inner: string, outer: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function createStage(canvas: HTMLCanvasElement, opts: StageOptions, animate = true): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.75;
  pmrem.dispose();

  // Warm key light from upper left, cool-ish sky fill, soft rim from behind.
  const key = new DirectionalLight(0xfff1e0, 2.1);
  key.position.set(-4, 8, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -3.2; key.shadow.camera.right = 3.2;
  key.shadow.camera.top = 6; key.shadow.camera.bottom = -1.5;
  key.shadow.camera.near = 1; key.shadow.camera.far = 25;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);
  const fill = new HemisphereLight(0xfff6ee, 0xe8c9b8, 0.9);
  scene.add(fill);
  const rim = new DirectionalLight(0xffe0d6, 1.1);
  rim.position.set(5, 4, -6);
  scene.add(rim);

  const root = new Group();
  scene.add(root);

  // Soft contact shadow: a radial blob (a real shadow catcher would get clipped by the canvas edge).
  const blob = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({
      map: radialTexture('rgba(46,26,22,0.36)', 'rgba(46,26,22,0)'),
      transparent: true, depthWrite: false,
    }),
  );
  blob.rotation.x = -Math.PI / 2;
  blob.scale.set(3.2, 2.4, 1);
  blob.position.y = 0.002;
  blob.renderOrder = -1;
  scene.add(blob);

  const camera = new PerspectiveCamera(opts.fov ?? 28, 1, 0.1, 100);
  let fit = opts.fit;
  let target = opts.target.clone();
  const elevation = opts.elevation ?? 0.2;
  const margin = opts.margin ?? 1.08;

  function placeCamera() {
    const aspect = camera.aspect;
    const tanV = Math.tan((camera.fov * Math.PI) / 360);
    const dH = (fit[1] * margin) / 2 / tanV;
    const dW = (fit[0] * margin) / 2 / (tanV * aspect);
    const d = Math.max(dH, dW);
    camera.position.set(0, target.y + Math.sin(elevation) * d, Math.cos(elevation) * d);
    camera.lookAt(target);
  }

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    placeCamera();
    if (!loopOn) renderer.render(scene, camera);
  }

  const frameCbs: ((dt: number, t: number) => void)[] = [];
  let last = performance.now();
  let elapsed = 0;
  let visible = false;
  let loopOn = false;

  function tick() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    elapsed += dt;
    for (const cb of frameCbs) cb(dt, elapsed);
    renderer.render(scene, camera);
  }

  function updateLoop() {
    const should = animate && visible && !document.hidden;
    if (should === loopOn) return;
    loopOn = should;
    if (should) {
      last = performance.now();
      renderer.setAnimationLoop(tick);
    } else {
      renderer.setAnimationLoop(null);
    }
  }

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    updateLoop();
  }, { rootMargin: '80px' });
  io.observe(canvas);
  const onVis = () => updateLoop();
  document.addEventListener('visibilitychange', onVis);
  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas);
  resize();

  return {
    renderer, scene, camera, root,
    onFrame: (cb) => { frameCbs.push(cb); },
    renderOnce: () => { for (const cb of frameCbs) cb(0, elapsed); renderer.render(scene, camera); },
    setFit: (f, t) => { fit = f; if (t) target = t.clone(); placeCamera(); },
    get running() { return loopOn; },
    dispose: () => {
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      renderer.setAnimationLoop(null);
      renderer.dispose();
    },
  };
}
