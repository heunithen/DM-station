import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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

function makeLabel(value, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = '#d9ad50';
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
    const label = makeLabel(number, sides === 6 ? 0.68 : sides === 10 ? 0.66 : 0.54, sides === 10 ? 0.44 : 0.54);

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


function makeD20ColorTexture(sourceMap) {
  if (!sourceMap?.image) return null;
  const image = sourceMap.image;
  const width = image.width || image.videoWidth || image.naturalWidth;
  const height = image.height || image.videoHeight || image.naturalHeight;
  if (!width || !height) return null;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height);
  const data = pixels.data;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const red = data[i];
    const green = data[i + 1];
    const blue = data[i + 2];
    const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
    const isGold = red > 105 && red > green * 1.18 && green > blue * 1.18;

    if (isGold) {
      // Keep the original gold trim and vertex accents.
      continue;
    }
    if (luminance < 115 || (blue > red * 1.12 && blue > green * 1.04)) {
      // Convert the dark blue/black numeral artwork to clean white.
      data[i] = data[i + 1] = data[i + 2] = 245;
    } else {
      // Remove the old pale body and white outline; use a uniform black base.
      data[i] = 8;
      data[i + 1] = 10;
      data[i + 2] = 13;
    }
  }

  context.putImageData(pixels, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = sourceMap.flipY;
  texture.wrapS = sourceMap.wrapS;
  texture.wrapT = sourceMap.wrapT;
  texture.channel = sourceMap.channel;
  texture.needsUpdate = true;
  return texture;
}

let d20ModelPromise = null;
async function makeD20Die() {
  if (!d20ModelPromise) {
    const loader = new GLTFLoader();
    const modelUrl = new URL('./dungeons__dragons_d20_die.glb', import.meta.url).href;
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
    if (object.isMesh) {
      object.frustumCulled = false;
      object.castShadow = false;
      object.receiveShadow = false;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      const diceMaterials = materials.map(sourceMaterial => {
        // Preserve the GLB's authored texture: it carries the white numerals
        // and gold detailing. Refine only the physical response of the surface.
        const material = sourceMaterial.clone();
        const recoloredMap = makeD20ColorTexture(sourceMaterial.map);
        if (recoloredMap) {
          material.map = recoloredMap;
          material.color?.set(0xffffff);
        } else {
          // If a mesh has no color map, keep it as the black body rather than
          // allowing the GLB's pale default material to create white borders.
          material.map = null;
          material.color?.set(0x080a0d);
        }
        if ('roughness' in material) material.roughness = 0.42;
        if ('metalness' in material) material.metalness = 0.12;
        if ('clearcoat' in material) material.clearcoat = 0.18;
        if ('clearcoatRoughness' in material) material.clearcoatRoughness = 0.34;
        if ('emissive' in material) {
          material.emissive.set(0x000000);
          material.emissiveIntensity = 0;
          material.emissiveMap = null;
        }
        material.needsUpdate = true;
        return material;
      });
      object.material = Array.isArray(object.material) ? diceMaterials : diceMaterials[0];
    }
  });
  const group = new THREE.Group();
  group.add(model);
  group.scale.setScalar(1.183); // 30% larger than the previous 0.91 scale.
  group.userData.item = { sides: 20, model: true };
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
  renderer.toneMappingExposure = 1.02;
  renderer.domElement.className = 'dice-3d-canvas';
  renderer.domElement.setAttribute('aria-label', 'Dados tridimensionales animados');
  container.replaceChildren(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x777b88, 1.25));
  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
  keyLight.position.set(-3, 5, 6); scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xdce8ff, 0.82);
  fillLight.position.set(4, 1, 3); scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.42);
  rimLight.position.set(2, -3, -4); scene.add(rimLight);

  const grid = items.length > 5;
  const columns = grid ? Math.min(6, Math.ceil(Math.sqrt(items.length * 1.8))) : items.length;
  const rows = grid ? Math.ceil(items.length / columns) : 1;
  const gap = grid ? 1.02 : 1.72;
  const rowGap = 0.98;
  current = { scene, camera, renderer, dice: [] };
  const dice = await Promise.all(items.map(async (item, index) => {
    let group;
    if (item.sides === 20) {
      try {
        group = await makeD20Die();
      } catch (error) {
        console.warn('No se pudo cargar el modelo GLB del d20; se usa el dado 3D integrado.', error);
        group = makeDie(item);
      }
    } else {
      group = makeDie(item);
    }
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
  }));

  if (sequence !== renderSequence || current?.scene !== scene) {
    scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(mat => mat.dispose());
    });
    renderer.dispose();
    renderer.domElement.remove();
    return;
  }
  current.dice = dice;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reduced ? 1200 : 2300;
  const start = performance.now();
  let completed = false;
  const watchdog = setTimeout(() => {
    if (completed || current?.scene !== scene) return;
    completed = true;
    dispose();
    if (typeof onError === 'function') onError(new Error('La animación 3D superó el tiempo límite.'));
  }, 3900);
  const frame = now => {
    if (!current || current.scene !== scene) return;
    try {
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      const index = Math.min(48, Math.round(progress * 48));
      dice.forEach((group, i) => {
        const frames = items[i].frames;
        const q = frames[Math.min(index, frames.length - 1)];
        group.quaternion.set(q[1], q[2], q[3], q[0]);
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
export function mountDieIcons(container, items) {
  if (!container || iconMount?.container === container) return;
  try {
    if (iconMount) {
      iconMount.observer?.disconnect();
      iconMount.renderer.dispose();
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
    renderer.toneMappingExposure = 1.35;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0.1, 100);
    camera.position.set(0, 0, 40);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 1.35));
    const key = new THREE.DirectionalLight(0xffe2a3, 3.1);
    key.position.set(-3, 5, 8); scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 1.4);
    fill.position.set(4, 1, 3); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xc18a2c, 2.2);
    rim.position.set(2, -3, -4); scene.add(rim);
    const models = [];
    items.forEach(item => {
      const icon = container.querySelector('[data-die-preview="' + item.id + '"]');
      if (!icon) return;
      const dice = item.id === 100 ? [-1, 1] : [0];
      dice.forEach((side, index) => {
        const dieItem = item.id === 100 ? { ...item, sides: 10, geometry: item.geometry } : item;
        const group = makeDie(dieItem);
        const scale = item.id === 100 ? 4.8 : 9.3;
        group.scale.setScalar(scale);
        group.rotation.set(0.52 + index * 0.08, -0.48 + index * 0.1, 0.12);
        scene.add(group);
        models.push({ group, icon, offset: item.id === 100 ? side * 5.5 : 0 });
      });
      icon.style.opacity = '0';
    });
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
    iconMount = { container, canvas, renderer, observer, update };
    container.classList.add('dice-icons-3d');
    update();
  } catch (error) {
    console.error('No se pudieron montar los iconos 3D:', error);
    container.querySelectorAll('[data-die-preview]').forEach(icon => { icon.style.opacity = '1'; });
  }
}

export function cancelRender() { renderSequence++; dispose(); }
export function clear() { renderSequence++; dispose(); }
