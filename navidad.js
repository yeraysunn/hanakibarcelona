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
