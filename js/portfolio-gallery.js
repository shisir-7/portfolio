import './projects-data.js';
import * as THREE from 'three';

const projects = (window.PORTFOLIO_PROJECTS || []).map((project) => ({
  id: project.id,
  title: project.title,
  summary: project.headline,
  category: project.discipline,
  year: project.year,
  href: project.projectUrl,
}));

const certificates = [
  { title: 'Apply AI at Work Pathway Completion', issuer: 'OpenAI Academy', date: 'November 17, 2026', file: 'openai-certificate.png', href: 'https://oaiacademy.credential.net/de10273a-5f53-4cdf-9c89-721eddd61075#acc.r6Enz5dc', accent: '#5B5CE2' },
  { title: 'Explore Emerging Tech', issuer: 'IBM SkillsBuild', date: 'November 8, 2026', file: 'ibm-emerging-certificate.png', href: 'https://www.credly.com/badges/eed3ee20-f59f-45cb-8351-b6b47fed5016/public_url', accent: '#0F62FE' },
  { title: 'Project Management Fundamentals', issuer: 'IBM SkillsBuild', date: 'November 12, 2026', file: 'ibm-project-management-certificate.png', href: 'https://www.credly.com/badges/4ce98797-5df3-49f1-b89b-e36d8db0308c/public_url', accent: '#0F62FE' },
  { title: 'AI Fluency: Framework & Foundations', issuer: 'Claude Academy', date: 'November 12, 2026', file: 'claude-certificate.png', href: 'https://academy.claude.com/verify/575a3a45b5c6e153f92e0c3eaacee42e', accent: '#D97757' },
  { title: 'Introduction to Generative AI', issuer: 'Google Skills', date: 'November 9, 2026', file: 'google-generative-ai-certificate.png', href: 'https://www.skills.google/public_profiles/331c053e-65a1-442d-84c7-2f83936d8407/badges/29513891', accent: '#4285F4' },
  { title: 'Digital Marketing Certification', issuer: 'HubSpot Academy', date: 'Verified achievement', file: 'hubspot-certificate.png', href: 'https://app-na2.hubspot.com/academy/achievements/nvhkvr9b/en/1/shisir-acharya/digital-marketing-certified', accent: '#FF7A59' }
];

