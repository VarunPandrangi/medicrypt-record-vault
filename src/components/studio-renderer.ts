import {
  ACESFilmicToneMapping, CatmullRomCurve3, DirectionalLight, Group, HemisphereLight, Mesh,
  MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, Scene, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function plate(
  model: Group, size: [number, number, number], material: MeshPhysicalMaterial,
  position: [number, number, number], bevel: number,
) {
  const part = new Mesh(new RoundedBoxGeometry(...size, 4, bevel), material);
  part.position.set(...position);
  model.add(part);
  return part;
}

function makeModel() {
  const model = new Group();
  const obsidian = new MeshPhysicalMaterial({ color: '#272039', metalness: .7, roughness: .27, clearcoat: .9 });
  const glass = new MeshPhysicalMaterial({ color: '#7c68a2', metalness: .38, roughness: .1, clearcoat: 1 });
  const rim = new MeshPhysicalMaterial({ color: '#ae97d2', metalness: .57, roughness: .33 });
  const etch = new MeshPhysicalMaterial({ color: '#e0c4ff', emissive: '#7958a8', emissiveIntensity: .22, roughness: .38 });

  for (const [x, y, z] of [[-.34, -.13, -.65], [-.16, -.06, -.14], [0, 0, .43]]) {
    plate(model, [1.88, 1.86, .15], rim, [x, y, z], .065);
    plate(model, [1.79, 1.77, .12], obsidian, [x, y, z + .075], .052);
    plate(model, [1.7, 1.67, .025], glass, [x, y, z + .138], .012);
  }

  for (let ridge = 0; ridge < 8; ridge++) {
    const curl = .22 + ridge * .066;
    const points = [];
    for (let index = 0; index <= 38; index++) {
      const angle = -.78 + (index / 38) * (4.5 + .14 * ridge);
      points.push(new Vector3(curl * Math.cos(angle), curl * 1.12 * Math.sin(angle) - .06, .586));
    }
    model.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(points), 42, .008, 5, false), etch));
  }
  return model;
}

export function mountStudio(element: HTMLElement) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, .1, 30);
  camera.position.set(0, .32, 6.5);
  const environment = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(environment, .04);
  scene.environment = reflections.texture;
  environment.dispose();
  pmrem.dispose();

  const key = new DirectionalLight('#fff1db', 3.1);
  key.position.set(2.2, 2, 4);
  const edge = new DirectionalLight('#d5adff', 4);
  edge.position.set(-4, 1.5, 2);
  const model = makeModel();
  scene.add(model, key, edge, new HemisphereLight('#dbe7f2', '#362e25', 1.3));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const start = performance.now();
  let visible = true;
  let frame: number;
  let pointerX = 0;
  let pointerY = 0;
  let lastPose = '';

  function render(time: number) {
    const fixed = reduced.matches;
    const opening = fixed ? 0 : Math.max(0, 1 - (time - start) / 2260) ** 3;
    model.rotation.set(-.28 + (fixed ? 0 : pointerY * .6) + opening * .43,
      -.48 + (fixed ? 0 : pointerX * .8) + opening * 1.32, -.23 + opening * .18);
    edge.position.x = -4 + opening * 5.5 + (fixed ? 0 : pointerX * 3);
    renderer.render(scene, camera);
  }

  function animate(time: number) {
    const pose = `${reduced.matches}:${pointerX}:${pointerY}`;
    if (visible && !document.hidden && (pose !== lastPose || (!reduced.matches && time - start < 2260))) {
      render(time);
      lastPose = pose;
    }
    frame = requestAnimationFrame(animate);
  }

  const resize = new ResizeObserver(([{ contentRect: { width, height } }]) => {
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.z = camera.aspect < 1 ? 6.5 / camera.aspect : 6.5;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render(performance.now());
    element.dataset.ready = 'true';
  });
  const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  function point(event: PointerEvent) {
    const bounds = element.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width - .5;
    pointerY = (event.clientY - bounds.top) / bounds.height - .5;
  }
  function center() { pointerX = pointerY = 0; }

  element.append(renderer.domElement);
  resize.observe(element);
  visibility.observe(element);
  element.addEventListener('pointermove', point);
  element.addEventListener('pointerleave', center);
  frame = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    visibility.disconnect();
    element.removeEventListener('pointermove', point);
    element.removeEventListener('pointerleave', center);
    const materials = new Set<MeshPhysicalMaterial>();
    model.traverse(object => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        materials.add(object.material);
      }
    });
    materials.forEach(material => material.dispose());
    reflections.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    delete element.dataset.ready;
  };
}
