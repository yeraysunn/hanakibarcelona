/* Navidad 2026: guirnalda de luces en la portada y nieve suave. Solo si <html> lleva .xmas */
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('xmas')) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const COLORES = ['#E0452E', '#F1D9A0', '#F3EFE8', '#D9B46A'];

  /* ── Luces: cable en guirnaldas con bombillas ── */
  const hero = document.querySelector('.hero');
  if (hero) {
    const box = document.createElement('div');
    box.className = 'luces'; box.setAttribute('aria-hidden', 'true');
    hero.appendChild(box);
    const draw = () => {
      const w = box.clientWidth, h = box.clientHeight; if (!w) return;
      const tramo = w < 640 ? 130 : 210, n = Math.max(2, Math.round(w / tramo)), seg = w / n, caida = h * 0.55;
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      let d = 'M0 4';
      for (let i = 0; i < n; i++) d += ` Q${seg * i + seg / 2} ${4 + caida * 2} ${seg * (i + 1)} 4`;
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.appendChild(p);
      const defs = document.createElementNS(NS, 'defs');
      defs.innerHTML = '<filter id="brillo" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
      svg.appendChild(defs);
      const porTramo = w < 640 ? 4 : 5; let k = 0;
      for (let i = 0; i < n; i++) for (let j = 1; j <= porTramo; j++) {
        const t = j / (porTramo + 1), x0 = seg * i, cx = x0 + seg / 2, x1 = x0 + seg;
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) ** 2 * 4 + 2 * (1 - t) * t * (4 + caida * 2) + t * t * 4;
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', (y + 5).toFixed(1));
        c.setAttribute('r', w < 640 ? 3.2 : 4.2); c.setAttribute('fill', COLORES[k % COLORES.length]);
        c.setAttribute('filter', 'url(#brillo)'); c.style.setProperty('--d', (-(k * 0.37) % 2.6).toFixed(2) + 's');
        svg.appendChild(c); k++;
      }
      box.replaceChildren(svg);
    };
    draw();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
  }

  /* ── Papá Noel en trineo: cruza la portada una vez al entrar ── */
  // modo 'intro': pasa rápido por la pantalla de entrada, bajo la palabra HANAKI; 'portada': cruza la cabecera
  const trineo = (modo) => {
    const ciervo = (x, rudolph, i) => `
      <g transform="translate(${x} 26)"><g class="tr-rd" style="animation-delay:${(-i * 0.13).toFixed(2)}s">
        <path class="tr-c" d="M7 20 C3 18 2 15 3 13 C6 15 8 17 9 19Z"/>
        <g transform="translate(14 27)"><path class="tr-p tr-pb" d="M0 0 L2 9 L-1 17"/><path class="tr-p tr-pb tr-p2" d="M0 0 L2 9 L-1 17"/></g>
        <g transform="translate(40 27)"><path class="tr-p tr-pf" d="M0 0 L2 9 L-1 17"/><path class="tr-p tr-pf tr-p2" d="M0 0 L2 9 L-1 17"/></g>
        <path class="tr-c" d="M6 24 C6 16 16 13 28 13 C38 13 45 15 47 19 C49 25 44 30 34 30 L16 30 C10 30 6 28 6 24Z"/>
        <path class="tr-c" d="M40 17 C43 12 46 7 48 4 C50 1 53 0 56 1 L61 3 C63 4 63 6 61 7 L56 8 C54 10 52 14 49 21Z"/>
        <path class="tr-c" d="M50 3 L45 1 L50 0Z"/>
        <path class="tr-a" d="M50 2 C49 -3 47 -7 44 -9 M48 -3 L43 -3 M47 -6 L44 -12 M53 1 C54 -4 56 -8 59 -10 M55 -4 L60 -5 M57 -7 L57 -12"/>
        <path class="tr-arn" d="M42 17 C44 22 47 24 49 21"/>
        ${rudolph ? '<circle class="tr-nariz" cx="62" cy="4.5" r="2.6"/>' : ''}
      </g></g>`;
    const svg = `<svg viewBox="-4 -2 364 100" aria-hidden="true">
      <path class="tr-riendas" d="M74 41 Q96 52 152 47 L212 47 L272 47 L322 47"/>
      ${ciervo(110, false, 3)}${ciervo(170, false, 2)}${ciervo(230, false, 1)}${ciervo(290, true, 0)}
      <ellipse cx="22" cy="40" rx="15" ry="14" fill="#D9B46A"/><path d="M14 30 C18 26 26 26 30 30" stroke="#8a6a34" stroke-width="1.6" fill="none"/>
      <circle cx="52" cy="45" r="13" fill="#E0452E"/>
      <g transform="translate(44 40)"><g class="tr-brazo"><path d="M0 0 L-9 -13" stroke="#E0452E" stroke-width="5.5" stroke-linecap="round"/><circle cx="-9.5" cy="-14" r="3.2" fill="#F3EFE8"/></g></g>
      <circle cx="55" cy="27" r="8" fill="#F2CDB0"/>
      <path d="M46.5 28 C46 39 63 40 63.5 28 C60 32 50 32 46.5 28Z" fill="#F3EFE8"/>
      <path d="M46 25 C46 17 52 13 59 15 C64 17 67 21 69 27 L63 22 C60 24 52 25 46 25Z" fill="#E0452E"/>
      <rect x="45" y="22.5" width="18" height="4.5" rx="2.2" fill="#F3EFE8"/><circle cx="69" cy="27.5" r="2.7" fill="#F3EFE8"/>
      <path d="M58 45 L73 41" stroke="#E0452E" stroke-width="5.5" stroke-linecap="round"/><circle cx="74" cy="41" r="3.2" fill="#F3EFE8"/>
      <path d="M8 44 C4 44 2 50 4 58 C6 66 14 70 24 70 L70 70 C80 70 86 64 88 54 L92 50 C94 48 92 46 90 47 L84 52 C80 56 76 56 70 56 L30 56 C26 56 24 52 24 48 C24 45 20 43 16 44Z" fill="#B8301E" stroke="#D9B46A" stroke-width="1.6"/>
      <path d="M30 62 C44 66 60 66 76 62" stroke="#D9B46A" stroke-width="1.2" fill="none" opacity=".8"/>
      <path class="tr-pat" d="M24 70 L22 80 M70 70 L72 80 M4 76 C0 80 3 84 8 84 L84 84 C92 84 97 79 99 72"/>
    </svg>`;
    const el = document.createElement('div');
    el.className = 'trineo'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = svg;
    document.body.appendChild(el);
    const intro = modo === 'intro', movil = innerWidth < 640, w = movil ? 250 : (intro ? 420 : 380), h = w * 100 / 364;
    el.style.width = w + 'px';
    if (intro) el.style.zIndex = 201; // por encima de la intro (z 200)
    const D = intro ? (movil ? 2300 : 2500) : (movil ? 6500 : 9000), x0 = -w - 20, x1 = innerWidth + 40;
    const hdr = parseFloat(getComputedStyle(root).getPropertyValue('--hdr')) || 70;
    const base = intro ? innerHeight * 0.66 : hdr + innerHeight * (movil ? 0.2 : 0.1), sube = innerHeight * (intro ? 0.16 : movil ? 0.1 : 0.09);
    const pos = (t) => {
      const e = t < .5 ? 2 * t * t * .35 + t * .65 : t; // arranca suave
      return { x: x0 + (x1 - x0) * e, y: base - sube * t + Math.sin(t * Math.PI * 2.2) * (movil ? 14 : 12) };
    };
    let t0 = null, ultimo = 0;
    const paso = (now) => {
      if (t0 === null) t0 = now;
      const t = Math.min(1, (now - t0) / D), a = pos(t), b = pos(Math.min(1, t + 0.004));
      const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI * 0.7;
      el.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0) rotate(${ang.toFixed(2)}deg)`;
      el.style.opacity = t < .03 ? t / .03 : t > .97 ? (1 - t) / .03 : 1;
      if (now - ultimo > 28) { ultimo = now; polvo(a.x + w * 0.04, a.y + h * 0.82, intro); }
      if (t < 1) requestAnimationFrame(paso); else el.remove();
    };
    requestAnimationFrame(paso);
  };
  const polvo = (x, y, arriba) => {
    const p = document.createElement('i');
    const s = 2 + Math.random() * 4;
    p.className = 'tr-polvo'; if (arriba) p.style.zIndex = 201;
    p.style.cssText = `left:${x + Math.random() * 10 - 5}px;top:${y + Math.random() * 8 - 4}px;width:${s}px;height:${s}px`;
    document.body.appendChild(p);
    p.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${-10 - Math.random() * 30}px,${20 + Math.random() * 45}px) scale(0)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => p.remove();
  };
  if (!RM) {
    const hayIntro = document.getElementById('intro') && getComputedStyle(document.getElementById('intro')).display !== 'none';
    if (hayIntro) { setTimeout(() => trineo('intro'), 120); setTimeout(() => trineo('portada'), 4200); }
    else setTimeout(() => trineo('portada'), 1300);
  }

  /* ── Intro: nieve desde el principio y, al salir, ventisca que da paso a la web ── */
  const introEl = document.getElementById('intro');
  if (!RM && introEl && getComputedStyle(introEl).display !== 'none') {
    root.classList.add('ventisca-on');
    const cv = document.createElement('canvas');
    cv.className = 'ventisca'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const movil = innerWidth < 640;
    let W, H, dpr;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener('resize', size);
    const copo = (lado) => {
      const z = 0.35 + Math.random() * 0.65; // profundidad: los cercanos, más grandes y rápidos
      return { x: lado ? -20 - Math.random() * W * 0.5 : Math.random() * W, y: lado ? Math.random() * H * 1.1 - H * 0.1 : Math.random() * H,
        z, r: 0.7 + z * 2.4, f: Math.random() * 6.28, a: 0.45 + z * 0.5 };
    };
    const CALMA = movil ? 55 : 110, TORMENTA = movil ? 380 : 900;
    const copos = Array.from({ length: CALMA }, () => copo(false));
    let T = null, viento = 0, niebla = 0, fin = false, queda = 1;
    // al salir la intro (app.js le pone .is-out) arranca la ventisca
    new MutationObserver((m, o) => { if (introEl.classList.contains('is-out')) { T = performance.now(); o.disconnect(); } })
      .observe(introEl, { attributes: true, attributeFilter: ['class'] });
    const ease = (v) => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
    const tick = (now) => {
      if (T !== null) {
        const e = now - T;
        viento = ease(e / 550) * (1 - ease((e - 1000) / 1300));
        niebla = 0.82 * ease((e - 150) / 400) * (1 - ease((e - 700) / 650));
        const quiero = Math.round(CALMA + (TORMENTA - CALMA) * viento);
        while (copos.length < quiero) copos.push(copo(true));
        queda = 1 - ease((e - 1700) / 800); // los copos de la intro se funden con la nieve normal
        if (e > 2500) fin = true;
      }
      ctx.clearRect(0, 0, W, H);
      if (niebla > 0.005) { ctx.fillStyle = `rgba(246,243,237,${niebla.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
      ctx.lineCap = 'round';
      for (let i = copos.length - 1; i >= 0; i--) {
        const c = copos[i];
        c.f += 0.02;
        const vx = Math.sin(c.f) * 0.4 + viento * (16 + 14 * c.z) * (movil ? 0.75 : 1);
        const vy = 0.5 + c.z * 0.9 + viento * (4 + 5 * c.z);
        c.x += vx; c.y += vy;
        if (c.x > W + 30 || c.y > H + 30) {
          if (copos.length > Math.round(CALMA + (TORMENTA - CALMA) * viento)) { copos.splice(i, 1); continue; }
          Object.assign(c, viento > 0.2 ? copo(true) : { ...copo(false), y: -10 });
        }
        const alfa = c.a * queda;
        if (viento > 0.15) { // con viento, estelas
          ctx.strokeStyle = `rgba(255,255,255,${alfa})`; ctx.lineWidth = c.r * 1.4;
          ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x - vx * 1.6, c.y - vy * 1.6); ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255,255,255,${alfa})`;
          ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.283); ctx.fill();
        }
      }
      if (fin) { cv.remove(); root.classList.remove('ventisca-on'); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ── Nieve ── */
  if (RM) return;
  const cv = document.createElement('canvas');
  cv.className = 'nieve'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let W, H, dpr, copos = [];
  const nuevo = (y) => ({ x: Math.random() * W, y: y ?? Math.random() * H, r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.6, f: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5 });
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = W < 640 ? 34 : 70;
    while (copos.length < n) copos.push(nuevo());
    copos.length = n;
  };
  size(); addEventListener('resize', size);
  let on = true;
  document.addEventListener('visibilitychange', () => { on = !document.hidden; if (on) requestAnimationFrame(tick); });
  function tick() {
    if (!on) return;
    ctx.clearRect(0, 0, W, H);
    for (const c of copos) {
      c.y += c.v; c.f += 0.012; c.x += Math.sin(c.f) * 0.35;
      if (c.y > H + 5) Object.assign(c, nuevo(-5));
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.283);
      ctx.fillStyle = `rgba(255,255,255,${c.a})`; ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
