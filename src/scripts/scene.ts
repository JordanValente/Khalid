import {
  ACESFilmicToneMapping,
  AmbientLight,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Clock,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";

type Mood = "atelier" | "flux";

const stops: Array<() => void> = [];
let active = 0;

function prefersStill() {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  return {
    reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: Boolean(nav.connection?.saveData),
    narrow: window.matchMedia("(max-width: 760px)").matches,
    weak: (navigator.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory != null && nav.deviceMemory <= 4),
  };
}

function markStatic(canvas: HTMLCanvasElement) {
  canvas.closest("[data-scene]")?.classList.add("is-static");
}

export function destroyScenes() {
  while (stops.length) stops.pop()?.();
}

export function bootScenes() {
  document.querySelectorAll<HTMLCanvasElement>("[data-webgl]").forEach((canvas) => {
    if (canvas.dataset.booted === "1") return;
    const stop = mount(canvas);
    if (stop) stops.push(stop);
  });
}

function mount(canvas: HTMLCanvasElement) {
  const root = canvas.closest<HTMLElement>("[data-scene]");
  const flags = prefersStill();
  const mood = (canvas.dataset.mood as Mood) || "atelier";
  const variant = canvas.dataset.variant === "compact" ? "compact" : "full";

  if (flags.reduce || flags.saveData || (flags.weak && flags.narrow)) {
    markStatic(canvas);
    return;
  }
  if ((flags.narrow || flags.weak) && active > 0) {
    markStatic(canvas);
    return;
  }

  const lite = flags.narrow || flags.weak || variant === "compact";
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: !lite,
      alpha: true,
      powerPreference: lite ? "low-power" : "high-performance",
    });
  } catch {
    markStatic(canvas);
    return;
  }
  if (!renderer.getContext()) {
    markStatic(canvas);
    return;
  }

  canvas.dataset.booted = "1";
  active += 1;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5));

  const scene = new Scene();
  scene.fog = new Fog(new Color("#10241e"), lite ? 8 : 6.5, 16);
  const camera = new PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 0.2, variant === "compact" ? 7.4 : 6.15);

  const geos: Array<{ dispose: () => void }> = [];
  const mats: Material[] = [];
  const track = <T extends Mesh | Points>(object: T) => {
    geos.push(object.geometry);
    const material = object.material;
    if (Array.isArray(material)) mats.push(...material);
    else mats.push(material);
    return object;
  };

  const copper = new MeshPhysicalMaterial({
    color: new Color("#c4784a"),
    metalness: 1,
    roughness: 0.24,
    clearcoat: lite ? 0 : 0.45,
    clearcoatRoughness: 0.28,
    emissive: new Color("#3a160c"),
    emissiveIntensity: 0.18,
  });
  const joint = new MeshStandardMaterial({
    color: new Color("#24312c"),
    metalness: 0.92,
    roughness: 0.32,
  });
  const filament = new MeshStandardMaterial({
    color: new Color("#f4d7b0"),
    emissive: new Color("#ffc27a"),
    emissiveIntensity: 0.7,
    metalness: 0.35,
    roughness: 0.28,
  });
  const sparkMat = new MeshStandardMaterial({
    color: new Color("#fff6e8"),
    emissive: new Color("#ffd7a1"),
    emissiveIntensity: 3.2,
    roughness: 0.4,
  });
  const airMat = new MeshStandardMaterial({
    color: new Color("#b7ebe0"),
    emissive: new Color("#7dcec0"),
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.45,
    roughness: 0.2,
    metalness: 0.05,
  });
  mats.push(copper, joint, filament, sparkMat, airMat);

  const radial = lite ? 8 : 14;
  const tubular = lite ? 48 : 90;

  const group = new Group();
  scene.add(group);

  const mainCurve = new CatmullRomCurve3([
    new Vector3(-2.15, -1.05, 0.25),
    new Vector3(-1.15, -0.35, 0.55),
    new Vector3(-0.15, 0.35, 0.15),
    new Vector3(0.85, 0.72, -0.25),
    new Vector3(1.85, 0.05, -0.05),
    new Vector3(2.35, -0.85, 0.35),
  ]);
  const branchCurve = new CatmullRomCurve3([
    new Vector3(0.85, 0.72, -0.25),
    new Vector3(1.15, 1.25, 0.05),
    new Vector3(0.55, 1.85, -0.15),
  ]);
  const wireCurve = new CatmullRomCurve3([
    new Vector3(-1.7, 1.05, -0.7),
    new Vector3(-0.45, 0.35, -0.85),
    new Vector3(0.55, -0.15, -0.55),
    new Vector3(1.55, -0.95, -0.9),
  ]);

  const main = track(new Mesh(new TubeGeometry(mainCurve, tubular, 0.075, radial, false), copper));
  const branch = track(new Mesh(new TubeGeometry(branchCurve, Math.round(tubular * 0.45), 0.045, radial, false), copper));
  const wire = track(new Mesh(new TubeGeometry(wireCurve, tubular, 0.012, 6, false), filament));
  group.add(main, branch, wire);

  const flange = track(new Mesh(new TorusGeometry(0.16, 0.028, 10, 28), joint));
  flange.position.set(0.85, 0.72, -0.25);
  flange.rotation.y = 0.6;
  const collar = track(new Mesh(new CylinderGeometry(0.09, 0.09, 0.12, 16), joint));
  collar.position.set(0.85, 0.72, -0.25);
  collar.rotation.z = Math.PI / 2.6;
  group.add(flange, collar);

  for (const point of [mainCurve.getPoint(0.18), mainCurve.getPoint(0.62), branchCurve.getPoint(0.85)]) {
    const knob = track(new Mesh(new SphereGeometry(0.055, 16, 16), joint));
    knob.position.copy(point);
    group.add(knob);
  }

  const spark = track(new Mesh(new SphereGeometry(lite ? 0.045 : 0.055, 16, 16), sparkMat));
  group.add(spark);
  const sparkLight = new PointLight("#ffb56a", lite ? 6 : 12, 3.4, 2);
  group.add(sparkLight);

  const air = track(new Mesh(new TorusGeometry(mood === "flux" ? 1.85 : 1.55, 0.012, 12, lite ? 48 : 80), airMat));
  air.rotation.x = 1.15;
  air.rotation.y = 0.4;
  const airB = track(new Mesh(new TorusGeometry(mood === "flux" ? 2.15 : 1.9, 0.006, 8, lite ? 40 : 70), airMat));
  airB.rotation.x = 1.35;
  airB.rotation.z = 0.5;
  group.add(air, airB);

  const count = lite ? 36 : 80;
  const motePositions = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const radius = (mood === "flux" ? 1.7 : 1.45) + (index % 5) * 0.06;
    motePositions[index * 3] = Math.cos(angle) * radius;
    motePositions[index * 3 + 1] = Math.sin(angle * 2) * 0.28;
    motePositions[index * 3 + 2] = Math.sin(angle) * 0.72;
  }
  const moteGeometry = new BufferGeometry();
  moteGeometry.setAttribute("position", new Float32BufferAttribute(motePositions, 3));
  const motes = new Points(
    moteGeometry,
    new PointsMaterial({
      color: "#dff8f2",
      size: lite ? 0.03 : 0.038,
      transparent: true,
      opacity: 0.75,
      sizeAttenuation: true,
      depthWrite: false,
    }),
  );
  geos.push(moteGeometry);
  mats.push(motes.material);
  group.add(motes);

  const floor = track(
    new Mesh(
      new CircleGeometry(3.4, lite ? 24 : 48),
      new MeshStandardMaterial({
        color: "#0c1c18",
        roughness: 1,
        metalness: 0,
        transparent: true,
        opacity: 0.45,
      }),
    ),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.35;
  group.add(floor);

  group.position.x = variant === "compact" ? 0.15 : 1.05;
  if (mood === "flux") group.scale.setScalar(1.08);

  scene.add(new HemisphereLight("#f4e4d4", "#0d2420", 0.7));
  scene.add(new AmbientLight("#f2e2d2", 0.25));
  const key = new DirectionalLight("#fff1df", 2.4);
  key.position.set(3.5, 4.2, 4);
  scene.add(key);
  const rim = new DirectionalLight("#8fd0c4", 1.3);
  rim.position.set(-4, 1.2, -2);
  scene.add(rim);

  const pointer = new Vector2();
  const pointerTarget = new Vector2();
  const fine = window.matchMedia("(pointer: fine)").matches;
  const onPointer = (event: PointerEvent) => {
    pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointerTarget.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

  const clock = new Clock();
  const sparkPos = new Vector3();
  let frame = 0;
  let visible = true;

  const resize = () => {
    const width = canvas.clientWidth || root?.clientWidth || 1;
    const height = canvas.clientHeight || root?.clientHeight || 1;
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(root ?? canvas);

  const visibility = new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    },
    { threshold: 0.05 },
  );
  visibility.observe(root ?? canvas);

  const render = () => {
    frame = requestAnimationFrame(render);
    if (document.hidden || !visible) return;
    const time = clock.getElapsedTime();
    const bounds = (root ?? canvas).getBoundingClientRect();
    const progress = bounds.height
      ? Math.min(Math.max(-bounds.top / bounds.height, 0), 1)
      : 0;
    if (fine) pointer.lerp(pointerTarget, 0.06);
    group.rotation.y = time * 0.11 + pointer.x * 0.28 + progress * 0.55;
    group.rotation.x = pointer.y * -0.12 + progress * 0.1;
    group.position.y = progress * -0.35;
    camera.position.x = pointer.x * 0.38;
    camera.position.y = 0.2 + pointer.y * -0.22;
    camera.lookAt(0.15, 0.05, 0);
    wireCurve.getPoint((time * 0.16) % 1, sparkPos);
    spark.position.copy(sparkPos);
    sparkLight.position.copy(sparkPos);
    air.rotation.z = time * 0.18;
    airB.rotation.z = -time * 0.1;
    motes.rotation.y = time * 0.08;
    renderer.render(scene, camera);
    if (time > 0.05) root?.classList.add("is-live");
  };
  render();

  const onLost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
  };
  canvas.addEventListener("webglcontextlost", onLost);

  return () => {
    cancelAnimationFrame(frame);
    if (fine) window.removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("webglcontextlost", onLost);
    observer.disconnect();
    visibility.disconnect();
    geos.forEach((geometry) => geometry.dispose());
    mats.forEach((material) => material.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    delete canvas.dataset.booted;
    active = Math.max(0, active - 1);
  };
}

function bind() {
  const flag = "__khalidScene";
  const host = window as Window & { [flag]?: boolean };
  if (!host[flag]) {
    host[flag] = true;
    document.addEventListener("astro:page-load", () => bootScenes());
    document.addEventListener("astro:before-swap", () => destroyScenes());
  }
  bootScenes();
}

bind();
