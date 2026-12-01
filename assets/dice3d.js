import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const palette = { body: 0x080a0d, edge: 0xc99b3b, discarded: 0x24262a };
let current = null;
let raf = 0;
let renderSequence = 0;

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

function makeLabel(value, width, height, color = '#d9ad50') {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = color;
  ctx.font = (String(value).length > 2 ? '700 118px Georgia, serif' : '700 148px Georgia, serif');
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

    const number = item.labelValues?.[index] ?? (sides === 100 ? String((index * 10) % 100).padStart(2, '0')
      : sides === 10 ? String((index + 1) % 10) : String(index + 1));
    const label = makeLabel(number, sides === 6 ? 0.68 : sides === 10 ? 0.66 : 0.54, sides === 10 ? 0.44 : 0.54, sides === 20 ? '#ffffff' : '#d9ad50');

    // The face-local "up" direction is chosen so the numeral reads upright
    // after this face is rotated toward the camera.
    let up = new THREE.Vector3(0, 1, 0).addScaledVector(normal, -normal.y);
    if (up.lengthSq() < 0.0001) up.set(1, 0, 0).addScaledVector(normal, -normal.x);
    up.normalize();
    const right = new THREE.Vector3().crossVectors(up, normal).normalize();
    up = new THREE.Vector3().crossVectors(normal, right).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, up, normal);
    label.quaternion.setFromRotationMatrix(basis);
    label.position.copy(center).addScaledVector(normal, 0.018);
    group.add(label);
  });

  const meshGeometry = new THREE.BufferGeometry();
  meshGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  meshGeometry.computeVertexNormals();
  const plasticCanvas = document.createElement('canvas');
  plasticCanvas.width = plasticCanvas.height = 128;
  const plasticCtx = plasticCanvas.getContext('2d');
  plasticCtx.fillStyle = '#808080'; plasticCtx.fillRect(0, 0, 128, 128);
  const noise = plasticCtx.createImageData(128, 128);
  for (let i = 0; i < noise.data.length; i += 4) {
    const grain = 112 + Math.random() * 32;
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = grain;
    noise.data[i + 3] = 255;
  }
  plasticCtx.putImageData(noise, 0, 0);
  const grainTexture = new THREE.CanvasTexture(plasticCanvas);
  grainTexture.wrapS = grainTexture.wrapT = THREE.RepeatWrapping;
  grainTexture.repeat.set(2, 2);
  const material = new THREE.MeshStandardMaterial({
    color: palette.body, roughness: 0.36, metalness: 0.16,
    bumpMap: grainTexture, bumpScale: 0.018,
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
  const vertexGeometry = new THREE.SphereGeometry(0.047, 12, 8);
  const vertexMaterial = new THREE.MeshStandardMaterial({ color: palette.edge, metalness: 0.78, roughness: 0.22 });
  unique.forEach(v => {
    const stud = new THREE.Mesh(vertexGeometry, vertexMaterial);
    stud.position.set(...v);
    group.add(stud);
  });

  group.scale.setScalar(0.91);
  group.userData.labels = group.children.filter(child => child.userData.texture);
  group.userData.meshMaterial = material;
  group.userData.grainTexture = grainTexture;
  group.userData.edgeMaterial = edgeMaterial;
  group.userData.vertexMaterial = vertexMaterial;
  group.userData.item = item;
  return group;
}



let d20ModelPromise = null;
async function makeD20Die() {
  if (!d20ModelPromise) {
    const loader = new GLTFLoader();
    const modelUrl = new URL('./D20%20dorado.glb', import.meta.url).href;
    d20ModelPromise = loader.loadAsync(modelUrl).then(gltf => gltf.scene).catch(error => {
      d20ModelPromise = null;
      throw error;
    });
  }
  const source = await d20ModelPromise;
  const model = source.clone(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  model.position.sub(center);
  const maxDimension = Math.max(size.x, size.y, size.z) || 1;
  model.scale.setScalar(2.25 / maxDimension);
  model.traverse(object => {
    if (!object.isMesh) return;
    // The GLB geometry is shared with the cached source model. Keep it alive
    // when an individual roll scene is disposed.
    object.userData.sharedGeometry = true;
    object.frustumCulled = false;
    object.castShadow = false;
    object.receiveShadow = false;
    // Preserve the GLB's physically based materials so they react to
    // the studio environment lighting instead of becoming unlit/flat.
    const cloneMaterial = sourceMaterial => {
      const material = sourceMaterial.clone();
      for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap',
        'aoMap', 'emissiveMap', 'bumpMap', 'alphaMap']) {
        if (sourceMaterial[key]) material[key] = sourceMaterial[key].clone();
      }
      return material;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(cloneMaterial)
      : cloneMaterial(object.material);
  });
  const group = new THREE.Group();
  group.add(model);
  // Original uploaded GLB model, scaled to 70% larger and then another 30%.
  group.scale.setScalar(2.61437);
  group.userData.item = { sides: 20, model: true };
  return group;
}

function dispose() {
  if (!current) return;
  cancelAnimationFrame(raf);
  current.environmentTexture?.dispose();
  current.renderer.dispose();
  current.scene.traverse(obj => {
    if (obj.geometry && !obj.userData.sharedGeometry) obj.geometry.dispose();
    if (obj.material) {
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      materials.forEach(mat => { if (mat.map) mat.map.dispose(); if (mat.bumpMap) mat.bumpMap.dispose(); mat.dispose(); });
    }
  });
  current.renderer.domElement.remove();
  current = null;
}

export async function render(container, items, onComplete, onError) {
  const sequence = ++renderSequence;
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
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'dice-3d-canvas';
  renderer.domElement.setAttribute('aria-label', 'Dados tridimensionales animados');
  container.replaceChildren(renderer.domElement);

  // Neutral studio IBL: light comes from the surrounding environment,
  // producing broad reflections across metallic surfaces without hard shadows.
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const environmentScene = new RoomEnvironment();
  const environmentTarget = pmremGenerator.fromScene(environmentScene, 0.04);
  scene.environment = environmentTarget.texture;
  environmentScene.dispose?.();
  pmremGenerator.dispose();
  scene.environmentIntensity = 1.6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc2b9a5, 1.15));
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const softKey = new THREE.DirectionalLight(0xfff1d6, 0.35);
  softKey.position.set(-3, 4, 5); scene.add(softKey);

  const grid = items.length > 5;
  const columns = grid ? Math.min(6, Math.ceil(Math.sqrt(items.length * 1.8))) : items.length;
  const rows = grid ? Math.ceil(items.length / columns) : 1;
  // Mantener una separación visible entre modelos, especialmente en tiradas múltiples.
  const gap = grid ? 2.15 : 3.2;
  const rowGap = 2.15;
  current = { scene, camera, renderer, dice: [], environmentTexture: environmentTarget.texture };
  const dice = await Promise.all(items.map(async (item, index) => {
    let group;
    if (item.sides === 20) {
      try {
        group = await makeD20Die();
      } catch (error) {
        // Never substitute the old procedural black d20 for the uploaded model.
        console.error('No se pudo cargar assets/D20 dorado.glb; se omite este d20.', error);
        group = new THREE.Group();
        group.visible = false;
        group.userData.item = { sides: 20, model: true, loadFailed: true };
      }
    } else {
      group = makeDie(item);
    }
    const scale = (grid ? 0.52 : items.length > 4 ? 0.68 : items.length > 2 ? 0.82 : 1) * (item.sides === 20 ? 0.5 : 1);
    group.scale.multiplyScalar(scale);
    const column = grid ? index % columns : index;
    const row = grid ? Math.floor(index / columns) : 0;
    const rowCount = grid ? Math.min(columns, items.length - row * columns) : items.length;
    group.position.x = column * gap - (rowCount - 1) * gap / 2;
    group.position.y = grid ? ((rows - 1) / 2 - row) * rowGap : 0;
    group.userData.rollOrigin = group.position.clone();
    group.rotation.set(Math.random() * 5, Math.random() * 5, Math.random() * 5);
    scene.add(group);
    return group;
  }));

  // Alejar la cámara según la distribución para que los dados separados sigan dentro del encuadre.
  const horizontalSpan = grid
    ? Math.min(columns, items.length) * gap
    : Math.max(1, items.length - 1) * gap;
  const verticalSpan = grid ? Math.max(1, rows - 1) * rowGap : 0;
  const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
  const fitDistance = Math.max(
    horizontalSpan / (2 * Math.tan(halfFov) * (width / height)),
    verticalSpan / (2 * Math.tan(halfFov))
  ) * 1.22;
  camera.position.z = Math.max(7.4, fitDistance);

  if (sequence !== renderSequence || current?.scene !== scene) {
    scene.traverse(obj => {
      if (obj.geometry && !obj.userData.sharedGeometry) obj.geometry.dispose();
      if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(mat => mat.dispose());
    });
    renderer.dispose();
    renderer.domElement.remove();
    if (typeof onError === 'function') onError(new Error('La tirada fue reemplazada por otra más reciente.'));
    return;
  }
  current.dice = dice;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reduced ? 1200 : 2850;
  const start = performance.now();
  let completed = false;
  const watchdog = setTimeout(() => {
    if (completed || current?.scene !== scene) return;
    completed = true;
    dispose();
    if (typeof onError === 'function') onError(new Error('La animación 3D superó el tiempo límite.'));
  }, 4600);
  const frame = now => {
    if (!current || current.scene !== scene) return;
    try {
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      const index = Math.min(48, Math.round(progress * 48));
      dice.forEach((group, i) => {
        const frames = Array.isArray(items[i]?.frames) ? items[i].frames : [];
        const q = frames[Math.min(index, frames.length - 1)] || frames[frames.length - 1] || [1, 0, 0, 0];
        group.quaternion.set(q[1], q[2], q[3], q[0]);
        const origin = group.userData.rollOrigin;
        if (origin && items[i]?.sides === 20) {
          const travel = 1 - Math.pow(1 - progress, 2.15);
          const arc = Math.sin(Math.PI * travel);
          const settle = Math.pow(1 - travel, 1.35);
          group.position.set(
            origin.x - 1.28 * (1 - travel),
            origin.y + 0.92 * arc + Math.sin(travel * Math.PI * 7) * 0.13 * settle,
            origin.z + 0.22 * arc
          );
        }
        if (group.userData.meshMaterial) group.userData.meshMaterial.color.setHex(items[i].kept ? palette.body : palette.discarded);
      });
      renderer.render(scene, camera);
      if (progress < 1) raf = requestAnimationFrame(frame);
      else { completed = true; clearTimeout(watchdog); if (typeof onComplete === 'function') onComplete(); }
    } catch (error) {
      completed = true; clearTimeout(watchdog); dispose();
      if (typeof onError === 'function') onError(error);
      else console.error('Dice renderer failed:', error);
    }
  };
  raf = requestAnimationFrame(frame);
}


