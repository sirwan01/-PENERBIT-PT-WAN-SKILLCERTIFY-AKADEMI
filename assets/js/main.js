import * as THREE from 'three';

/* ------------------------------------------------------------------
 * Data layanan
 * ------------------------------------------------------------------ */
const SERVICES = [
  {
    id: 'buku',
    name: 'Publiverse Pustaka',
    kategori: 'Penerbitan Buku',
    url: 'https://publiverse-pustaka.skillcertify.id/',
    color: '#f5a524',
    desc: 'Wujudkan naskah Anda menjadi buku yang siap dibaca — dari penyuntingan, tata letak, desain sampul, hingga cetak dan distribusi.',
    fitur: ['Penyuntingan & tata letak naskah', 'Desain sampul profesional', 'Pendampingan pengurusan ISBN', 'Cetak & distribusi'],
  },
  {
    id: 'jurnal',
    name: 'JAPT',
    kategori: 'Penerbitan Jurnal Ilmiah',
    url: 'https://japt.skillcertify.id/',
    color: '#22c3e6',
    desc: 'Publikasikan hasil penelitian Anda melalui jurnal ilmiah dengan proses pengajuan daring dan telaah sejawat yang tertata.',
    fitur: ['Pengajuan naskah secara daring', 'Proses telaah sejawat (peer review)', 'Terbitan berkala akses terbuka', 'Pendampingan penulisan artikel ilmiah'],
  },
  {
    id: 'pelatihan',
    name: 'SkillCertify',
    kategori: 'Layanan Pelatihan',
    url: 'https://skillcertify.id/',
    color: '#9b6bff',
    desc: 'Tingkatkan kompetensi melalui pelatihan terarah yang dibimbing praktisi, dengan sertifikat sebagai bukti capaian Anda.',
    fitur: ['Pelatihan berbasis kompetensi', 'Kelas daring & luring', 'Instruktur praktisi berpengalaman', 'Sertifikat pelatihan'],
  },
];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.querySelector('.hero');
const container = document.getElementById('scene');
const labelsEl = document.getElementById('labels');
const panel = document.getElementById('panel');
document.getElementById('year').textContent = new Date().getFullYear();

/* ------------------------------------------------------------------
 * Panel info (berfungsi dengan atau tanpa WebGL)
 * ------------------------------------------------------------------ */
let activeId = null;
let onFocusChange = () => {};

function openPanel(id) {
  const s = SERVICES.find((x) => x.id === id);
  if (!s) return;
  activeId = id;
  panel.style.setProperty('--c', s.color);
  panel.querySelector('.panel-kat').textContent = s.kategori;
  panel.querySelector('.panel-name').textContent = s.name;
  panel.querySelector('.panel-domain').textContent = s.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  panel.querySelector('.panel-desc').textContent = s.desc;
  const ul = panel.querySelector('.panel-fitur');
  ul.replaceChildren(...s.fitur.map((f) => Object.assign(document.createElement('li'), { textContent: f })));
  const go = panel.querySelector('.panel-go');
  go.href = s.url;
  go.firstChild.textContent = `Kunjungi ${s.name} `;
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  hero.classList.add('focused');
  onFocusChange(id);
}

function closePanel() {
  activeId = null;
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
  hero.classList.remove('focused');
  onFocusChange(null);
}

function step(dir) {
  const i = SERVICES.findIndex((s) => s.id === activeId);
  openPanel(SERVICES[(i + dir + SERVICES.length) % SERVICES.length].id);
}

panel.querySelector('.panel-close').addEventListener('click', closePanel);
panel.querySelector('.panel-prev').addEventListener('click', () => step(-1));
panel.querySelector('.panel-next').addEventListener('click', () => step(1));
document.querySelectorAll('[data-focus]').forEach((b) =>
  b.addEventListener('click', () => openPanel(b.dataset.focus)));
window.addEventListener('keydown', (e) => {
  if (!activeId) return;
  if (e.key === 'Escape') closePanel();
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});

/* Efek tilt 3D pada kartu layanan */
document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
    card.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
});

/* ------------------------------------------------------------------
 * Adegan 3D
 * ------------------------------------------------------------------ */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (err) {
  document.body.classList.add('no-webgl');
}

if (renderer) {
  // Tunggu font agar teks pada tekstur sampul tergambar dengan benar
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(initScene);
}