function mountHeroSculpture(container) {
  if (!container) return;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
  camera.position.z = 4.2;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight('#f3f5ff', '#48516d', 1.65));
  const keyLight = new THREE.DirectionalLight('#ffffff', 2.8);
  keyLight.position.set(-3, 4, 5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight('#8bded8', 1.5);
  rimLight.position.set(3, -2, -3);
  scene.add(rimLight);
  const softbox = new THREE.PointLight('#ffffff', 24, 7, 2);
  softbox.position.set(1, 2.8, 2.4);
  scene.add(softbox);

  const sculpture = new THREE.Group();
  scene.add(sculpture);
  const nodePositions = [];
  const linePositions = [];
  const nodeColors = [];
  const pointCount = 320;
  const nodes = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < pointCount; index += 1) {
    const y = Math.max(-0.995, Math.min(0.995, 1 - (index / (pointCount - 1)) * 2 + Math.sin(index * 12.17) * 0.009));
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * index + Math.sin(index * 5.31) * 0.035;
    const node = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius).multiplyScalar(0.76);
    nodes.push(node);
    nodePositions.push(node.x, node.y, node.z);
    const color = new THREE.Color(index % 13 === 0 ? '#fff1c9' : index % 4 === 0 ? '#d9f2ff' : '#a8d4ed');
    nodeColors.push(color.r, color.g, color.b);
  }
  const edges = new Set();
  nodes.forEach((node, index) => {
    const nearest = nodes.map((other, otherIndex) => ({ otherIndex, distance: node.distanceToSquared(other) }))
      .filter(({ otherIndex }) => otherIndex !== index)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 4);
    nearest.forEach(({ otherIndex }) => {
      const low = Math.min(index, otherIndex);
      const high = Math.max(index, otherIndex);
      const key = `${low}:${high}`;
      if (edges.has(key)) return;
      edges.add(key);
      linePositions.push(nodes[low].x, nodes[low].y, nodes[low].z, nodes[high].x, nodes[high].y, nodes[high].z);
    });
  });
  const pointGeometry = new THREE.BufferGeometry();
  pointGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nodePositions, 3));
  pointGeometry.setAttribute('color', new THREE.Float32BufferAttribute(nodeColors, 3));
  sculpture.add(new THREE.Points(pointGeometry, new THREE.PointsMaterial({ size: 0.032, vertexColors: true, transparent: true, opacity: 0.88, sizeAttenuation: true, depthTest: false, depthWrite: false })));
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  sculpture.add(new THREE.LineSegments(lineGeometry, new THREE.LineBasicMaterial({ color: '#c5e1f2', transparent: true, opacity: 0.52, depthTest: false, depthWrite: false })));

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  let inView = false;
  let pointerX = 0;
  let pointerY = 0;
  let hovered = false;
  let spinVelocity = 0;
  let jiggle = 0;
  let jiggleVelocity = 0;
  let dragging = false;
  let lastDragX = 0;
  let lastDragY = 0;
  let initialSpinPlayed = false;
  const resize = () => {
    const bounds = container.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
  };
  const render = (now = 0) => {
    if (!inView || document.hidden) { frame = 0; return; }
    if (!reducedMotion) {
      jiggleVelocity -= jiggle * 0.16;
      jiggleVelocity *= 0.84;
      jiggle += jiggleVelocity;
      sculpture.scale.setScalar(1 + jiggle * 0.035);
      sculpture.position.x += (pointerX * 0.16 - sculpture.position.x) * 0.055;
      sculpture.position.y += (-pointerY * 0.12 - sculpture.position.y) * 0.055;
      sculpture.rotation.y += (hovered ? 0.0007 : 0.0032) + pointerX * 0.004 + spinVelocity;
      spinVelocity *= 0.95;
      sculpture.rotation.x += (Math.sin(now * 0.00018) * 0.1 + pointerY * 0.28 - sculpture.rotation.x) * 0.055;
      sculpture.rotation.z = Math.sin(jiggle * 1.5) * Math.min(Math.abs(jiggle) * 0.08, 0.07);
    } else {
      sculpture.position.set(pointerX * 0.16, -pointerY * 0.12, 0);
      sculpture.rotation.y = pointerX * 0.34;
      sculpture.rotation.x = pointerY * 0.28;
    }
    renderer.render(scene, camera);
    if (!reducedMotion) frame = requestAnimationFrame(render);
  };
  const start = () => {
    if (!inView || document.hidden || frame) return;
    if (reducedMotion) render();
    else frame = requestAnimationFrame(render);
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !initialSpinPlayed && !reducedMotion) {
      spinVelocity = 0.28;
      initialSpinPlayed = true;
    }
    inView = entry.isIntersecting;
    if (inView) start();
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  }, { threshold: 0.01 });
  observer.observe(container);
  new ResizeObserver(resize).observe(container);
  document.addEventListener('visibilitychange', start);
  container.addEventListener('pointermove', (event) => {
    if (event.target.closest('.hero-orbit-link')) return;
    event.stopPropagation();
    const bounds = container.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 2;
    pointerY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 2;
    if (dragging) {
      const delta = event.clientX - lastDragX;
      const verticalDelta = event.clientY - lastDragY;
      spinVelocity = Math.max(-0.12, Math.min(0.12, delta * 0.006));
      sculpture.rotation.y += delta * 0.006;
      sculpture.rotation.x += verticalDelta * 0.005;
      lastDragX = event.clientX;
      lastDragY = event.clientY;
    }
    if (reducedMotion && inView) render();
  }, { passive: true });
  container.addEventListener('pointerenter', () => { hovered = true; });
  container.addEventListener('pointerdown', (event) => {
    if (event.target.closest('.hero-orbit-link')) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (!reducedMotion) jiggleVelocity += 1.35;
    dragging = true;
    lastDragX = event.clientX;
    lastDragY = event.clientY;
    container.setPointerCapture?.(event.pointerId);
    container.classList.add('is-dragging');
  });
  const finishDrag = (event) => {
    dragging = false;
    container.classList.remove('is-dragging');
    if (container.hasPointerCapture?.(event.pointerId)) container.releasePointerCapture(event.pointerId);
  };
  container.addEventListener('pointerup', finishDrag);
  container.addEventListener('pointercancel', finishDrag);
  container.addEventListener('pointerleave', () => {
    hovered = false;
    pointerX = 0;
    pointerY = 0;
  });
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('pagehide', () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    renderer.dispose();
    sculpture.traverse((child) => {
      child.geometry?.dispose();
      if (child.material) {
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material) => material.dispose());
      }
    });
  }, { once: true });
}

