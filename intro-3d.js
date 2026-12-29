import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(() => {
  'use strict';

  const canvas = document.getElementById('intro3DCanvas');
  const stage = document.getElementById('intro3DStage');
  const intro = document.getElementById('cinematicIntro');
  if (!canvas || !stage || !intro) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const clamp = THREE.MathUtils.clamp;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !coarsePointer,
      powerPreference: coarsePointer ? 'low-power' : 'high-performance',
      stencil: false,
      depth: true
    });
  } catch (error) {
    stage.classList.add('webgl-unavailable');
    console.warn('ELSAADANY 3D intro: WebGL unavailable; CSS fallback remains active.', error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.5 : 1.85));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  // The scene has no shadow-receiving floor. Disabling shadow maps avoids
  // expensive mobile GPU work without removing the carefully placed lighting.
  renderer.shadowMap.enabled = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0.08, 0.04, 10.2);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xe9e5d9, 0x17120a, 1.8));

  const key = new THREE.DirectionalLight(0xffe5ad, 3.25);
  key.position.set(-4, 6, 8);
  scene.add(key);

  const rim = new THREE.PointLight(0xd5a84e, 72, 18, 2);
  rim.position.set(4, 1.8, -2);
  scene.add(rim);

  const cool = new THREE.PointLight(0x9fb8d0, 24, 14, 2);
  cool.position.set(-4, -1, 3);
  scene.add(cool);

  const front = new THREE.PointLight(0xfff1d0, 18, 12, 2);
  front.position.set(0, 3, 7);
  scene.add(front);

  const phone = new THREE.Group();
  scene.add(phone);
  const parts = Object.create(null);

  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xb89a5b, metalness: 0.92, roughness: 0.22,
    clearcoat: 1, clearcoatRoughness: 0.12
  });
  const titanium = new THREE.MeshPhysicalMaterial({
    color: 0x77736a, metalness: 0.96, roughness: 0.2, clearcoat: 0.8
  });
  const darkGlass = new THREE.MeshPhysicalMaterial({
    color: 0x080a0d, metalness: 0.32, roughness: 0.12,
    clearcoat: 1, clearcoatRoughness: 0.045
  });
  const screenMat = new THREE.MeshPhysicalMaterial({
    color: 0x11151b, metalness: 0.18, roughness: 0.08,
    clearcoat: 1, clearcoatRoughness: 0.025,
    emissive: 0x171007, emissiveIntensity: 0.32
  });
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x24382d, metalness: 0.45, roughness: 0.55
  });
  const chipMat = new THREE.MeshStandardMaterial({
    color: 0x151719, metalness: 0.8, roughness: 0.25
  });
  const batteryMat = new THREE.MeshPhysicalMaterial({
    color: 0x292a28, metalness: 0.55, roughness: 0.34, clearcoat: 0.8
  });

  function roundedShape(width, height, radius) {
    const x = -width / 2;
    const y = -height / 2;
    const shape = new THREE.Shape();
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
  }

  function plate(width, height, radius, depth, material, bevel = 0.035) {
    const geometry = new THREE.ExtrudeGeometry(
      roundedShape(width, height, radius),
      {
        depth,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: bevel,
        bevelThickness: bevel,
        curveSegments: 12
      }
    );
    geometry.center();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    return mesh;
  }

  function addPart(name, mesh, position, explode, rotation = { x: 0, y: 0, z: 0 }) {
    const pivot = new THREE.Group();
    pivot.position.set(...position);
    pivot.rotation.set(rotation.x, rotation.y, rotation.z);
    pivot.add(mesh);
    phone.add(pivot);

    parts[name] = {
      pivot,
      base: new THREE.Vector3(...position),
      explode: new THREE.Vector3(...explode),
      baseRot: new THREE.Euler(rotation.x, rotation.y, rotation.z)
    };
    return pivot;
  }

  // Precision-machined outer chassis and internal assemblies.
  const frame = plate(2.18, 4.48, 0.28, 0.16, titanium, 0.045);
  addPart('frame', frame, [0, 0, 0], [0.02, 0.03, 1.75], { x: 0.02, y: 0, z: -0.025 });

  const rear = plate(2.06, 4.34, 0.245, 0.075, darkGlass, 0.025);
  addPart('rear', rear, [0, 0, -0.17], [-0.22, 0.12, -1.85], { x: 0, y: 0, z: 0.035 });

  const board = plate(1.78, 3.72, 0.16, 0.07, boardMat, 0.018);
  addPart('board', board, [0, 0, 0.12], [0.34, 0.02, -0.58], { x: 0, y: 0, z: 0.018 });

  const traceMat = new THREE.MeshStandardMaterial({
    color: 0xc7a45a, metalness: 0.82, roughness: 0.28,
    emissive: 0x49330e, emissiveIntensity: 0.22
  });

  function bar(parent, x, y, z, width, height, depth, material = traceMat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  const boardPivot = parts.board.pivot;
  [
    [-0.55, 0.85, 0.06, 0.52, 0.025], [0.5, 0.72, 0.06, 0.38, 0.025],
    [-0.52, -0.72, 0.06, 0.48, 0.025], [0.48, -0.95, 0.06, 0.42, 0.025],
    [-0.68, 0.12, 0.06, 0.18, 0.025], [0.64, -0.22, 0.06, 0.22, 0.025]
  ].forEach(([x, y, z, width, height]) => bar(boardPivot, x, y, z, width, height, 0.025));

  const soc = plate(0.62, 0.72, 0.07, 0.11, chipMat, 0.012);
  soc.position.set(-0.08, 0.12, 0.12);
  boardPivot.add(soc);

  const memory = plate(0.38, 0.42, 0.05, 0.08, chipMat, 0.01);
  memory.position.set(0.47, -0.5, 0.12);
  boardPivot.add(memory);

  for (let i = 0; i < 9; i += 1) {
    const capacitor = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 16), gold);
    capacitor.rotation.x = Math.PI / 2;
    capacitor.position.set(-0.62 + (i % 3) * 0.18, -1.15 + Math.floor(i / 3) * 0.16, 0.1);
    boardPivot.add(capacitor);
  }

  const battery = plate(1.23, 2.02, 0.12, 0.13, batteryMat, 0.025);
  const batteryPivot = addPart('battery', battery, [0.02, -0.08, 0.31], [0.08, -0.15, 1.42], { x: 0, y: 0, z: -0.018 });
  const batteryInset = plate(
    1.04, 1.82, 0.08, 0.012,
    new THREE.MeshStandardMaterial({ color: 0x17191a, metalness: 0.25, roughness: 0.4 }),
    0.01
  );
  batteryInset.position.z = 0.085;
  batteryPivot.add(batteryInset);
  bar(batteryPivot, 0, 0.55, 0.11, 0.34, 0.035, 0.025, gold);

  // OLED glass and layered sensor island.
  const screen = plate(2.08, 4.36, 0.25, 0.045, screenMat, 0.018);
  const screenPivot = addPart('screen', screen, [0, 0, 0.57], [0, 0.2, 2.55], { x: 0, y: 0, z: 0.012 });
  const screenGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 2.95),
    new THREE.MeshBasicMaterial({ color: 0x6b4a1b, transparent: true, opacity: 0.12 })
  );
  screenGlow.position.set(0, -0.22, 0.04);
  screenPivot.add(screenGlow);

  const island = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.105, 0.38, 5, 12),
    new THREE.MeshStandardMaterial({ color: 0x020304, metalness: 0.2, roughness: 0.12 })
  );
  island.rotation.z = Math.PI / 2;
  island.position.set(0, 1.86, 0.065);
  screenPivot.add(island);

  // Triple-camera module and optical lens stacks.
  const cameraBlock = plate(0.83, 1.18, 0.13, 0.15, titanium, 0.025);
  cameraBlock.position.set(-0.49, 1.42, 0.11);
  parts.rear.pivot.add(cameraBlock);

  const lensGlass = new THREE.MeshPhysicalMaterial({
    color: 0x07101a, metalness: 0.55, roughness: 0.08,
    clearcoat: 1, emissive: 0x102638, emissiveIntensity: 0.24
  });

  [[-0.73, 1.75], [-0.25, 1.75], [-0.73, 1.25]].forEach(([x, y]) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.07, 40), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, y, 0.22);
    parts.rear.pivot.add(ring);

    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.075, 40), lensGlass);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, y, 0.27);
    parts.rear.pivot.add(lens);

    const glint = new THREE.Mesh(
      new THREE.CircleGeometry(0.035, 20),
      new THREE.MeshBasicMaterial({ color: 0x9ec7e8 })
    );
    glint.position.set(x - 0.035, y + 0.035, 0.315);
    parts.rear.pivot.add(glint);
  });

  // Side buttons, speaker apertures and charging port.
  const framePivot = parts.frame.pivot;
  const sideButton = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.48, 0.12), gold);
  sideButton.position.set(1.1, 0.82, 0);
  framePivot.add(sideButton);

  const volume = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.68, 0.12), titanium);
  volume.position.set(-1.1, 0.95, 0);
  framePivot.add(volume);

  const port = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.1), chipMat);
  port.position.set(0, -2.25, 0.01);
  framePivot.add(port);

  for (let i = 0; i < 6; i += 1) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 12), chipMat);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(-0.55 + i * 0.22, -2.24, 0.04);
    framePivot.add(hole);
  }

  // Restrained particles and orbital detailing; fewer particles on touch devices.
  const particleCount = coarsePointer ? 150 : 300;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 10;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 7;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: 0xd8b76e,
      size: coarsePointer ? 0.018 : 0.021,
      transparent: true,
      opacity: 0.52,
      sizeAttenuation: true,
      depthWrite: false
    })
  );
  scene.add(particles);

  const orbitA = new THREE.Mesh(
    new THREE.TorusGeometry(3.05, 0.006, 8, 144),
    new THREE.MeshBasicMaterial({ color: 0x8c6b30, transparent: true, opacity: 0.3 })
  );
  orbitA.rotation.set(1.22, 0.12, 0.2);
  scene.add(orbitA);

  const orbitB = new THREE.Mesh(
    new THREE.TorusGeometry(3.5, 0.003, 6, 144),
    new THREE.MeshBasicMaterial({ color: 0x80612d, transparent: true, opacity: 0.17 })
  );
  orbitB.rotation.set(1.12, -0.2, -0.4);
  scene.add(orbitB);

  const clock = new THREE.Clock();
  let rafId = 0;
  let disposed = false;
  let isPageVisible = !document.hidden;
  let isIntroVisible = true;
  let hasRendered = false;

  function resize() {
    if (disposed) return;
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    const shortSide = Math.min(width, height);

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = shortSide < 340 ? 36 : 35;

<<<<<<< HEAD
    // Frame the phone against the stage's actual aspect ratio. The old fixed
    // camera distance made the phone feel disproportionately small inside the
    // very wide desktop stage, while compact portrait stages looked much fuller.
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const verticalFit = 5.05 / (2 * Math.tan(verticalFov / 2) * 0.80);
    const horizontalFit = 3.65 / (2 * Math.tan(verticalFov / 2) * camera.aspect * 0.78);
    camera.position.z = clamp(Math.max(verticalFit, horizontalFit), 9.7, 11.2);
    camera.position.x = 0.04;
=======
    // Keep the full device comfortably framed from compact phones to wide displays.
    camera.position.z = clamp(9.65 + Math.max(0, 430 - height) * 0.004, 9.65, 10.45);
    camera.position.x = width < 380 ? 0.04 : 0.08;
>>>>>>> 48c6f50fd294d03d95186b63ecc85698fb93b0c2
    camera.position.y = 0.04;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    if (hasRendered) renderer.render(scene, camera);
  }

  function smooth(start, end, value) {
    const x = clamp((value - start) / (end - start), 0, 1);
    return x * x * (3 - 2 * x);
  }

  function renderFrame() {
    if (disposed || !isPageVisible || !isIntroVisible) return;

    const time = clock.getElapsedTime();
    const explode = smooth(1.45, 2.55, time) * (1 - smooth(5.25, 6.45, time));

    Object.entries(parts).forEach(([name, part], index) => {
      const drift = Math.sin(time * 1.25 + index * 0.8) * 0.018 * explode;
      part.pivot.position.copy(part.base).addScaledVector(part.explode, explode);
      part.pivot.position.y += drift;
      part.pivot.rotation.set(
        part.baseRot.x + explode * 0.035,
        part.baseRot.y + explode * 0.045,
        part.baseRot.z + explode * 0.03
      );
    });

    phone.rotation.y = Math.sin(time * 0.38) * 0.18 + (time < 1.7 ? -0.18 : 0);
    phone.rotation.x = Math.sin(time * 0.3) * 0.035;
    phone.position.y = Math.sin(time * 0.72) * 0.045;

    particles.rotation.y = time * 0.014;
    particles.rotation.x = Math.sin(time * 0.1) * 0.06;
    orbitA.rotation.z = time * 0.035;
    orbitB.rotation.z = -time * 0.025;
    rim.intensity = 68 + Math.sin(time * 1.45) * 9;

    renderer.render(scene, camera);
    hasRendered = true;

    if (!reducedMotion && time < 8.2) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  function startRendering() {
    if (disposed || !isPageVisible || !isIntroVisible || rafId) return;
    if (reducedMotion) {
      // One composed, stable frame for users who request reduced motion.
      renderer.render(scene, camera);
      hasRendered = true;
      return;
    }
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      renderFrame();
    });
  }

  function stopRendering() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function handleVisibility() {
    isPageVisible = !document.hidden;
    if (isPageVisible) startRendering();
    else stopRendering();
  }

  function cleanup() {
    if (disposed) return;
    disposed = true;
    stopRendering();
    resizeObserver?.disconnect();
    document.removeEventListener('visibilitychange', handleVisibility);
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    introObserver?.disconnect();

    scene.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    renderer.dispose();
  }

  function handleContextLost(event) {
    event.preventDefault();
    stage.classList.remove('webgl-ready');
    stage.classList.add('webgl-unavailable');
    cleanup();
  }

  const resizeObserver = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(resize)
    : null;
  resizeObserver?.observe(stage);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  canvas.addEventListener('webglcontextlost', handleContextLost, { passive: false });

  const introObserver = new MutationObserver(() => {
    if (!document.body.contains(intro)) {
      isIntroVisible = false;
      cleanup();
      window.removeEventListener('resize', resize);
    }
  });
  introObserver.observe(document.body, { childList: true, subtree: true });

  resize();
  // Render one frame before revealing WebGL, so there is no blank flash.
  renderer.render(scene, camera);
  hasRendered = true;
  stage.classList.add('webgl-ready');
  startRendering();
})();