function initScene() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b1a, 0.035);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

  /* Cahaya */
  scene.add(new THREE.HemisphereLight(0xbcc8ff, 0x10142a, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(5, 9, 7);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7f9cff, 0.8);
  rim.position.set(-6, 4, -8);
  scene.add(rim);

  /* Latar bintang */
  scene.add(makeStars(1800));

  /* Lantai grid melingkar */
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(16, 64),
    new THREE.MeshBasicMaterial({ map: makeGridTexture(), transparent: true, opacity: 0.55, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.55;
  scene.add(floor);

  /* Inti (hub) yang menghubungkan ketiga layanan */
  const hub = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.75, 1),
    new THREE.MeshStandardMaterial({ color: 0x1b2450, emissive: 0x3b4cff, emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.25, flatShading: true }),
  );
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 1),
    new THREE.MeshBasicMaterial({ color: 0x9fb3ff, wireframe: true, transparent: true, opacity: 0.35 }),
  );
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlowTexture('#6f7dff'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.set(5, 5, 1);
  hub.add(core, shell, glow);
  const hubRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.5 + i * 0.22, 0.012, 8, 128),
      new THREE.MeshBasicMaterial({ color: SERVICES[i].color, transparent: true, opacity: 0.8 }),
    );
    ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    hubRings.push(ring);
    hub.add(ring);
  }
  hub.position.y = 0.6;
  scene.add(hub);
  const hubLight = new THREE.PointLight(0x6f7dff, 12, 10);
  hubLight.position.copy(hub.position);
  scene.add(hubLight);

  /* Orbit layanan */
  const orbit = new THREE.Group();
  scene.add(orbit);
  const RADIUS = 4.6;
  const builders = { buku: buildBooks, jurnal: buildJournal, pelatihan: buildTraining };
  const items = SERVICES.map((s, i) => {
    const angle = (i / SERVICES.length) * Math.PI * 2 + Math.PI / 2;
    const color = new THREE.Color(s.color);
    const anchor = new THREE.Group();
    anchor.position.set(Math.cos(angle) * RADIUS, 0, Math.sin(angle) * RADIUS);
    orbit.add(anchor);

    anchor.add(buildPedestal(color));
    const model = builders[s.id](color);
    model.position.y = 0.9;
    anchor.add(model);
    const light = new THREE.PointLight(color, 10, 6);
    light.position.set(0, 1.2, 0);
    anchor.add(light);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlowTexture(s.color), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
    halo.scale.set(4.2, 4.2, 1);
    halo.position.y = 0.9;
    anchor.add(halo);

    model.traverse((o) => { if (o.isMesh) o.userData.serviceId = s.id; });

    /* Sinar energi hub → layanan */
    const beam = makeBeam(color);
    scene.add(beam.object);

    /* Label HTML */
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'label3d';
    label.style.setProperty('--c', s.color);
    label.innerHTML = `<span>${s.kategori}</span><strong>${s.name}</strong>`;
    label.addEventListener('click', () => openPanel(s.id));
    labelsEl.appendChild(label);

    return { s, anchor, model, halo, beam, label, phase: i * 2.1, hover: 0 };
  });

  /* ---------------- Interaksi ---------------- */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(9, 9);
  const parallax = new THREE.Vector2();
  let hoveredId = null;
  let dragging = false;
  let dragMoved = 0;
  let lastX = 0;
  let orbitVel = 0;
  let orbitAngle = 0;
  let orbitTarget = null;

  const pickables = [];
  items.forEach((it) => it.model.traverse((o) => o.isMesh && pickables.push(o)));

  function setPointer(e) {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    parallax.set(pointer.x, pointer.y);
  }

  function pick() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.serviceId : null;
  }

  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => {
    dragging = true; dragMoved = 0; lastX = e.clientX;
    container.classList.add('dragging');
  });
  window.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    container.classList.remove('dragging');
    if (dragMoved < 6 && e.target === el) {
      setPointer(e);
      const id = pick();
      if (id) openPanel(id); else if (activeId) closePanel();
    }
  });
  el.addEventListener('pointermove', (e) => {
    setPointer(e);
    if (dragging && e.pointerType === 'mouse') {
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      dragMoved += Math.abs(dx);
      if (!activeId) { orbitVel = dx * 0.0009; orbitAngle += dx * 0.006; }
    } else if (dragging) {
      dragMoved += Math.abs(e.clientX - lastX);
      lastX = e.clientX;
    }
  });
  el.addEventListener('pointerleave', () => { pointer.set(9, 9); parallax.set(0, 0); });

  /* Saat layanan dipilih: putar orbit agar layanan menghadap kamera */
  onFocusChange = (id) => {
    items.forEach((it) => it.label.classList.toggle('active', it.s.id === id));
    if (!id) { orbitTarget = null; return; }
    const i = SERVICES.findIndex((s) => s.id === id);
    const base = (i / SERVICES.length) * Math.PI * 2 + Math.PI / 2;
    // sudut dunia = base + orbitAngle; ingin = PI/2 (menghadap +z / kamera)
    let target = Math.PI / 2 - base;
    while (target - orbitAngle > Math.PI) target -= Math.PI * 2;
    while (target - orbitAngle < -Math.PI) target += Math.PI * 2;
    orbitTarget = target;
  };

  /* ---------------- Kamera ---------------- */
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const wantPos = new THREE.Vector3();
  const wantLook = new THREE.Vector3();
  let isNarrow = false;

  function computeCameraTarget() {
    if (activeId) {
      const it = items.find((x) => x.s.id === activeId);
      const p = new THREE.Vector3();
      it.anchor.getWorldPosition(p);
      if (isNarrow) {
        wantPos.set(p.x, p.y + 3.4, p.z + 9.5);
        wantLook.set(p.x, p.y - 2.2, p.z);
      } else {
        wantPos.set(p.x + 1.8, p.y + 2.6, p.z + 7.6);
        wantLook.set(p.x + 2.3, p.y + 0.5, p.z);
      }
    } else if (isNarrow) {
      wantPos.set(parallax.x * 0.6, 10 + parallax.y * 0.4, 26);
      wantLook.set(0, -5.6, 0);
    } else {
      wantPos.set(-3 + parallax.x * 0.8, 5.2 + parallax.y * 0.5, 16);
      wantLook.set(-3.6, 0.2, 0);
    }
  }

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    isNarrow = w / h < 0.95;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px';
    renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h;
    camera.fov = isNarrow ? 52 : 42;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  computeCameraTarget();
  camPos.copy(wantPos).add(new THREE.Vector3(0, 4, 8));
  camLook.copy(wantLook);

  /* Render hanya saat hero terlihat */
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);

  /* ---------------- Loop animasi ---------------- */
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  const hubWorld = hub.position;

  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const motion = reduceMotion ? 0 : 1;

    // Rotasi orbit
    if (orbitTarget !== null) {
      orbitAngle += (orbitTarget - orbitAngle) * Math.min(1, dt * (reduceMotion ? 60 : 3));
      orbitVel = 0;
    } else if (!dragging) {
      orbitVel *= 0.95;
      orbitAngle += (0.09 * motion + orbitVel * 60) * dt;
    }
    orbit.rotation.y = -orbitAngle;
    // setiap layanan tetap menghadap ke depan
    items.forEach((it) => { it.anchor.rotation.y = orbitAngle; });

    // Hover
    hoveredId = !dragging && pointer.x < 2 ? pick() : null;
    container.classList.toggle('hovering', !!hoveredId);

    // Hub
    core.rotation.y += dt * 0.4 * motion;
    core.rotation.x += dt * 0.2 * motion;
    shell.rotation.y -= dt * 0.15 * motion;
    hubRings.forEach((r, i) => { r.rotation.x += dt * (0.3 + i * 0.1) * motion; r.rotation.y += dt * 0.2 * motion; });
    hub.position.y = 0.6 + Math.sin(t * 1.2) * 0.08 * motion;

    // Item layanan
    items.forEach((it) => {
      const focus = it.s.id === activeId || it.s.id === hoveredId;
      it.hover += ((focus ? 1 : 0) - it.hover) * Math.min(1, dt * 8);
      const sc = 1 + it.hover * 0.12;
      it.model.scale.setScalar(sc);
      it.model.position.y = 0.9 + Math.sin(t * 1.4 + it.phase) * 0.12 * motion;
      it.model.rotation.y = Math.sin(t * 0.5 + it.phase) * 0.35 * motion;
      it.halo.material.opacity = 0.4 + it.hover * 0.45;
      if (it.model.userData.animate) it.model.userData.animate(t * motion);

      it.anchor.getWorldPosition(tmp);
      tmp.y += 0.9;
      it.beam.update(hubWorld, tmp, t * motion);

      // Proyeksi label
      tmp.y += 1.85;
      tmp.project(camera);
      const show = tmp.z < 1;
      const x = (tmp.x * 0.5 + 0.5) * container.clientWidth;
      const y = (-tmp.y * 0.5 + 0.5) * container.clientHeight;
      it.label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      it.label.classList.toggle('hidden', !show || !!activeId);
    });

    // Kamera
    computeCameraTarget();
    const k = reduceMotion ? 1 : Math.min(1, dt * 2.2);
    camPos.lerp(wantPos, k);
    camLook.lerp(wantLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    renderer.render(scene, camera);
  });
}

