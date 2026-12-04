// Starfield theme: the animated sky.
// Home page (data-mode="home"): drifting background stars plus the page stars, which warp to their page on click.
// Inner pages (data-mode="backdrop"): a dimmer drifting sky behind the content.
(() => {
  // The HUD header's "Back to the sky": Esc goes back, as its key hint says.
  // The Blog sky handles Esc itself (it closes the dated list first).
  const back = document.querySelector("[data-hud-back]");
  if (back && !document.body.classList.contains("sky-posts")) {
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      window.location.href = back.href;
    });
  }

  // HUD detail panels: keep the red track in step with the text, and let it be dragged or clicked.
  for (const panel of document.querySelectorAll(".hud-panel--detail")) {
    const box = panel.querySelector(".hud-prose");
    const track = panel.querySelector(".hud-scroll");
    const thumb = track && track.querySelector(".hud-scroll-thumb");
    if (!box || !thumb) continue;

    const update = () => {
      const max = box.scrollHeight - box.clientHeight;
      const scrollable = max > 2;
      panel.classList.toggle("is-scrollable", scrollable);
      // only a scrollable region needs to be a keyboard stop
      if (scrollable) box.setAttribute("tabindex", "0"); else box.removeAttribute("tabindex");
      const p = scrollable ? Math.min(1, box.scrollTop / max) : 0;
      track.style.setProperty("--p", p.toFixed(4));
      panel.classList.toggle("at-end", !scrollable || p > 0.995);
    };

    const jumpTo = (clientY) => {
      const r = track.getBoundingClientRect();
      const t = thumb.offsetHeight;
      const p = Math.max(0, Math.min(1, (clientY - r.top - t / 2) / (r.height - t)));
      box.scrollTop = p * (box.scrollHeight - box.clientHeight);
    };
    track.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      track.setPointerCapture(e.pointerId);
      track.classList.add("is-dragging");
      jumpTo(e.clientY);
      const move = (ev) => jumpTo(ev.clientY);
      const end = () => {
        track.classList.remove("is-dragging");
        track.removeEventListener("pointermove", move);
        track.removeEventListener("pointerup", end);
        track.removeEventListener("pointercancel", end);
      };
      track.addEventListener("pointermove", move);
      track.addEventListener("pointerup", end);
      track.addEventListener("pointercancel", end);
    });

    box.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    if (document.fonts) document.fonts.ready.then(update);   // web fonts change the text height
    update();
  }

  const cv = document.getElementById("sky");
  if (!cv || !cv.getContext) return;

  const TAU = Math.PI * 2;
  const ARRIVE_KEY = "starfield:arrive";
  const mode = cv.dataset.mode || "home";
  const warpDur = parseInt(cv.dataset.warp, 10) || 1100;
  const bgAlpha = mode === "home" ? 0.85 : 0.5;
  const ctx = cv.getContext("2d");

  // Colours come from the stylesheet's tokens (--color-bg, --sky-star), so a site's
  // custom.css recolours the canvas too. If a browser's canvas cannot parse a token
  // (for example oklch() in an old browser), the fallback is kept.
  const rootStyle = getComputedStyle(document.documentElement);
  function token(name, fallback) {
    ctx.fillStyle = fallback;
    const v = rootStyle.getPropertyValue(name).trim();
    if (v) ctx.fillStyle = v;
    return ctx.fillStyle;
  }
  const BG = token("--color-bg", "#090913");
  const STAR = token("--sky-star", "#eeecfd");
  const LINE = token("--sky-line", "#a8a9be");
  const bornAt = performance.now();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  let W = 0, H = 0, dpr = 1;
  let bg = [];
  let hover = null;
  let warp = null;
  let raf = 0, last = performance.now();

  const hexToRgb = (hex) => {
    const n = parseInt(String(hex).trim().replace("#", ""), 16) || 0xffffff;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgba = (rgb, a) => `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${a})`;
  const mix = (a, b, f) => a.map((c, i) => c + (b[i] - c) * f);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // ---------- arrival: finish the colour flash that the warp started on the previous page ----------
  try {
    const c = sessionStorage.getItem(ARRIVE_KEY);
    if (c) {
      sessionStorage.removeItem(ARRIVE_KEY);
      if (!reduce.matches && mode !== "home") {
        const o = document.createElement("div");
        o.className = "arrive";
        o.style.background = c;
        document.body.appendChild(o);
        o.addEventListener("animationend", () => o.remove());
      }
    }
  } catch (_) { /* storage blocked: skip the fade */ }

  // The Blog sky (data-mode="posts") is drawn by blog-sky.js; only the arrival fade above is shared.
  if (mode === "posts") return;

  // ---------- page stars come from the links, so the HTML is the single source of truth ----------
  const stars = mode !== "home" ? [] : [...document.querySelectorAll("nav.sky .star")].map((el) => {
    const color = el.style.getPropertyValue("--c").trim();
    return {
      el,
      name: (el.dataset.name || "").trim().toLowerCase(),
      fx: parseFloat(el.style.left) / 100,
      fy: parseFloat(el.style.top) / 100,
      color,
      rgb: hexToRgb(color),
      mag: parseFloat(el.dataset.mag) || 1,
      phase: Math.random() * TAU,
    };
  });

  // ---------- constellation lines: only between pages that link to each other ----------
  // Each star's data-links lists the stars its page links to (worked out by Hugo at build
  // time). A line is drawn when either page links to the other; each pair is drawn once.
  const figure = [];
  {
    const byName = new Map(stars.map((s) => [s.name, s]));
    const seen = new Set();
    for (const a of stars) {
      for (const n of (a.el.dataset.links || "").split(" ")) {
        const b = byName.get(n.trim().toLowerCase());
        if (!b || b === a) continue;
        const key = [a.name, b.name].sort().join("|");
        if (seen.has(key)) continue;
        seen.add(key);
        figure.push({ a, b, k: figure.length });
      }
    }
  }

  function seed() {
    const n = Math.round(Math.min(420, Math.max(160, (W * H) / 3600)));
    bg = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.1 + 0.25,
      v: Math.random() * 4 + 1.5,       // px per second, sideways drift
      ph: Math.random() * TAU,
      sp: Math.random() * 0.8 + 0.25,    // twinkle speed
    }));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const oldArea = W * H;
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!bg.length || Math.abs(W * H - oldArea) > 0.3 * W * H) seed();
    else bg.forEach((s) => { s.x %= W; s.y %= H; });
    draw(performance.now());
    kick();
  }

  // ---------- drawing ----------
  function drawBackground(t) {
    ctx.fillStyle = STAR;
    for (const s of bg) {
      const a = reduce.matches ? 0.75 : 0.4 + 0.6 * Math.abs(Math.sin(t * s.sp + s.ph));
      ctx.globalAlpha = a * bgAlpha;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPageStar(s, t, boost = 1) {
    const x = s.fx * W, y = s.fy * H;
    const isHover = hover === s;
    const pulse = reduce.matches ? 1 : 1 + 0.07 * Math.sin(t * 1.1 + s.phase);
    const R = (9 + 9 * s.mag) * pulse * (isHover ? 1.3 : 1) * boost;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 3);
    g.addColorStop(0, rgba(s.rgb, 0.95));
    g.addColorStop(0.1, rgba(s.rgb, 0.6));
    g.addColorStop(0.35, rgba(s.rgb, 0.14));
    g.addColorStop(1, rgba(s.rgb, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, R * 3, 0, TAU); ctx.fill();
    const L = R * (isHover ? 2.8 : 2.2);
    ctx.lineCap = "round";
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const sg = ctx.createLinearGradient(x - dx * L, y - dy * L, x + dx * L, y + dy * L);
      sg.addColorStop(0, rgba(s.rgb, 0));
      sg.addColorStop(0.5, rgba(s.rgb, isHover ? 0.75 : 0.5));
      sg.addColorStop(1, rgba(s.rgb, 0));
      ctx.strokeStyle = sg; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x - dx * L, y - dy * L); ctx.lineTo(x + dx * L, y + dy * L); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(x, y, 1.6 + 1.3 * s.mag * boost, 0, TAU); ctx.fill();
    if (isHover) {
      ctx.strokeStyle = rgba(s.rgb, 0.45); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, R * 1.25, 0, TAU); ctx.stroke();
    }
  }

  // Lines draw themselves in on load, then a pulse of light travels along each one,
  // shading from the colour of the star it leaves to the colour of the star it reaches.
  function drawFigure(t, now) {
    if (!figure.length) return;
    const elapsed = now - bornAt;
    const GAP = 20, TAIL = 110, PERIOD = 7;
    ctx.save();
    ctx.lineCap = "round";
    for (const f of figure) {
      const ax = f.a.fx * W, ay = f.a.fy * H, bx = f.b.fx * W, by = f.b.fy * H;
      const len = Math.hypot(bx - ax, by - ay);
      if (len < GAP * 3) continue;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      const sx = ax + ux * GAP, sy = ay + uy * GAP, ex = bx - ux * GAP, ey = by - uy * GAP;
      const L = len - 2 * GAP;

      // draw-in, one segment after another
      let p = reduce.matches ? 1 : clamp01((elapsed - 300 - f.k * 280) / 900);
      p = 1 - Math.pow(1 - p, 3);                           // ease out
      if (p <= 0) continue;
      const lit = hover && (hover === f.a || hover === f.b);
      ctx.strokeStyle = LINE;
      ctx.globalAlpha = lit ? 0.7 : 0.32;
      ctx.lineWidth = lit ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (ex - sx) * p, sy + (ey - sy) * p); ctx.stroke();

      // travelling pulse
      if (reduce.matches || p < 1) continue;
      const cycle = (t + f.k * 1.9) / PERIOD;                // staggered per segment
      const u = cycle - Math.floor(cycle);
      const q = u / 0.5;                                     // the pulse runs in the first half of each period
      if (q > 1) continue;
      // Each pulse picks its direction afresh: a hash of the segment and the cycle number,
      // so it is stable for the whole run and varies from one run to the next.
      const h = Math.sin(f.k * 12.9898 + Math.floor(cycle) * 78.233) * 43758.5453;
      const reverse = h - Math.floor(h) < 0.5;
      const from = reverse ? f.b : f.a, to = reverse ? f.a : f.b;
      const dir = reverse ? -1 : 1;                          // travel direction along the line
      const along = reverse ? 1 - q : q;                     // head position, 0 at a's end, 1 at b's end
      const fade = Math.sin(Math.PI * q);
      const px = sx + (ex - sx) * along, py = sy + (ey - sy) * along;
      const back = Math.min(TAIL, L * q);
      const tx = px - dir * ux * back, ty = py - dir * uy * back;
      const col = mix(from.rgb, to.rgb, q);
      const g = ctx.createLinearGradient(tx, ty, px, py);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(1, rgba(col, 0.85 * fade));
      ctx.globalAlpha = 1;
      ctx.strokeStyle = g; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py); ctx.stroke();
      ctx.shadowColor = rgba(col, 0.9 * fade);              // soft glow on the head of the pulse
      ctx.shadowBlur = 10;
      ctx.fillStyle = rgba(col, fade);
      ctx.beginPath(); ctx.arc(px, py, 2.4, 0, TAU); ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function draw(now) {
    if (warp) return drawWarp(now);
    const t = now / 1000;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    drawBackground(t);
    drawFigure(t, now);
    for (const s of stars) drawPageStar(s, t);
  }

  // ---------- warp: k = (W/2)/z, px = x*k + cx, py = y*k + cy, z shrinks each frame ----------
  function startWarp(s) {
    const cx = s.fx * W, cy = s.fy * H;
    warp = {
      s, cx, cy, start: performance.now(),
      pts: bg.map((b) => ({ x: b.x - cx, y: b.y - cy, z: W / 2, px: b.x, py: b.y })),
    };
    document.body.classList.add("warping");
    kick();
  }

  function respawn(q) {
    q.x = (Math.random() - 0.5) * W * 1.4;
    q.y = (Math.random() - 0.5) * H * 1.4;
    q.z = W / 2; q.px = null;
  }

  function drawWarp(now) {
    const w = warp;
    const p = Math.min(1, (now - w.start) / warpDur);
    const dt = Math.min(0.05, (now - last) / 1000);
    ctx.fillStyle = BG; ctx.globalAlpha = 0.28;                      // translucent fill leaves trails
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    const speed = (W / 2) * (0.3 + 4 * p * p) * dt;
    ctx.lineCap = "round";
    ctx.strokeStyle = STAR;
    ctx.globalAlpha = Math.min(1, 0.35 + p);
    for (const q of w.pts) {
      q.z -= speed;
      if (q.z <= 1) { respawn(q); continue; }
      const k = (W / 2) / q.z;
      const nx = q.x * k + w.cx, ny = q.y * k + w.cy;
      if (nx < -50 || nx > W + 50 || ny < -50 || ny > H + 50) { respawn(q); continue; }
      if (q.px !== null) {
        ctx.lineWidth = Math.min(2.5, 0.6 + k * 0.4);
        ctx.beginPath(); ctx.moveTo(q.px, q.py); ctx.lineTo(nx, ny); ctx.stroke();
      }
      q.px = nx; q.py = ny;
    }
    ctx.globalAlpha = 1;
    drawPageStar(w.s, now / 1000, 1 + 6 * p * p);   // the star swells as we fly into it
    if (p > 0.75) {                                  // flash in the star's colour
      ctx.fillStyle = rgba(w.s.rgb, ((p - 0.75) / 0.25) * 0.9);
      ctx.fillRect(0, 0, W, H);
    }
    if (p >= 1 && !w.done) {
      w.done = true;
      try { sessionStorage.setItem(ARRIVE_KEY, rgba(w.s.rgb, 0.9)); } catch (_) { /* ignore */ }
      window.location.href = w.s.el.href;
    }
  }

  // ---------- loop ----------
  function step(dt) {
    if (reduce.matches || warp) return;
    for (const s of bg) {
      s.x += s.v * dt;
      if (s.x > W + 2) { s.x = -2; s.y = Math.random() * H; }
    }
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    step(dt);
    draw(now);
    last = now;
    if (shouldRun()) raf = requestAnimationFrame(frame);
  }

  const shouldRun = () => !document.hidden && (warp ? !warp.done : !reduce.matches);

  function kick() {
    if (!raf && shouldRun()) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  // ---------- interaction (home only) ----------
  for (const s of stars) {
    const redraw = () => { if (reduce.matches) draw(performance.now()); };
    const enter = () => { hover = s; redraw(); };
    const leave = () => { if (hover === s) hover = null; redraw(); };
    s.el.addEventListener("pointerenter", enter);
    s.el.addEventListener("pointerleave", leave);
    s.el.addEventListener("focus", enter);
    s.el.addEventListener("blur", leave);
    s.el.addEventListener("click", (e) => {
      if (reduce.matches) return;                // reduced motion: plain navigation, no warp
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (!warp) startWarp(s);
    });
  }

  // Coming back with the browser's back button can restore this page mid-warp: reset it.
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    warp = null; hover = null;
    document.body.classList.remove("warping");
    draw(performance.now());
    kick();
  });

  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", kick);
  reduce.addEventListener("change", () => { draw(performance.now()); kick(); });

  resize();
})();