function createProjectObject(project) {
  const group = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.36, metalness: 0.08 });
  const indigo = new THREE.MeshStandardMaterial({ color: '#7779ff', roughness: 0.38, metalness: 0.1 });
  const pale = new THREE.MeshStandardMaterial({ color: '#c6ccff', roughness: 0.5, metalness: 0.04 });
  const add = (geometry, material, x, y, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };

  if (project.id === 'typing-speed-test') {
    const keyGeometry = new THREE.BoxGeometry(0.27, 0.22, 0.1);
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 5; column += 1) {
        const material = row === 1 && column === 2 ? white : ((row + column) % 4 === 0 ? pale : indigo);
        const key = add(keyGeometry, material, (column - 2) * 0.34, (1 - row) * 0.3, (row + column) % 2 ? 0 : 0.045);
        key.rotation.z = (column - 2) * -0.025;
      }
    }
    const caret = add(new THREE.BoxGeometry(0.055, 0.36, 0.055), white, 0.99, -0.69, 0.1);
    caret.rotation.z = -0.18;
  } else if (project.id === 'neb-gpa-calculator') {
    const heights = [0.55, 0.86, 1.2, 0.74, 1.48];
    heights.forEach((height, index) => add(
      new THREE.BoxGeometry(0.23, height, 0.14),
      index === 4 ? white : indigo,
      (index - 2) * 0.36,
      -0.42 + height / 2
    ));
    add(new THREE.BoxGeometry(2.0, 0.035, 0.08), pale, 0, -0.46, 0.03);
    add(new THREE.TorusGeometry(0.52, 0.07, 12, 72), white, 0, 0.76, -0.04);
    add(new THREE.SphereGeometry(0.1, 20, 20), pale, 0.35, 0.92, 0.1);
  } else {
    add(new THREE.TorusGeometry(0.9, 0.055, 14, 96), indigo, 0, 0, 0);
    add(new THREE.TorusGeometry(0.62, 0.035, 12, 72), pale, 0, 0, 0.04);
    add(new THREE.TorusGeometry(0.31, 0.028, 10, 64), white, 0, 0, 0.08);
    const needle = add(new THREE.BoxGeometry(0.055, 0.76, 0.06), white, 0, 0.39, 0.1);
    needle.rotation.z = 0.62;
    add(new THREE.SphereGeometry(0.11, 24, 24), pale, 0, 0, 0.14);
    add(new THREE.SphereGeometry(0.08, 20, 20), white, 0.75, 0.5, 0.1);
  }
  return group;
}

function mountProjectObject(container, project) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.z = 5.6;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff, 1.8));
  const light = new THREE.DirectionalLight(0xffffff, 2.4);
  light.position.set(-2, 3, 6);
  scene.add(light);
  const object = createProjectObject(project);
  object.rotation.set(-0.08, -0.14, -0.04);
  scene.add(object);

  const accent = project.id === 'typing-speed-test' ? '#39d4d1'
    : project.id === 'neb-gpa-calculator' ? '#ffd166' : '#ff927a';
  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(1.48, 0.012, 8, 112),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.5 })
  );
  orbit.rotation.set(0.9, 0.22, -0.4);
  object.add(orbit);
  const satellites = [0, 1, 2].map((index) => {
    const satellite = new THREE.Mesh(
      new THREE.SphereGeometry(index === 0 ? 0.065 : 0.045, 14, 12),
      new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.22, roughness: 0.3 })
    );
    object.add(satellite);
    return satellite;
  });
  satellites.forEach((satellite, index) => {
    const phase = index * (Math.PI * 2 / satellites.length);
    satellite.position.set(Math.cos(phase) * 1.48, Math.sin(phase) * 0.68, Math.sin(phase) * 0.26);
  });

  let frame = 0;
  let targetX = object.rotation.x;
  let targetY = object.rotation.y;
  let hovered = false;
  let orbitTime = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize = () => {
    const bounds = container.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
  };
  const animate = () => {
    if (!reducedMotion) {
      object.rotation.x += (targetX - object.rotation.x) * 0.12;
      object.rotation.y += (targetY - object.rotation.y) * 0.12;
      orbitTime += 0.018;
      satellites.forEach((satellite, index) => {
        const phase = orbitTime + index * (Math.PI * 2 / satellites.length);
        satellite.position.set(Math.cos(phase) * 1.48, Math.sin(phase) * 0.68, Math.sin(phase) * 0.26);
      });
      orbit.material.opacity += ((hovered ? 0.92 : 0.5) - orbit.material.opacity) * 0.08;
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  };
  container.addEventListener('pointermove', (event) => {
    if (reducedMotion) return;
    hovered = true;
    const bounds = container.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5;
    const y = (event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5;
    targetY = -0.14 - x * 0.3;
    targetX = -0.08 + y * 0.2;
  });
  container.addEventListener('pointerleave', () => {
    hovered = false;
    targetX = -0.08;
    targetY = -0.14;
  });
  new ResizeObserver(resize).observe(container);
  resize();
  animate();
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frame);
    renderer.dispose();
    const disposed = new Set();
    object.traverse((child) => {
      child.geometry?.dispose();
      if (child.material && !disposed.has(child.material)) {
        disposed.add(child.material);
        child.material.dispose();
      }
    });
  }, { once: true });
}