/* ------------------------------------------------------------------
 * Pembuat objek 3D
 * ------------------------------------------------------------------ */
function buildPedestal(color) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.55, 0.35, 6),
    new THREE.MeshStandardMaterial({ color: 0x141b38, metalness: 0.6, roughness: 0.35, flatShading: true }),
  );
  base.position.y = -1.35;
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.2, 0.04, 6),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, transparent: true, opacity: 0.55 }),
  );
  top.position.y = -1.15;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.025, 8, 6),
    new THREE.MeshBasicMaterial({ color }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.rotation.z = Math.PI / 6;
  ring.position.y = -1.16;
  g.add(base, top, ring);
  return g;
}

function buildBooks(color) {
  const g = new THREE.Group();
  const pagesMat = new THREE.MeshStandardMaterial({ map: makePageEdgeTexture(), roughness: 0.9 });
  const make = (w, h, d, c, title, sub) => {
    const cover = new THREE.MeshStandardMaterial({ map: makeCoverTexture(title, sub, c), roughness: 0.55, metalness: 0.05 });
    const spine = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 });
    const back = new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.7), roughness: 0.6 });
    // urutan sisi: +x, -x, +y, -y, +z, -z
    return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [pagesMat, spine, pagesMat, pagesMat, cover, back]);
  };
  const main = make(1.5, 2.05, 0.32, color.getStyle(), 'PUBLIVERSE', 'PUSTAKA');
  main.rotation.y = -0.25;
  main.position.set(0, 0.15, 0);
  const b2 = make(1.25, 1.7, 0.26, '#e4572e', 'NOVEL', 'Karya Penulis');
  b2.rotation.set(-Math.PI / 2, 0, 0.35);
  b2.position.set(-0.1, -0.98, 0.2);
  const b3 = make(1.1, 1.5, 0.22, '#2a9d8f', 'BUKU AJAR', 'Edisi Pertama');
  b3.rotation.set(-Math.PI / 2, 0, -0.2);
  b3.position.set(0.05, -0.74, 0.15);
  g.add(main, b2, b3);
  return g;
}

