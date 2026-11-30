import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const palette = { active: 0x8868b7, settled: 0xc09555, discarded: 0x625d70 };
let current = null;
let raf = 0;

function faceNormal(vertices, face) {
  const a = new THREE.Vector3(...vertices[face[0]]);
  const b = new THREE.Vector3(...vertices[face[1]]);
  const c = new THREE.Vector3(...vertices[face[2]]);
  const normal = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  const center = face.reduce((p, index) => p.add(new THREE.Vector3(...vertices[index])), new THREE.Vector3()).divideScalar(face.length);
  if (normal.dot(center) < 0) normal.negate();
  return { normal, center };
}

function makeLabel(text, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = color;
  ctx.font = '700 112px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#17101f'; ctx.shadowBlur = 7;
  ctx.fillText(String(text), 128, 132);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), material);
  plane.userData.texture = texture;
  return plane;
}

function makeDie(item) {
  const { sides, value, geometry } = item;
  const group = new THREE.Group();
  const positions = [];
  geometry.f.forEach((face, index) => {
    const { normal, center } = faceNormal(geometry.v, face);
    const points = face.map(i => new THREE.Vector3(...geometry.v[i]));
    for (let i = 1; i < points.length - 1; i++) {
      positions.push(...points[0].toArray(), ...points[i].toArray(), ...points[i + 1].toArray());
    }
    const mat = new THREE.MeshStandardMaterial({
      color: palette.active, roughness: 0.34, metalness: 0.22,
      flatShading: true, side: THREE.DoubleSide
    });
    const number = sides === 100 ? String((index * 10) % 100).padStart(2, '0') : sides === 10 ? String((index + 1) % 10) : String(index + 1);
    const label = makeLabel(number, '#fff9ed');
    const edge = new THREE.Vector3().subVectors(points[1], points[0]).normalize();
    const up = new THREE.Vector3().crossVectors(normal, edge).normalize();
    const basis = new THREE.Matrix4().makeBasis(edge, up, normal);
    label.quaternion.setFromRotationMatrix(basis);
    label.position.copy(center).addScaledVector(normal, 0.018);
    group.add(label);
  });
  const meshGeometry = new THREE.BufferGeometry();
  meshGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  meshGeometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    color: palette.active, roughness: 0.32, metalness: 0.2,
    flatShading: true, side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(meshGeometry, material);
  mesh.scale.setScalar(0.91);
  group.children.forEach(child => { child.scale.setScalar(0.91); });
  group.add(mesh);
  group.userData.faceMaterials = [material];
  group.userData.labels = group.children.filter(child => child.userData.texture);
  group.userData.item = item;
  return group;
}

function dispose() {
  if (!current) return;
  cancelAnimationFrame(raf);
  current.renderer.dispose();
  current.scene.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      materials.forEach(mat => { if (mat.map) mat.map.dispose(); mat.dispose(); });
    }
  });
  current.renderer.domElement.remove();
  current = null;
}

export function render(container, items, onComplete) {
  dispose();
  const width = Math.max(180, container.clientWidth || 300);
  const height = Math.max(100, container.clientHeight || 112);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 7.2);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.domElement.className = 'dice-3d-canvas';
  renderer.domElement.setAttribute('aria-label', 'Dados tridimensionales animados');
  container.replaceChildren(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.7));
  const keyLight = new THREE.DirectionalLight(0xffedcf, 3.2);
  keyLight.position.set(-3, 5, 6); scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xbda0ff, 2.1);
  rimLight.position.set(4, -2, -3); scene.add(rimLight);

  const grid = items.length > 5;
  const columns = grid ? Math.min(6, Math.ceil(Math.sqrt(items.length * 1.8))) : items.length;
  const rows = grid ? Math.ceil(items.length / columns) : 1;
  const gap = grid ? 1.02 : 1.72;
  const rowGap = 0.98;
  const dice = items.map((item, index) => {
    const group = makeDie(item);
    const scale = grid ? 0.52 : items.length > 4 ? 0.68 : items.length > 2 ? 0.82 : 1;
    group.scale.setScalar(scale);
    const column = grid ? index % columns : index;
    const row = grid ? Math.floor(index / columns) : 0;
    const rowCount = grid ? Math.min(columns, items.length - row * columns) : items.length;
    group.position.x = column * gap - (rowCount - 1) * gap / 2;
    group.position.y = grid ? ((rows - 1) / 2 - row) * rowGap : 0;
    group.rotation.set(Math.random() * 5, Math.random() * 5, Math.random() * 5);
    scene.add(group);
    return group;
  });

  current = { scene, camera, renderer, dice };
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1650;
  const start = performance.now();
  const frame = now => {
    if (!current || current.scene !== scene) return;
    const progress = duration ? Math.min(1, (now - start) / duration) : 1;
    const index = Math.min(48, Math.round(progress * 48));
    dice.forEach((group, i) => {
      const frames = items[i].frames;
      const q = frames[Math.min(index, frames.length - 1)];
      group.quaternion.set(q[1], q[2], q[3], q[0]);
      const material = group.userData.faceMaterials[0];
      material.color.setHex(items[i].kept ? (progress >= 1 ? palette.settled : palette.active) : palette.discarded);
      group.userData.labels.forEach(label => {
        label.material.color.setHex(items[i].kept ? 0xffffff : 0xbab5c5);
      });
    });
    renderer.render(scene, camera);
    if (progress < 1) raf = requestAnimationFrame(frame);
    else if (typeof onComplete === 'function') onComplete();
  };
  raf = requestAnimationFrame(frame);
}

export function clear() { dispose(); }
