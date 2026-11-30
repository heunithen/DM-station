import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const palette = { body: 0x080a0d, edge: 0xc99b3b, discarded: 0x24262a };
let current = null;
let raf = 0;

function faceData(vertices, face) {
  const points = face.map(i => new THREE.Vector3(...vertices[i]));
  const center = points.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(points.length);
  const normal = new THREE.Vector3().crossVectors(
    new THREE.Vector3().subVectors(points[1], points[0]),
    new THREE.Vector3().subVectors(points[2], points[0])
  ).normalize();
  if (normal.dot(center) < 0) normal.negate();
  return { points, center, normal };
}

function makeLabel(value, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = '#d9ad50';
  ctx.font = '700 112px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#000000'; ctx.shadowBlur = 5;
  ctx.fillText(String(value), 128, 132);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  plane.userData.texture = texture;
  return plane;
}

function makeDie(item) {
  const { sides, geometry } = item;
  const group = new THREE.Group();
  const positions = [];
  const edgePositions = [];
  geometry.f.forEach((face, index) => {
    const { points, center, normal } = faceData(geometry.v, face);
    for (let i = 1; i < points.length - 1; i++) {
      positions.push(...points[0].toArray(), ...points[i].toArray(), ...points[i + 1].toArray());
    }
    points.forEach((p, i) => {
      const next = points[(i + 1) % points.length];
      edgePositions.push(...p.toArray(), ...next.toArray());
    });

    const number = sides === 100 ? String((index * 10) % 100).padStart(2, '0')
      : sides === 10 ? String((index + 1) % 10) : String(index + 1);
    const label = makeLabel(number, 0.48, 0.48);

    // The face-local "up" direction is chosen so the numeral reads upright
    // after this face is rotated toward the camera.
    let up = new THREE.Vector3(0, 1, 0).addScaledVector(normal, -normal.y);
    if (up.lengthSq() < 0.0001) up.set(1, 0, 0).addScaledVector(normal, -normal.x);
    up.normalize();
    const right = new THREE.Vector3().crossVectors(up, normal).normalize();
    up = new THREE.Vector3().crossVectors(normal, right).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, up, normal);
    label.quaternion.setFromRotationMatrix(basis);
    label.position.copy(center).addScaledVector(normal, 0.012);
    group.add(label);
  });

  const meshGeometry = new THREE.BufferGeometry();
  meshGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  meshGeometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    color: palette.body, roughness: 0.27, metalness: 0.42,
    flatShading: true, side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(meshGeometry, material);
  group.add(mesh);

  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
  const edgeMaterial = new THREE.LineBasicMaterial({ color: palette.edge, transparent: true, opacity: 0.98 });
  const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
  edges.scale.setScalar(1.002);
  group.add(edges);

  // Small gold vertex studs reinforce the metallic vertex finish.
  const unique = new Map();
  geometry.v.forEach(v => unique.set(v.map(n => n.toFixed(5)).join(','), v));
  const vertexGeometry = new THREE.SphereGeometry(0.035, 8, 6);
  const vertexMaterial = new THREE.MeshStandardMaterial({ color: palette.edge, metalness: 0.78, roughness: 0.22 });
  unique.forEach(v => {
    const stud = new THREE.Mesh(vertexGeometry, vertexMaterial);
    stud.position.set(...v);
    group.add(stud);
  });

  group.scale.setScalar(0.91);
  group.userData.labels = group.children.filter(child => child.userData.texture);
  group.userData.meshMaterial = material;
  group.userData.edgeMaterial = edgeMaterial;
  group.userData.vertexMaterial = vertexMaterial;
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
  const height = Math.max(120, container.clientHeight || 180);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0, 0.1, 7.4);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.domElement.className = 'dice-3d-canvas';
  renderer.domElement.setAttribute('aria-label', 'Dados tridimensionales animados');
  container.replaceChildren(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  const keyLight = new THREE.DirectionalLight(0xffe2a3, 3.4);
  keyLight.position.set(-3, 5, 6); scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xffffff, 1.7);
  fillLight.position.set(4, 1, 3); scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xc18a2c, 2.8);
  rimLight.position.set(2, -3, -4); scene.add(rimLight);

  const grid = items.length > 5;
  const columns = grid ? Math.min(6, Math.ceil(Math.sqrt(items.length * 1.8))) : items.length;
  const rows = grid ? Math.ceil(items.length / columns) : 1;
  const gap = grid ? 1.02 : 1.72;
  const rowGap = 0.98;
  const dice = items.map((item, index) => {
    const group = makeDie(item);
    const scale = grid ? 0.52 : items.length > 4 ? 0.68 : items.length > 2 ? 0.82 : 1;
    group.scale.multiplyScalar(scale);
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
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reduced ? 0 : 2300;
  const start = performance.now();
  const frame = now => {
    if (!current || current.scene !== scene) return;
    const progress = duration ? Math.min(1, (now - start) / duration) : 1;
    const index = Math.min(48, Math.round(progress * 48));
    dice.forEach((group, i) => {
      const frames = items[i].frames;
      const q = frames[Math.min(index, frames.length - 1)];
      group.quaternion.set(q[1], q[2], q[3], q[0]);
      group.userData.meshMaterial.color.setHex(items[i].kept ? palette.body : palette.discarded);
      group.userData.labels.forEach(label => {
        label.material.color.setHex(items[i].kept ? 0xffffff : 0x777777);
      });
    });
    renderer.render(scene, camera);
    if (progress < 1) raf = requestAnimationFrame(frame);
    else if (typeof onComplete === 'function') onComplete();
  };
  raf = requestAnimationFrame(frame);
}

export function clear() { dispose(); }