function buildJournal(color) {
  const g = new THREE.Group();
  const sheets = [];
  for (let i = 0; i < 3; i++) {
    const tex = makePaperTexture(color.getStyle(), i);
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.95, 0.03),
      [null, null, null, null, null, null].map((_, f) =>
        new THREE.MeshStandardMaterial(f === 4 ? { map: tex, roughness: 0.8 } : { color: 0xe9edf5, roughness: 0.9 })),
    );
    sheet.position.set(-0.35 + i * 0.35, 0.05 + i * 0.05, -0.3 + i * 0.3);
    sheet.rotation.set(0, -0.35 + i * 0.25, (i - 1) * 0.08);
    sheets.push(sheet);
    g.add(sheet);
  }
  // Kaca pembesar
  const mag = new THREE.Group();
  const lensRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.38, 0.06, 16, 48),
    new THREE.MeshStandardMaterial({ color: 0xd8dde8, metalness: 0.9, roughness: 0.2 }),
  );
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 48),
    new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.35, metalness: 0.2, roughness: 0, emissive: color, emissiveIntensity: 0.3 }),
  );
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.07, 0.8, 16),
    new THREE.MeshStandardMaterial({ color: 0x1d2547, roughness: 0.4 }),
  );
  handle.position.set(0.48, -0.48, 0);
  handle.rotation.z = Math.PI / 4;
  mag.add(lensRing, lens, handle);
  mag.position.set(0.55, -0.35, 0.55);
  mag.rotation.set(-0.2, 0.2, 0.2);
  g.add(mag);
  g.userData.animate = (t) => {
    mag.position.x = 0.55 + Math.sin(t * 0.9) * 0.2;
    mag.position.y = -0.35 + Math.cos(t * 1.1) * 0.12;
    sheets[2].rotation.y = -0.35 + 0.5 + Math.sin(t * 0.7) * 0.06;
  };
  return g;
}

