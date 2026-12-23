/* =====================================================================
   La mente también se entrena · «La cancha mental»
   Vanilla JS: canvas «Cerebro de balones», scrub por scroll (un solo bucle
   rAF), reveals con respaldo por geometría, cargador, pestañas, neuro-mapa,
   camino, libro 3D, lightbox FLIP y formulario → WhatsApp.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- ÚNICA definición del número de WhatsApp ---------- */
  const WHATSAPP_NUMBER = "524425865391";

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const pad = n => String(n).padStart(2, '0');

  /* =====================================================================
     1. WhatsApp
     ===================================================================== */
  const waUrl = msg => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  if (!WHATSAPP_NUMBER) {
    root.classList.add('no-wa');
  } else {
    $$('[data-wa]').forEach(a => {
      a.href = waUrl(a.dataset.msg || 'Hola Víctor, quiero saber más.');
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* =====================================================================
     2. Cerebro de balones (canvas)
     ===================================================================== */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  let SPRITES = null;
  function makeSprites() {
    if (SPRITES) return SPRITES;
    const mk = draw => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      draw(g);
      g.globalCompositeOperation = 'source-atop';
      const gr = g.createRadialGradient(24, 22, 4, 32, 32, 33);
      gr.addColorStop(0, 'rgba(255,255,255,.5)');
      gr.addColorStop(.45, 'rgba(255,255,255,0)');
      gr.addColorStop(1, 'rgba(0,0,0,.4)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      g.globalCompositeOperation = 'source-over';
      return c;
    };
    const circ = (g, fill) => { g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); };
    const poly = (g, cx, cy, r, rot, fill) => {
      g.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = rot + k * Math.PI * 2 / 5;
        g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      g.closePath(); g.fillStyle = fill; g.fill();
    };
    const quad = (p0, p1, p2, t) => {
      const u = 1 - t;
      return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
    };
    SPRITES = [
      // 0 · fútbol
      mk(g => {
        circ(g, '#FFFFFF');
        g.save(); g.beginPath(); g.arc(32, 32, 30, 0, 7); g.clip();
        poly(g, 32, 32, 10, -Math.PI / 2, '#111');
        g.strokeStyle = '#111'; g.lineWidth = 2.2;
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + k * Math.PI * 2 / 5;
          g.beginPath(); g.moveTo(32 + Math.cos(a) * 10, 32 + Math.sin(a) * 10);
          g.lineTo(32 + Math.cos(a) * 21, 32 + Math.sin(a) * 21); g.stroke();
          const b = a + Math.PI / 5;
          poly(g, 32 + Math.cos(b) * 31, 32 + Math.sin(b) * 31, 9, b + Math.PI, '#111');
        }
        g.restore();
      }),
      // 1 · basquet
      mk(g => {
        circ(g, '#E8702A');
        g.save(); g.beginPath(); g.arc(32, 32, 30, 0, 7); g.clip();
        g.strokeStyle = '#3A1A08'; g.lineWidth = 2.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 64); g.moveTo(0, 32); g.lineTo(64, 32);
        g.moveTo(14, 4); g.quadraticCurveTo(32, 32, 14, 60); g.moveTo(50, 4); g.quadraticCurveTo(32, 32, 50, 60);
        g.stroke(); g.restore();
      }),
      // 2 · tenis
      mk(g => {
        circ(g, '#D7F23A');
        g.save(); g.beginPath(); g.arc(32, 32, 30, 0, 7); g.clip();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 3.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(4, 14); g.quadraticCurveTo(30, 32, 4, 50);
        g.moveTo(60, 14); g.quadraticCurveTo(34, 32, 60, 50); g.stroke(); g.restore();
      }),
      // 3 · beisbol
      mk(g => {
        circ(g, '#FFFFFF');
        g.save(); g.beginPath(); g.arc(32, 32, 30, 0, 7); g.clip();
        g.strokeStyle = '#C0392B'; g.lineWidth = 2; g.lineCap = 'round';
        [[[16, 4], [38, 32], [16, 60]], [[48, 4], [26, 32], [48, 60]]].forEach(c => {
          g.beginPath(); g.moveTo(c[0][0], c[0][1]); g.quadraticCurveTo(c[1][0], c[1][1], c[2][0], c[2][1]); g.stroke();
          for (let t = .08; t < .95; t += .12) {
            const p = quad(c[0], c[1], c[2], t), q = quad(c[0], c[1], c[2], t + .01);
            const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
            const nx = -dy / l * 4, ny = dx / l * 4;
            g.beginPath(); g.moveTo(p[0] - nx, p[1] - ny); g.lineTo(p[0] + nx, p[1] + ny); g.stroke();
          }
        });
        g.restore();
      }),
      // 4 · americano
      mk(g => {
        g.save(); g.translate(32, 32); g.rotate(-.5);
        g.beginPath(); g.ellipse(0, 0, 31, 19.5, 0, 0, Math.PI * 2); g.fillStyle = '#8B4A2B'; g.fill();
        g.save(); g.clip();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0);
        [-6, -2, 2, 6].forEach(x => { g.moveTo(x, -4); g.lineTo(x, 4); });
        g.moveTo(-21, -16); g.lineTo(-21, 16); g.moveTo(21, -16); g.lineTo(21, 16);
        g.stroke(); g.restore(); g.restore();
      })
    ];
    return SPRITES;
  }

  function BrainOfBalls(canvas, opts) {
    opts = Object.assign({ animated: true, stage: null, minDist: null, auto: true }, opts || {});
    const ctx = canvas.getContext('2d');
    const spr = makeSprites();
    const mobile = innerWidth < 900;
    const minDist = opts.minDist || (mobile ? 0.155 : 0.125);
    const ELL = [[0, -.1, 1, .68], [.1, .42, .6, .28], [.68, .5, .3, .2], [.28, .82, .1, .3]];
    const inside = (x, y) => ELL.some(e => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 <= 1);
    const rnd = mulberry32(11);
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, s = 1, R = 10;
    let balls = [], adj = [], edges = [], dust = [], pulses = [];
    let started = !opts.animated, startAt = 0, running = false, visible = true, lastT = 0, nextPulse = 0;
    const ptr = { x: null, y: null, nx: 0, ny: 0 };
    const tilt = { x: 0, y: 0, on: false };

    // muestreo por dardos
    const pts = [];
    for (let i = 0; i < 24000; i++) {
      const x = -1.02 + rnd() * 2.04, y = -.8 + rnd() * 1.95;
      if (!inside(x, y)) continue;
      let ok = true;
      for (let k = 0; k < pts.length; k++) {
        const dx = pts[k][0] - x, dy = pts[k][1] - y;
        if (dx * dx + dy * dy < minDist * minDist) { ok = false; break; }
      }
      if (ok) pts.push([x, y]);
    }
    balls = pts.map((p, i) => ({
      ux: p[0], uy: p[1], type: Math.floor(rnd() * 5), ph: rnd() * 6.28, x: 0, y: 0, vx: 0, vy: 0,
      rx: 0, ry: 0, hx: 0, hy: 0, glow: 0, delay: i * 12, dx: 0, dy: 0, sx: 0, sy: 0
    }));
    adj = balls.map(() => []);
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const dx = balls[i].ux - balls[j].ux, dy = balls[i].uy - balls[j].uy;
        if (dx * dx + dy * dy < (minDist * 1.55) ** 2) { edges.push([i, j]); adj[i].push(j); adj[j].push(i); }
      }
    }
    for (let i = 0; i < 70; i++) dust.push({ x: rnd(), y: rnd(), z: .3 + rnd() * .9, r: .6 + rnd() * 1.8, vx: (rnd() - .5) * 6, vy: (rnd() - .5) * 6 });

    function layout() {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (opts.stage) {
        const sr = opts.stage.getBoundingClientRect();
        s = sr.width * .4;
        cx = sr.left - r.left + sr.width / 2;
        cy = sr.top - r.top + sr.height / 2 - .17 * s;
      } else {
        s = Math.min(W / 2.1, H / 1.95);
        cx = W / 2; cy = H / 2 - .17 * s;
      }
      R = minDist * s * .54;
      balls.forEach(b => {
        b.hx = cx + b.ux * s; b.hy = cy + b.uy * s;
        if (!opts.animated || (started && performance.now() > startAt + 4000)) { b.x = b.hx; b.y = b.hy; }
      });
      if (!opts.animated) draw(0);
    }

    function scatter() {
      balls.forEach(b => {
        const side = Math.floor(Math.random() * 4);
        const m = 60;
        if (side === 0) { b.x = Math.random() * W; b.y = -m; }
        else if (side === 1) { b.x = W + m; b.y = Math.random() * H; }
        else if (side === 2) { b.x = Math.random() * W; b.y = H + m; }
        else { b.x = -m; b.y = Math.random() * H; }
        b.vx = b.vy = 0;
      });
    }

    function startIntro() {
      if (started || !opts.animated) return;
      started = true; startAt = performance.now();
      scatter();
      nextPulse = startAt + 2600;
      if (opts.onStart) opts.onStart();
      loop();
    }

    function makePulse(t) {
      if (!balls.length) return;
      let cur = Math.floor(Math.random() * balls.length);
      const chain = [cur], seen = new Set(chain);
      for (let k = 1; k < 7; k++) {
        const opts2 = adj[cur].filter(n => !seen.has(n));
        if (!opts2.length) break;
        // prioriza continuar en la misma dirección
        let best = opts2[Math.floor(Math.random() * opts2.length)];
        if (chain.length > 1) {
          const p = balls[chain[chain.length - 2]], c = balls[cur];
          const dir = [c.ux - p.ux, c.uy - p.uy];
          let bs = -9;
          opts2.forEach(n => {
            const v = [balls[n].ux - c.ux, balls[n].uy - c.uy];
            const sc = (v[0] * dir[0] + v[1] * dir[1]) + Math.random() * .01;
            if (sc > bs) { bs = sc; best = n; }
          });
        }
        chain.push(best); seen.add(best); cur = best;
      }
      pulses.push({ chain, t });
    }

    const beat = t => {
      const ph = (t % 4000) / 4000;
      return Math.exp(-((ph - .1) ** 2) / .002) + .6 * Math.exp(-((ph - .22) ** 2) / .003);
    };

    function draw(t, dtf) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const live = opts.animated;
      // polvo
      if (live) {
        ctx.fillStyle = 'rgba(140,196,255,.35)';
        const px = (ptr.nx + tilt.x) * 14, py = (ptr.ny + tilt.y) * 14;
        dust.forEach(d => {
          let x = (d.x * W + t * .001 * d.vx * 6) % W; if (x < 0) x += W;
          let y = (d.y * H + t * .001 * d.vy * 6) % H; if (y < 0) y += H;
          ctx.globalAlpha = .25 + .5 * d.z * .6;
          ctx.beginPath(); ctx.arc(x + px * d.z, y + py * d.z, d.r, 0, 6.283); ctx.fill();
        });
        ctx.globalAlpha = 1;
      }
      const hb = live && started ? 1 + .025 * beat(t - startAt) : 1;
      const tx = tilt.on ? tilt.x * 8 : 0, ty = tilt.on ? tilt.y * 8 : 0;
      // posiciones de dibujo
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        let fy = 0;
        if (live && started) fy = Math.sin(t * .0013 + b.ph) * 3 * clamp((t - startAt - 1800) / 1500);
        const k = hb;
        b.dx = cx + (b.x - cx) * k + b.rx + tx;
        b.dy = cy + (b.y - cy) * k + b.ry + fy + ty;
      }
      // pulsos
      for (let i = 0; i < balls.length; i++) balls[i].glow = 0;
      const now = t;
      if (live && started) {
        pulses = pulses.filter(p => now - p.t < p.chain.length * 85 + 400);
        pulses.forEach(p => {
          p.chain.forEach((bi, k) => {
            const dt = now - p.t - k * 85;
            if (dt >= 0 && dt < 120) balls[bi].glow = Math.max(balls[bi].glow, 1 - dt / 120);
          });
        });
      }
      // escáner
      let scanY = null;
      if (live && started && now > startAt + 2000) {
        const ph = ((now - startAt - 2000) % 6000) / 6000;
        if (ph < .27) scanY = cy - .8 * s + (1.95 * s) * (ph / .27);
      }
      if (scanY !== null) balls.forEach(b => { if (Math.abs(b.dy - scanY) < 10) b.glow = Math.max(b.glow, .55); });
      // líneas neuronales
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(140,196,255,.18)';
      ctx.beginPath();
      for (let i = 0; i < edges.length; i++) {
        const a = balls[edges[i][0]], b = balls[edges[i][1]];
        ctx.moveTo(a.dx, a.dy); ctx.lineTo(b.dx, b.dy);
      }
      ctx.stroke();
      if (live && started) {
        ctx.strokeStyle = 'rgba(255,221,0,.85)'; ctx.lineWidth = 1.8;
        pulses.forEach(p => {
          for (let k = 1; k < p.chain.length; k++) {
            const dt = now - p.t - k * 85;
            if (dt >= 0 && dt < 220) {
              const a = balls[p.chain[k - 1]], b = balls[p.chain[k]];
              ctx.globalAlpha = 1 - dt / 220;
              ctx.beginPath(); ctx.moveTo(a.dx, a.dy); ctx.lineTo(b.dx, b.dy); ctx.stroke();
            }
          }
        });
        ctx.globalAlpha = 1;
      }
      // balones
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (b.dx < -R * 2 || b.dx > W + R * 2 || b.dy < -R * 2 || b.dy > H + R * 2) continue;
        if (b.glow > 0) {
          ctx.save();
          ctx.shadowColor = '#FFDD00'; ctx.shadowBlur = 12;
          ctx.globalAlpha = b.glow;
          ctx.fillStyle = 'rgba(255,221,0,.65)';
          ctx.beginPath(); ctx.arc(b.dx, b.dy, R * 1.12, 0, 6.283); ctx.fill();
          ctx.restore();
        }
        ctx.drawImage(spr[b.type], b.dx - R, b.dy - R, R * 2, R * 2);
      }
      // línea del escáner
      if (scanY !== null) {
        const x0 = cx - 1.08 * s, x1 = cx + 1.08 * s;
        const g = ctx.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, 'rgba(255,221,0,0)'); g.addColorStop(.5, 'rgba(255,221,0,.95)'); g.addColorStop(1, 'rgba(255,221,0,0)');
        const band = ctx.createLinearGradient(0, scanY - 36, 0, scanY);
        band.addColorStop(0, 'rgba(255,221,0,0)'); band.addColorStop(1, 'rgba(255,221,0,.14)');
        ctx.fillStyle = band; ctx.fillRect(x0, scanY - 36, x1 - x0, 36);
        ctx.fillStyle = g; ctx.fillRect(x0, scanY - 1, x1 - x0, 2);
      }
    }

    function step(t, dtf) {
      const virt = (!finePointer && tilt.on) ? { x: cx + tilt.x * s * .9, y: cy + tilt.y * s * .6 } : null;
      const px = ptr.x !== null ? ptr.x : (virt ? virt.x : null);
      const py = ptr.y !== null ? ptr.y : (virt ? virt.y : null);
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (t >= startAt + b.delay) {
          b.vx += (b.hx - b.x) * .035 * dtf; b.vy += (b.hy - b.y) * .035 * dtf;
          const d = Math.pow(.86, dtf);
          b.vx *= d; b.vy *= d;
          b.x += b.vx * dtf; b.y += b.vy * dtf;
        }
        let trx = 0, tr_y = 0;
        if (px !== null && t > startAt + 2200) {
          const dx = b.dx - px, dy = b.dy - py, d = Math.hypot(dx, dy) || 1, RR = 100;
          if (d < RR) { const f = (1 - d / RR) ** 2 * 46; trx = dx / d * f; tr_y = dy / d * f; }
        }
        b.rx += (trx - b.rx) * .15 * dtf; b.ry += (tr_y - b.ry) * .15 * dtf;
      }
      if (t > nextPulse) { makePulse(t); nextPulse = t + 900; }
    }

    function loop() {
      if (running || !started || !opts.animated) return;
      running = true; lastT = performance.now();
      const frame = t => {
        if (!visible || document.hidden) { running = false; return; }
        const dtf = Math.min((t - lastT) / 16.667, 3); lastT = t;
        step(t, dtf); draw(t, dtf);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }

    // eventos
    if (opts.animated) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(canvas);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
      addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' && !e.isPrimary) return;
        const r = canvas.getBoundingClientRect();
        ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
        ptr.nx = (e.clientX / innerWidth - .5) * 2; ptr.ny = (e.clientY / innerHeight - .5) * 2;
        if (ptr.y < -60 || ptr.y > r.height + 60) { ptr.x = ptr.y = null; }
      }, { passive: true });
      document.addEventListener('pointerleave', () => { ptr.x = ptr.y = null; });
      addEventListener('pointerup', e => { if (e.pointerType === 'touch') ptr.x = ptr.y = null; });
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function' && !finePointer) {
        addEventListener('deviceorientation', e => {
          if (e.gamma == null) return;
          tilt.on = true;
          tilt.x = clamp(e.gamma / 35, -1, 1);
          tilt.y = clamp(((e.beta || 45) - 45) / 35, -1, 1);
        }, { passive: true });
      }
      if (opts.auto) setTimeout(startIntro, 3600);
    }
    if (window.ResizeObserver) {
      new ResizeObserver(() => layout()).observe(canvas);
    } else addEventListener('resize', layout);
    layout();
    return { start: startIntro, layout, redraw: () => { layout(); } };
  }

  /* Instancias */
  let heroBrain = null;
  const heroCanvas = $('#brain-hero');
  if (heroCanvas) {
    try {
      heroBrain = BrainOfBalls(heroCanvas, {
        animated: !reduce, stage: $('#stage'),
        onStart: () => $('.hero') && $('.hero').classList.add('brain-on')
      });
      if (reduce) $('.hero').classList.add('brain-on');
    } catch (e) { /* respaldo CSS visible */ }
  }
  const bookCanvas = $('#brain-book');
  if (bookCanvas) { try { BrainOfBalls(bookCanvas, { animated: false, minDist: .22 }); } catch (e) {} }
  const conCanvas = $('#brain-contact');
  if (conCanvas) { try { BrainOfBalls(conCanvas, { animated: false }); } catch (e) {} }

  /* =====================================================================
     3. Cargador
     ===================================================================== */
  const loader = $('#loader');
  let loaderClosed = false;
  function closeLoader() {
    if (loaderClosed) return;
    loaderClosed = true;
    document.body.classList.add('ready');
    if (loader) {
      loader.classList.add('out');
      setTimeout(() => loader.classList.add('done'), 800);
    }
    if (heroBrain) setTimeout(() => heroBrain.start(), 200);
  }
  setTimeout(closeLoader, Math.max(0, 1950 - performance.now()));
  setTimeout(closeLoader, 2200);

  /* =====================================================================
     4. Reveals (IntersectionObserver + respaldo por geometría)
     ===================================================================== */
  const rvEls = $$('.rv');
  rvEls.forEach(el => {
    const sib = Array.from(el.parentElement.children).filter(c => c.classList.contains('rv'));
    el.style.setProperty('--d', (Math.min(sib.indexOf(el), 5) * 0.09).toFixed(2) + 's');
  });
  const showEl = el => { el.classList.add('in'); if (io) io.unobserve(el); };
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) showEl(e.target); }), { threshold: .12 });
    rvEls.forEach(el => io.observe(el));
  }
  function revealByGeometry() {
    const vh = innerHeight;
    rvEls.forEach(el => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .98 && r.bottom > 0) showEl(el);
    });
  }
  setTimeout(revealByGeometry, 2000);
  setTimeout(revealByGeometry, 4000);
  if (reduce) rvEls.forEach(showEl);

  /* =====================================================================
     5. Palabras iluminadas (cita y manifiesto)
     ===================================================================== */
  function splitWords(el, cls, maxStart) {
    if (!el) return;
    const walk = node => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(' '));
            else { const sp = document.createElement('span'); sp.className = cls; sp.textContent = p; frag.appendChild(sp); }
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(el);
    const spans = $$('.' + cls, el);
    spans.forEach((sp, i) => sp.style.setProperty('--w', (i / spans.length * maxStart).toFixed(3)));
  }
  splitWords($('.quote-text'), 'qw', .8);
  splitWords($('.mwords'), 'mw', .72);

  /* =====================================================================
     6. Header, menú, progreso
     ===================================================================== */
  const header = $('.site-header');
  const burger = $('.burger'), menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!open));
  }
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  }

  /* =====================================================================
     7. Scrub + bucle único rAF
     ===================================================================== */
  const scrubs = $$('[data-scrub]').map(el => ({ el, mode: el.dataset.scrub, p: -1 }));
  const hero = $('.hero');
  const iceCta = $('.ice-cta');
  const progEl = root;
  const marqAnims = [];
  let lastY = -1, dirty = true, skew = 0, rate = 1, pBook = .5;
  setTimeout(() => {
    $$('.marq-track').forEach(t => { if (t.getAnimations) t.getAnimations().forEach(a => marqAnims.push(a)); });
  }, 300);
  addEventListener('resize', () => { dirty = true; requestAnimationFrame(revealByGeometry); });
  addEventListener('scroll', () => { requestAnimationFrame(revealByGeometry); }, { passive: true });
  addEventListener('load', () => { dirty = true; });

  function scrubAll() {
    const vh = innerHeight;
    scrubs.forEach(o => {
      const r = o.el.getBoundingClientRect();
      let p;
      if (o.mode === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh));
      else p = clamp((vh * .9 - r.top) / (r.height + vh * .5));
      if (Math.abs(p - o.p) > .0004) {
        o.p = p;
        o.el.style.setProperty('--p', p.toFixed(4));
        if (o.el.id === 'iceberg' && iceCta) iceCta.classList.toggle('on', p > .85);
        if (o.el.id === 'libro') pBook = p;
      }
    });
    if (hero) {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--p', clamp(-r.top / r.height).toFixed(4));
    }
  }

  /* cursor de balón */
  let cur = null, curX = -100, curY = -100, tgtX = -100, tgtY = -100;
  if (finePointer && !reduce) {
    cur = document.createElement('div'); cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cur);
    addEventListener('mousemove', e => { tgtX = e.clientX; tgtY = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('on'));
    document.addEventListener('mouseover', e => {
      cur.classList.toggle('big', !!e.target.closest('a,button,[role="tab"],input,select,textarea,.reel-card'));
    });
  }

  /* libro: arrastre */
  const bookDrag = $('#bookDrag');
  let dragging = false, dragStart = 0, dragVal = 0, dragTarget = 0, lastDragApplied = 999;
  if (bookDrag && finePointer) {
    bookDrag.addEventListener('pointerdown', e => { dragging = true; dragStart = e.clientX - dragTarget * 2; bookDrag.style.cursor = 'grabbing'; bookDrag.setPointerCapture(e.pointerId); });
    bookDrag.addEventListener('pointermove', e => { if (dragging) dragTarget = clamp((e.clientX - dragStart) / 2, -160, 160); });
    const end = () => { dragging = false; dragTarget = 0; bookDrag.style.cursor = ''; };
    bookDrag.addEventListener('pointerup', end); bookDrag.addEventListener('pointercancel', end);
  }

  /* camino */
  const camEl = $('.cam');
  const hitos = $$('.hito');
  const camTracks = $$('[data-path]').map(el => ({ el, svg: $('svg', el), path: $('.cp-fg', el), ball: $('.cam-ball', el), ready: false, marks: [] }));
  function initCam(c) {
    try {
      const vb = c.svg.viewBox.baseVal;
      c.vb = vb; c.L = c.path.getTotalLength();
      c.path.style.strokeDasharray = c.L;
      c.path.style.strokeDashoffset = c.L;
      hitos.forEach(h => {
        const f = parseFloat(h.dataset.f);
        const pt = c.path.getPointAtLength(f * c.L);
        const m = document.createElement('i'); m.className = 'cam-mk';
        m.style.left = (pt.x / vb.width * 100) + '%'; m.style.top = (pt.y / vb.height * 100) + '%';
        c.el.appendChild(m); c.marks.push({ m, f });
      });
      c.ready = true;
    } catch (e) { c.ready = false; }
  }
  function updateCam() {
    if (!camEl) return;
    const vh = innerHeight, r = camEl.getBoundingClientRect();
    const p = reduce ? 1 : clamp((vh * .72 - r.top) / Math.max(1, r.height));
    camTracks.forEach(c => {
      if (!c.ready) { if (c.el.offsetParent) initCam(c); else return; }
      if (!c.el.offsetParent) return;
      c.path.style.strokeDashoffset = (c.L * (1 - p)).toFixed(1);
      const pt = c.path.getPointAtLength(p * c.L);
      c.ball.style.left = (pt.x / c.vb.width * 100) + '%';
      c.ball.style.top = (pt.y / c.vb.height * 100) + '%';
      c.marks.forEach(k => k.m.classList.toggle('done', p >= k.f));
    });
    hitos.forEach(h => h.classList.toggle('done', p >= parseFloat(h.dataset.f)));
  }

  function frame() {
    const y = window.scrollY, dy = y - (lastY < 0 ? y : lastY);
    if (y !== lastY || dirty) {
      if (!reduce) scrubAll();
      updateCam();
      const max = document.documentElement.scrollHeight - innerHeight;
      progEl.style.setProperty('--prog', max > 0 ? clamp(y / max).toFixed(4) : 0);
      header.classList.toggle('solid', y > 40);
      if (bookDrag && !reduce) bookDrag.style.setProperty('--prot', clamp((.45 - pBook) * 60, -10, 30).toFixed(2));
      lastY = y; dirty = false;
    }
    // marquesina: velocidad e inclinación
    if (!reduce) {
      const v = clamp(Math.abs(dy), 0, 70);
      const trate = 1 + v * .12;
      rate += (trate - rate) * .08;
      const tskew = clamp(-dy * .12, -5, 5);
      skew += (tskew - skew) * .1;
      if (marqAnims.length) marqAnims.forEach(a => { try { a.playbackRate = rate * (a.playbackRate < 0 ? -1 : 1); } catch (e) {} });
      const mq = $('.marq-skew');
      if (mq) mq.style.setProperty('--sk', skew.toFixed(2) + 'deg');
    }
    // cursor
    if (cur) {
      curX += (tgtX - curX) * .2; curY += (tgtY - curY) * .2;
      cur.style.transform = `translate3d(${curX}px,${curY}px,0)`;
    }
    // arrastre del libro
    if (bookDrag) {
      dragVal += (dragTarget - dragVal) * (dragging ? .25 : .08);
      if (Math.abs(dragVal - lastDragApplied) > .02) { bookDrag.style.setProperty('--drag', dragVal.toFixed(2)); lastDragApplied = dragVal; }
    }
    requestAnimationFrame(frame);
  }
  frame();

  /* =====================================================================
     8. Pestañas «Dos caminos»
     ===================================================================== */
  const tabs = $('.tabs');
  if (tabs) {
    const btns = $$('[role="tab"]', tabs);
    const panels = btns.map(b => document.getElementById(b.getAttribute('aria-controls')));
    const select = (i, focus) => {
      btns.forEach((b, k) => {
        b.setAttribute('aria-selected', String(k === i));
        b.tabIndex = k === i ? 0 : -1;
        panels[k].classList.toggle('active', k === i);
        panels[k].classList.remove('fx');
      });
      void panels[i].offsetWidth;
      panels[i].classList.add('fx');
      tabs.dataset.active = String(i);
      if (focus) btns[i].focus();
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(i));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select((i + 1) % btns.length, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select((i - 1 + btns.length) % btns.length, true); }
      });
    });
  }

  /* =====================================================================
     9. Neuro-mapa
     ===================================================================== */
  const nmap = $('#nmap');
  if (nmap) {
    const pts = $$('.npt', nmap), items = $$('#ninfo li'), fire = $('#nfire');
    let idx = 0, pausedUntil = 0, inView = true;
    const activate = (i, user) => {
      idx = i;
      pts.forEach((p, k) => { p.classList.toggle('active', k === i); p.setAttribute('aria-pressed', String(k === i)); });
      items.forEach((li, k) => li.classList.toggle('active', k === i));
      if (fire) { fire.classList.remove('go'); void fire.getBoundingClientRect(); fire.classList.add('go'); }
      if (user) pausedUntil = Date.now() + 9000;
    };
    pts.forEach((p, i) => {
      p.addEventListener('click', () => activate(i, true));
      p.addEventListener('focus', () => activate(i, true));
      p.addEventListener('mouseenter', () => { if (finePointer) activate(i, true); });
    });
    items.forEach((li, i) => li.addEventListener('click', () => activate(i, true)));
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { inView = es[0].isIntersecting; }).observe(nmap);
    activate(0, false);
    if (!reduce) setInterval(() => { if (inView && Date.now() > pausedUntil && !document.hidden) activate((idx + 1) % pts.length, false); }, 3500);
  }

  /* =====================================================================
     10. Galería: cinta + lightbox FLIP
     ===================================================================== */
  const reel = $('#reel');
  const cards = $$('.reel-card');
  const reelNow = $('#reelNow');
  function updateReel() {
    if (!reel) return;
    const rr = reel.getBoundingClientRect(), mid = rr.left + rr.width / 2;
    let best = 0, bd = 1e9;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(), cc = r.left + r.width / 2;
      const o = clamp((cc - mid) / (rr.width / 2), -1, 1);
      c.style.setProperty('--o', o.toFixed(3));
      if (Math.abs(cc - mid) < bd) { bd = Math.abs(cc - mid); best = i; }
    });
    if (reelNow) reelNow.textContent = pad(best + 1);
  }
  if (reel) {
    let tk = false;
    reel.addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { updateReel(); tk = false; }); } }, { passive: true });
    addEventListener('resize', updateReel);
    updateReel(); setTimeout(updateReel, 1200);
  }
  const dlg = $('#lightbox');
  if (dlg && typeof dlg.showModal === 'function') {
    const lbImg = $('#lbImg'), lbCap = $('#lbCap');
    let ci = 0, lastFocus = null;
    const setLb = i => {
      ci = (i + cards.length) % cards.length;
      const im = $('img', cards[ci]);
      lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
      lbCap.textContent = `${pad(ci + 1)}/${pad(cards.length)}`;
    };
    const flip = (from, reverse) => {
      if (reduce || !lbImg.animate) return null;
      const a = from.getBoundingClientRect(), b = lbImg.getBoundingClientRect();
      if (!b.width || !b.height) return null;
      const t = `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${a.width / b.width},${a.height / b.height})`;
      const kf = [{ transform: t, opacity: .6 }, { transform: 'none', opacity: 1 }];
      return lbImg.animate(reverse ? kf.slice().reverse() : kf, { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
    };
    const openLb = i => {
      lastFocus = document.activeElement;
      setLb(i);
      dlg.showModal();
      const go = () => flip(cards[ci]);
      if (lbImg.complete) go(); else lbImg.addEventListener('load', go, { once: true });
    };
    const closeLb = () => {
      const anim = flip(cards[ci], true);
      if (anim) anim.finished.then(() => dlg.close()).catch(() => dlg.close()); else dlg.close();
    };
    const nav = d => {
      setLb(ci + d);
      if (!reduce && lbImg.animate) lbImg.animate([{ opacity: 0, transform: `translateX(${d * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
    };
    cards.forEach((c, i) => c.addEventListener('click', () => openLb(i)));
    $('.lb-close', dlg).addEventListener('click', closeLb);
    $('.lb-prev', dlg).addEventListener('click', () => nav(-1));
    $('.lb-next', dlg).addEventListener('click', () => nav(1));
    dlg.addEventListener('click', e => { if (e.target === dlg) closeLb(); });
    dlg.addEventListener('close', () => { lbImg.getAnimations && lbImg.getAnimations().forEach(a => a.cancel()); if (lastFocus) lastFocus.focus(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') nav(-1);
      if (e.key === 'ArrowRight') nav(1);
    });
    let sx = 0, sy = 0;
    dlg.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    dlg.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dy) > 90 && Math.abs(dy) > Math.abs(dx)) closeLb();
      else if (Math.abs(dx) > 60) nav(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* =====================================================================
     11. Formulario → WhatsApp
     ===================================================================== */
  const form = $('#form');
  if (form) {
    const err = $('#f-err');
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const nombre = form.nombre.value.trim();
      if (!nombre) {
        err.textContent = 'Escribe tu nombre para poder continuar.';
        form.nombre.setAttribute('aria-invalid', 'true');
        form.nombre.focus();
        return;
      }
      form.nombre.removeAttribute('aria-invalid'); err.textContent = '';
      const dep = form.deporte.value.trim(), logro = form.logro.value.trim();
      let msg = `Hola Víctor, soy ${nombre}. ${form.quien.value}.`;
      if (dep) msg += ` Deporte: ${dep}.`;
      if (logro) msg += ` Me gustaría lograr: ${logro}`;
      const w = window.open(waUrl(msg), '_blank');
      if (w) { w.opener = null; } else { location.href = waUrl(msg); }
    });
    form.nombre.addEventListener('input', () => { if (form.nombre.value.trim()) { form.nombre.removeAttribute('aria-invalid'); err.textContent = ''; } });
  }

  /* =====================================================================
     12. WhatsApp flotante: tooltip + efecto magnético
     ===================================================================== */
  const waF = $('.wa-float');
  if (waF && WHATSAPP_NUMBER) {
    setTimeout(() => { waF.classList.add('tip'); setTimeout(() => waF.classList.remove('tip'), 5000); }, 6000);
    if (finePointer && !reduce) {
      addEventListener('mousemove', e => {
        const r = waF.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        waF.style.transform = d < 120 ? `translate(${dx * .3}px,${dy * .3}px) scale(1.06)` : '';
      }, { passive: true });
    }
  }

  /* =====================================================================
     13. Último respaldo: nada se queda oculto
     ===================================================================== */
  addEventListener('load', () => { dirty = true; setTimeout(revealByGeometry, 600); });
})();