function renderProjectList() {
  const index = document.querySelector('#projects-index');
  if (!index) return;
  projects.forEach((item, itemIndex) => {
    const article = document.createElement('article');
    article.className = 'showcase3d__item-wrap';
    const accent = item.id === 'typing-speed-test' ? '#39d4d1'
      : item.id === 'neb-gpa-calculator' ? '#ffd166' : '#ff927a';
    article.style.setProperty('--project-accent', accent);
    article.setAttribute('role', 'listitem');
    const anchor = document.createElement('a');
    anchor.className = 'showcase3d__item';
    anchor.href = item.href;
    anchor.setAttribute('aria-label', `Open ${item.title}`);
    const number = document.createElement('span');
    number.className = 'showcase3d__item-number';
    number.textContent = `${String(itemIndex + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`;
    const title = document.createElement('strong');
    title.className = 'showcase3d__item-title';
    title.textContent = item.title;
    const visual = document.createElement('div');
    visual.className = 'showcase3d__object';
    visual.setAttribute('aria-hidden', 'true');
    const summary = document.createElement('span');
    summary.className = 'showcase3d__item-summary';
    summary.textContent = item.summary;
    const meta = document.createElement('span');
    meta.className = 'showcase3d__item-meta';
    meta.textContent = `${item.category} · ${item.year}`;
    const action = document.createElement('span');
    action.className = 'showcase3d__item-action';
    action.textContent = 'Open project ↗';
    anchor.append(number, title, visual, summary, meta, action);
    article.append(anchor);
    index.append(article);
    mountProjectObject(visual, item);
  });
}

function renderCertificateList() {
  const index = document.querySelector('#certificates-index');
  if (!index) return;
  const disclosure = document.querySelector('.cert-disclosure');
  const mobileLayout = window.matchMedia('(max-width: 767px)');
  const syncDisclosure = () => { disclosure.open = !mobileLayout.matches; };
  syncDisclosure();
  mobileLayout.addEventListener('change', syncDisclosure);
  certificates.forEach((item, itemIndex) => {
    const article = document.createElement('article');
    article.className = 'showcase3d__item-wrap';
    article.setAttribute('role', 'listitem');
    article.style.setProperty('--credential-accent', item.accent);
    const card = document.createElement('div');
    card.className = 'showcase3d__item showcase3d__item--credential';
    const number = document.createElement('span');
    number.className = 'showcase3d__item-number';
    number.textContent = `${String(itemIndex + 1).padStart(2, '0')} / ${String(certificates.length).padStart(2, '0')}`;
    const title = document.createElement('strong');
    title.className = 'showcase3d__item-title';
    title.textContent = item.title;
    const meta = document.createElement('span');
    meta.className = 'showcase3d__item-meta';
    meta.textContent = `${item.issuer} · ${item.date}`;
    card.append(number, title, meta);
    article.append(card);
    if (item.href) {
      const verify = document.createElement('a');
      verify.className = 'showcase3d__verify';
      verify.href = item.href;
      verify.target = '_blank';
      verify.rel = 'noopener noreferrer';
      verify.textContent = 'Verify credential ↗';
      article.append(verify);
    }
    index.append(article);
  });
}

renderProjectList();
renderCertificateList();
mountHeroSculpture(document.querySelector('#hero-3d-object'));