function buildTraining(color) {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1f3d, roughness: 0.5, metalness: 0.2 });
  // Topi toga
  const cap = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.5, 32), dark);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.9), dark);
  board.position.y = 0.28;
  board.rotation.y = Math.PI / 4;
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 }));
  button.position.y = 0.34;
  const tasselMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5 });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 8), tasselMat);
  cord.rotation.z = Math.PI / 2;
  cord.position.set(0.47, 0.34, 0);
  const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 0.45, 12), tasselMat);
  tassel.position.set(0.94, 0.1, 0);
  cap.add(crown, board, button, cord, tassel);
  cap.position.y = 0.4;
  cap.rotation.x = 0.18;
  // Medali sertifikat
  const medal = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.08, 40),
    [new THREE.MeshStandardMaterial({ color: 0xf3c34b, metalness: 0.9, roughness: 0.25 }),
      new THREE.MeshStandardMaterial({ map: makeMedalTexture(), metalness: 0.6, roughness: 0.3 }),
      new THREE.MeshStandardMaterial({ color: 0xf3c34b, metalness: 0.9, roughness: 0.25 })],
  );
  disc.rotation.x = Math.PI / 2;
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.02), tasselMat);
  rib1.position.set(-0.14, -0.5, -0.02); rib1.rotation.z = 0.25;
  const rib2 = rib1.clone();
  rib2.position.x = 0.14; rib2.rotation.z = -0.25;
  medal.add(rib1, rib2, disc);
  medal.position.set(0.15, -0.55, 0.55);
  // Gulungan sertifikat
  const scroll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 1.3, 24),
    new THREE.MeshStandardMaterial({ color: 0xf2ecdc, roughness: 0.8 }),
  );
  scroll.rotation.z = Math.PI / 2 - 0.2;
  scroll.position.set(-0.55, -0.82, 0.1);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.025, 8, 24), tasselMat);
  band.rotation.y = Math.PI / 2;
  band.rotation.z = -0.2;
  band.position.copy(scroll.position);
  g.add(cap, medal, scroll, band);
  g.userData.animate = (t) => {
    tassel.rotation.z = Math.sin(t * 2) * 0.15;
    medal.rotation.y = Math.sin(t * 0.8) * 0.6;
  };
  return g;
}

/* Sinar partikel dari hub ke layanan */
function makeBeam(color) {
  const N = 26;
  const positions = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    color, size: 0.09, map: makeGlowTexture('#ffffff'), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  const lineGeo = new THREE.BufferGeometry();
  const linePos = new Float32Array(40 * 3);
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }));
  const object = new THREE.Group();
  object.add(line, pts);
  const ctrl = new THREE.Vector3();
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), ctrl, new THREE.Vector3());
  const v = new THREE.Vector3();
  return {
    object,
    update(from, to, t) {
      curve.v0.copy(from);
      curve.v2.copy(to);
      ctrl.addVectors(from, to).multiplyScalar(0.5);
      ctrl.y += 1.4;
      for (let i = 0; i < 40; i++) {
        curve.getPoint(i / 39, v);
        v.toArray(linePos, i * 3);
      }
      lineGeo.attributes.position.needsUpdate = true;
      for (let i = 0; i < N; i++) {
        curve.getPoint(((i / N) + t * 0.18) % 1, v);
        v.toArray(positions, i * 3);
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

function makeStars(n) {
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const palette = [new THREE.Color('#ffffff'), new THREE.Color('#9fb3ff'), new THREE.Color('#f5d59a'), new THREE.Color('#9be7f5')];
  for (let i = 0; i < n; i++) {
    const r = 25 + Math.random() * 60;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(Math.random() * 1.6 - 0.6);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph);
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    palette[i % palette.length].toArray(col, i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.25, vertexColors: true, map: makeGlowTexture('#ffffff'), transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  }));
}

/* ------------------------------------------------------------------
 * Tekstur kanvas
 * ------------------------------------------------------------------ */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';

function makeGlowTexture(color) {
  return canvasTex(128, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, color);
    g.addColorStop(0.25, color + 'aa');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  });
}