let iconMount = null;
export async function mountDieIcons(container, items) {
  if (!container || iconMount?.container === container) return;
  try {
    if (iconMount) {
      iconMount.observer?.disconnect();
      iconMount.renderer.dispose();
      iconMount.environmentTexture?.dispose();
      iconMount.canvas.remove();
      iconMount = null;
    }
    const canvas = document.createElement('canvas');
    canvas.className = 'quick-dice-3d-icons';
    Object.assign(canvas.style, {
      position: 'absolute', left: '0', top: '0', pointerEvents: 'none',
      zIndex: '2', display: 'block'
    });
    container.appendChild(canvas);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const environmentScene = new RoomEnvironment();
    const environmentTarget = pmremGenerator.fromScene(environmentScene, 0.04);
    scene.environment = environmentTarget.texture;
    environmentScene.dispose?.();
    pmremGenerator.dispose();
    scene.environmentIntensity = 1.6;
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    scene.add(new THREE.HemisphereLight(0xffffff, 0xc2b9a5, 0.8));
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0.1, 100);
    camera.position.set(0, 0, 40);
    camera.lookAt(0, 0, 0);
    const models = [];
    for (const item of items) {
      const icon = container.querySelector('[data-die-preview="' + item.id + '"]');
      if (!icon) continue;
      const dice = item.id === 100 ? [-1, 1] : [0];
      for (let index = 0; index < dice.length; index++) {
        let group;
        if (item.id === 20) {
          // The quick-access d20 must use the same uploaded gold GLB as the roll animation.
          group = await makeD20Die();
          group.scale.setScalar(1.98);
        } else {
          const dieItem = item.id === 100 ? { ...item, sides: 10, geometry: item.geometry } : item;
          group = makeDie(dieItem);
          group.scale.setScalar(item.id === 100 ? 4.8 : 9.3);
        }
        group.rotation.set(0.52 + index * 0.08, -0.48 + index * 0.1, 0.12);
        scene.add(group);
        models.push({ group, icon, offset: item.id === 100 ? dice[index] * 5.5 : 0 });
      }
      icon.style.opacity = '0';
    }
    const update = () => {
      const width = Math.max(1, container.scrollWidth);
      const height = Math.max(1, container.clientHeight);
      renderer.setSize(width, height, false);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      camera.left = 0; camera.right = width; camera.top = height; camera.bottom = 0;
      camera.updateProjectionMatrix();
      const bounds = container.getBoundingClientRect();
      models.forEach(({ group, icon, offset }) => {
        const rect = icon.getBoundingClientRect();
        group.position.set(rect.left - bounds.left + container.scrollLeft + rect.width / 2 + offset,
          height - (rect.top - bounds.top + rect.height / 2), 0);
      });
      renderer.render(scene, camera);
    };
    const observer = new ResizeObserver(update);
    observer.observe(container);
    container.addEventListener('scroll', update, { passive: true });
    iconMount = { container, canvas, renderer, observer, update, environmentTexture: environmentTarget.texture };
    container.classList.add('dice-icons-3d');
    update();
  } catch (error) {
    console.error('No se pudieron montar los iconos 3D:', error);
    container.querySelectorAll('[data-die-preview]').forEach(icon => { icon.style.opacity = '1'; });
  }
}
export function cancelRender() { renderSequence++; dispose(); }
export function clear() { renderSequence++; dispose(); }
