/* Banner slider 3D: korsel berbentuk cincin dengan CSS 3D transform */
(function () {
  const root = document.querySelector('.slider3d');
  if (!root) return;

  const stage = root.querySelector('.slider-stage');
  const ring = root.querySelector('.slider-ring');
  const slides = Array.from(ring.querySelectorAll('.slide'));
  const dotsEl = root.querySelector('.slider-dots');
  const playBtn = root.querySelector('.slider-play');
  const n = slides.length;
  const step = 360 / n;
  const DELAY = 5500;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let pos = 0;          // indeks berkelanjutan (tidak di-modulo) agar putaran selalu mulus
  let radius = 0;  // jarak geser horizontal antar slide
  let timer = null;
  let userPaused = reduceMotion;
  let hoverPaused = false;
  let visible = true;

  const mod = (a) => ((a % n) + n) % n;

  /* Titik navigasi */
  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `Banner ${i + 1}`);
    b.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(b);
    return b;
  });

  /* Tata letak coverflow 3D: slide aktif di depan, tetangga miring ke samping */
  function layout() {
    const narrow = window.innerWidth < 860;
    const w = ring.offsetWidth;
    radius = narrow ? w * 0.78 : w * 0.66;
    render();
  }

  function render() {
    const active = mod(pos);
    slides.forEach((s, i) => {
      let d = mod(i - pos);
      if (d > n / 2) d -= n;          // jarak terpendek: -1 kiri, 0 depan, 1 kanan
      const ad = Math.abs(d);
      s.style.transform =
        `translateX(${d * radius}px) translateZ(${-ad * 320}px) rotateY(${-d * 42}deg)`;
      s.style.opacity = ad > 1.5 ? '0' : ad > 0.5 ? '0.85' : '1';
      s.style.zIndex = String(10 - ad);
      s.style.pointerEvents = ad > 1.5 ? 'none' : '';
      const on = i === active;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', String(!on));
      s.querySelectorAll('a, button').forEach((el) => { el.tabIndex = on ? 0 : -1; });
    });
    dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === active)));
  }

  /* Pilih arah terpendek menuju slide tujuan */
  function goTo(i) {
    let diff = mod(i - pos);
    if (diff > n / 2) diff -= n;
    pos += diff;
    render();
    restart();
  }
  const next = () => { pos += 1; render(); restart(); };
  const prev = () => { pos -= 1; render(); restart(); };

  /* Putar otomatis */
  function restart() {
    clearInterval(timer);
    timer = null;
    if (userPaused || hoverPaused || !visible) return;
    timer = setInterval(() => { pos += 1; render(); }, DELAY);
  }
  function updatePlayBtn() {
    playBtn.setAttribute('aria-pressed', String(userPaused));
    playBtn.setAttribute('aria-label', userPaused ? 'Putar otomatis' : 'Jeda putar otomatis');
    playBtn.textContent = userPaused ? '▶' : '❚❚';
  }

  root.querySelector('.slider-next').addEventListener('click', next);
  root.querySelector('.slider-prev').addEventListener('click', prev);
  playBtn.addEventListener('click', () => { userPaused = !userPaused; updatePlayBtn(); restart(); });

  root.addEventListener('mouseenter', () => { hoverPaused = true; restart(); });
  root.addEventListener('mouseleave', () => { hoverPaused = false; restart(); });
  root.addEventListener('focusin', () => { hoverPaused = true; restart(); });
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget)) { hoverPaused = false; restart(); }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  /* Geser (swipe / drag) */
  let startX = null;
  let dragged = false;
  stage.addEventListener('pointerdown', (e) => { startX = e.clientX; dragged = false; });
  window.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) { dragged = true; dx < 0 ? next() : prev(); }
  });
  stage.addEventListener('click', (e) => {
    if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
  }, true);

  /* Klik slide samping untuk membawanya ke depan */
  slides.forEach((s, i) => s.addEventListener('click', (e) => {
    if (mod(pos) !== i) { e.preventDefault(); goTo(i); }
  }));

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; restart(); }, { threshold: 0.3 }).observe(root);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; restart(); });
  window.addEventListener('resize', layout);

  updatePlayBtn();
  layout();
  restart();
})();