function makeGridTexture() {
  return canvasTex(1024, 1024, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(120,140,255,0.9)');
    g.addColorStop(1, 'rgba(120,140,255,0)');
    x.strokeStyle = g;
    x.lineWidth = 1.5;
    for (let i = 0; i <= w; i += 32) {
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke();
      x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke();
    }
    x.lineWidth = 2;
    for (let r = 120; r < w / 2; r += 120) {
      x.beginPath(); x.arc(w / 2, h / 2, r, 0, Math.PI * 2); x.stroke();
    }
  });
}

function makeCoverTexture(title, sub, color) {
  return canvasTex(512, 700, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, color);
    g.addColorStop(1, shade(color, -0.45));
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(0,0,0,0.18)';
    x.fillRect(0, 0, 34, h);
    x.strokeStyle = 'rgba(255,255,255,0.55)';
    x.lineWidth = 4;
    x.strokeRect(60, 50, w - 100, h - 100);
    // ornamen
    x.globalAlpha = 0.25;
    x.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) {
      x.beginPath();
      x.arc(w * 0.62, h * 0.38, 40 + i * 26, 0, Math.PI * 2);
      x.lineWidth = 2; x.strokeStyle = '#fff'; x.stroke();
    }
    x.globalAlpha = 1;
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.font = `800 ${title.length > 8 ? 58 : 70}px ${FONT}`;
    x.fillText(title, w / 2 + 14, h * 0.68);
    x.font = `600 34px ${FONT}`;
    x.fillStyle = 'rgba(255,255,255,0.85)';
    x.fillText(sub, w / 2 + 14, h * 0.68 + 52);
    x.font = `600 22px ${FONT}`;
    x.fillText('WAN SKILLCERTIFY', w / 2 + 14, h - 80);
  });
}

function makePageEdgeTexture() {
  return canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#f3efe4';
    x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < h; i += 4) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
  });
}

function makePaperTexture(color, variant) {
  return canvasTex(512, 712, (x, w, h) => {
    x.fillStyle = '#f7f9fc';
    x.fillRect(0, 0, w, h);
    x.fillStyle = color;
    x.fillRect(0, 0, w, 70);
    x.fillStyle = '#fff';
    x.font = `800 30px ${FONT}`;
    x.fillText('JAPT', 34, 46);
    x.font = `500 18px ${FONT}`;
    x.fillText('Jurnal Ilmiah', 120, 45);
    x.fillStyle = '#18203f';
    x.font = `800 28px ${FONT}`;
    x.fillText(variant === 2 ? 'Artikel Penelitian' : 'Naskah Ilmiah', 34, 120);
    x.fillStyle = '#8a93b0';
    x.font = `500 16px ${FONT}`;
    x.fillText('Abstrak', 34, 156);
    const line = (y, len) => { x.fillStyle = '#c9cfdf'; x.fillRect(34, y, len, 8); };
    for (let i = 0; i < 5; i++) line(172 + i * 20, w - 68 - (i === 4 ? 160 : 0));
    // grafik batang
    const bx = 34, by = 420;
    x.strokeStyle = '#c9cfdf'; x.lineWidth = 2;
    x.strokeRect(bx, by - 150, w - 68, 170);
    const vals = [0.4, 0.7, 0.55, 0.9, 0.65, 0.8];
    vals.forEach((v, i) => {
      x.fillStyle = i % 2 ? color : shade(color, -0.3);
      x.fillRect(bx + 24 + i * 70, by + 10 - v * 140, 40, v * 140);
    });
    for (let i = 0; i < 8; i++) line(470 + i * 22, (i % 3 === 2 ? 0.6 : 1) * (w - 68));
  });
}

function makeMedalTexture() {
  return canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, '#ffe38a');
    g.addColorStop(1, '#c48a12');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,0.6)';
    x.lineWidth = 6;
    x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 22, 0, Math.PI * 2); x.stroke();
    // bintang
    x.fillStyle = '#fff6d0';
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 30 : 70;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
    }
    x.closePath(); x.fill();
  });
}

function shade(hex, amt) {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + amt * hsl.l)));
  return '#' + c.getHexString();
}
