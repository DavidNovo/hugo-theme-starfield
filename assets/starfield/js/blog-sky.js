// Starfield theme: the Blog sky. Each post is a star.
// - Constellations: posts are grouped by shared tags with Louvain community detection.
//   A group of one is a loose star, as is an untagged post.
// - Lines: only between posts where one links to the other (worked out by Hugo at build time).
//   Links across constellations are drawn faint and dashed.
// - Brightness shows how recent a post is; colour shows its constellation.
// - Pan, zoom, find; clicking a star warps to the post. The dated list is the fallback.
(() => {
  const cv = document.getElementById("sky");
  const dataEl = document.getElementById("post-data");
  if (!cv || !cv.getContext || cv.dataset.mode !== "posts" || !dataEl) return;

  const TAU = Math.PI * 2;
  const ARRIVE_KEY = "starfield:arrive";
  const posts = (JSON.parse(dataEl.textContent) || []).map((p) => ({ ...p, tags: p.tags || [], links: p.links || [] }));
  const body = document.body;
  const listBtn = document.getElementById("sky-list");

  // ---------- the dated list, shown on request (and always without JavaScript) ----------
  function setList(on, fromUser) {
    body.classList.toggle("show-list", on);
    if (listBtn) { listBtn.setAttribute("aria-expanded", on); listBtn.textContent = on ? "Sky view" : "Dated list"; }
    // Keep the choice in the address, so Back from a post returns to the same view.
    if (fromUser) history.replaceState(null, "", on ? "#list" : location.pathname + location.search);
  }
  if (listBtn) listBtn.addEventListener("click", () => setList(!body.classList.contains("show-list"), true));
  if (!posts.length) {   // nothing to draw: just the list
    setList(true);
    for (const el of document.querySelectorAll(".sky-tools, .sky-zoom, .sky-hint")) el.remove();
    return;
  }
  setList(location.hash === "#list");

  const ctx = cv.getContext("2d");
  const warpDur = parseInt(cv.dataset.warp, 10) || 1100;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const css = getComputedStyle(document.documentElement);
  const token = (n, f) => { ctx.fillStyle = f; const v = css.getPropertyValue(n).trim(); if (v) ctx.fillStyle = v; return ctx.fillStyle; };
  const BG = token("--color-bg", "#090913"), STAR = token("--sky-star", "#eeecfd"), LINE = token("--sky-line", "#a8a9be");
  // Constellation colours and the colour of loose stars: hex values, set in the stylesheet tokens.
  const palette = (css.getPropertyValue("--sky-constellations") || "").split(",").map((s) => s.trim()).filter((s) => /^#[0-9a-f]{6}$/i.test(s));
  if (!palette.length) palette.push("#9bb0ff", "#ffd2a1", "#ff9f7a", "#a8e6d9", "#cad7ff", "#ffcc6f");
  const LOOSE = /^#[0-9a-f]{6}$/i.test(css.getPropertyValue("--sky-loose").trim()) ? css.getPropertyValue("--sky-loose").trim() : "#e6e4f5";

  const hexToRgb = (h) => { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mix = (a, b, f) => a.map((c, i) => c + (b[i] - c) * f);
  const dateFmt = new Intl.DateTimeFormat(document.documentElement.lang || undefined, { year: "numeric", month: "short", day: "numeric" });
  const fmtDate = (d) => dateFmt.format(new Date(d + "T12:00:00"));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // Seeded random numbers, so the sky is laid out the same way on every visit.
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const rand = rng(1977);

  // ---------- 1. graph of shared tags, weighted by Jaccard similarity ----------
  const N = posts.length;
  const adj = Array.from({ length: N }, () => new Map());
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const a = posts[i].tags, b = posts[j].tags;
    const shared = a.filter((t) => b.includes(t)).length;
    if (!shared) continue;
    const w = shared / new Set([...a, ...b]).size;
    adj[i].set(j, w); adj[j].set(i, w);
  }

  // ---------- 2. Louvain community detection ----------
  function louvain(adj) {
    let graph = adj.map((m) => new Map(m));
    let membership = adj.map((_, i) => i);
    for (let level = 0; level < 10; level++) {
      const deg = graph.map((m, i) => [...m].reduce((s, [j, w]) => s + (i === j ? 2 * w : w), 0));
      const m2 = deg.reduce((a, b) => a + b, 0);
      if (!m2) break;
      const comm = graph.map((_, i) => i);
      const tot = deg.slice();
      let moved = true, any = false;
      while (moved) {
        moved = false;
        for (let i = 0; i < graph.length; i++) {
          const ci = comm[i], links = new Map();
          for (const [j, w] of graph[i]) if (j !== i) links.set(comm[j], (links.get(comm[j]) || 0) + w);
          tot[ci] -= deg[i];
          let best = ci, gain = (links.get(ci) || 0) - tot[ci] * deg[i] / m2;
          for (const [c, k] of links) { const g = k - tot[c] * deg[i] / m2; if (g > gain + 1e-12) { gain = g; best = c; } }
          tot[best] += deg[i];
          if (best !== ci) { comm[i] = best; moved = true; any = true; }
        }
      }
      if (!any) break;
      const ids = [...new Set(comm)], idx = new Map(ids.map((c, k) => [c, k]));
      membership = membership.map((c) => idx.get(comm[c]));
      const next = ids.map(() => new Map());
      graph.forEach((m, i) => { for (const [j, w] of m) { const a = idx.get(comm[i]), b = idx.get(comm[j]); next[a].set(b, (next[a].get(b) || 0) + w); } });
      graph = next.map((m, a) => { const self = m.get(a); if (self) m.set(a, self / 2); return m; });
    }
    return membership;
  }
  const member = louvain(adj);

  const groups = new Map();
  member.forEach((c, i) => { if (adj[i].size) (groups.get(c) || groups.set(c, []).get(c)).push(i); });
  const constellations = [...groups.values()].filter((g) => g.length > 1)
    .sort((a, b) => b.length - a.length || posts[a[0]].title.localeCompare(posts[b[0]].title))
    .map((ids, k) => {
      // Named after the tag most of its posts share; two tags when they are about equally common.
      const count = new Map();
      ids.forEach((i) => posts[i].tags.forEach((t) => count.set(t, (count.get(t) || 0) + 1)));
      const ranked = [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      const tags = ranked[1] && ranked[1][1] >= ranked[0][1] * 0.75 ? [ranked[0][0], ranked[1][0]] : [ranked[0][0]];
      return { ids, name: tags.join(" · "), color: palette[k % palette.length] };
    });

  const now = Date.now();
  const nodes = posts.map((p, i) => {
    const age = Math.max(0, (now - Date.parse(p.date)) / 864e5);
    return { i, p, c: null, mag: 0.3 + 0.7 * Math.exp(-age / 150), x: 0, y: 0, vx: 0, vy: 0, sx: 0, sy: 0, phase: rand() * TAU };
  });
  constellations.forEach((c) => c.ids.forEach((i) => (nodes[i].c = c)));

  // ---------- 3. force layout, run once up front ----------
  const R0 = 260 * Math.max(1, Math.sqrt(constellations.length / 3));
  constellations.forEach((c, k) => {
    const a = (k / constellations.length) * TAU - Math.PI / 2 + 0.4;
    const r = constellations.length > 1 ? R0 : 0;
    c.cx = Math.cos(a) * r * 1.25; c.cy = Math.sin(a) * r * 0.8;
  });
  for (const n of nodes) {
    if (n.c) { n.x = n.c.cx + (rand() - 0.5) * 120; n.y = n.c.cy + (rand() - 0.5) * 120; }
    else { const a = rand() * TAU; n.x = Math.cos(a) * R0 * 2.1; n.y = Math.sin(a) * R0 * 1.4; }
  }
  const index = new Map(posts.map((p, i) => [p.url, i]));
  const figure = [];
  {
    const seen = new Set();
    posts.forEach((p, i) => p.links.forEach((u) => {
      const j = index.get(u);
      if (j === undefined || j === i) return;
      const key = Math.min(i, j) + "|" + Math.max(i, j);
      if (seen.has(key)) return;
      seen.add(key);
      figure.push({ a: nodes[i], b: nodes[j], k: figure.length, inside: !!nodes[i].c && nodes[i].c === nodes[j].c });
    }));
  }
  const ITER = 500;
  for (let it = 0; it < ITER; it++) {
    const cool = 1 - it / ITER;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = b.x - a.x, dy = b.y - a.y;
      const d2 = dx * dx + dy * dy + 0.01, d = Math.sqrt(d2);
      const same = a.c && a.c === b.c;
      const f = (same ? 2600 : 9000) / d2;
      dx /= d; dy /= d;
      a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
      const w = adj[i].get(j);
      if (same && w) { const s = (d - 85) * 0.004 * w; a.vx += dx * s; a.vy += dy * s; b.vx -= dx * s; b.vy -= dy * s; }
    }
    for (const n of nodes) {
      if (n.c) { n.vx += (n.c.cx - n.x) * 0.02; n.vy += (n.c.cy - n.y) * 0.02; }
      else { n.vx -= n.x * 0.0015; n.vy -= n.y * 0.0015; }
      n.x += Math.max(-20, Math.min(20, n.vx)) * cool; n.y += Math.max(-20, Math.min(20, n.vy)) * cool;
      n.vx *= 0.6; n.vy *= 0.6;
    }
  }
  constellations.forEach((c) => {
    const ns = c.ids.map((i) => nodes[i]);
    c.x = ns.reduce((s, n) => s + n.x, 0) / ns.length;
    c.top = Math.min(...ns.map((n) => n.y));
  });

  // ---------- DOM: one real link per star, one label per constellation ----------
  const starsEl = document.getElementById("post-stars");
  for (const n of nodes) {
    n.color = n.c ? n.c.color : LOOSE;
    n.rgb = hexToRgb(n.color);
    const a = document.createElement("a");
    a.className = "post-star"; a.href = n.p.url;
    a.setAttribute("aria-label", `${n.p.title}, ${fmtDate(n.p.date)}${n.c ? ", " + n.c.name : ""}`);
    starsEl.appendChild(a); n.el = a;
  }
  for (const c of constellations) {
    const el = document.createElement("div");
    el.className = "constellation-name"; el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--c", c.color);
    el.innerHTML = `${esc(c.name)}<small>${c.ids.length} posts</small>`;
    starsEl.appendChild(el); c.el = el;
  }

  // ---------- view: pan and zoom ----------
  let W = 0, H = 0, dpr = 1, bg = [];
  const view = { x: 0, y: 0, k: 1 };
  function fit(animate) {
    const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys) - 50, maxY = Math.max(...ys);
    const narrow = W < 640, padX = narrow ? 40 : 70, padTop = narrow ? 140 : 110, padBottom = 80;
    const k = Math.min(2, (W - 2 * padX) / (maxX - minX || 1), (H - padTop - padBottom) / (maxY - minY || 1));
    const target = { k, x: W / 2 - ((minX + maxX) / 2) * k, y: padTop + (H - padTop - padBottom) / 2 - ((minY + maxY) / 2) * k };
    if (animate) flyTo(target); else { Object.assign(view, target); place(); }
  }
  let fly = null;
  function flyTo(target) {
    if (reduce.matches) { Object.assign(view, target); place(); return; }
    fly = { from: { ...view }, to: target, start: performance.now() }; kick();
  }
  function zoomAt(f, sx, sy) {
    const k = Math.max(0.35, Math.min(4, view.k * f));
    view.x = sx - (sx - view.x) * (k / view.k); view.y = sy - (sy - view.y) * (k / view.k); view.k = k;
    place();
  }

  // Keep the links and labels over their stars.
  function place() {
    for (const n of nodes) {
      n.sx = n.x * view.k + view.x; n.sy = n.y * view.k + view.y;
      n.el.style.translate = `${n.sx}px ${n.sy}px`;
    }
    for (const c of constellations) {
      const half = (c.w ||= c.el.offsetWidth) / 2;   // keep the name on screen
      const lx = Math.max(half + 8, Math.min(W - half - 8, c.x * view.k + view.x));
      c.el.style.translate = `calc(${lx}px - 50%) calc(${c.top * view.k + view.y - 18}px - 100%)`;
    }
    if (hover) showTip(hover);
    if (reduce.matches) draw(performance.now());
  }

  function seed() {
    const n = Math.round(Math.min(420, Math.max(160, (W * H) / 3600)));
    bg = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.1 + 0.25, v: Math.random() * 4 + 1.5, ph: Math.random() * TAU, sp: Math.random() * 0.8 + 0.25, depth: Math.random() * 0.25 + 0.05 }));
  }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    constellations.forEach((c) => (c.w = 0));
    seed(); fit(false); draw(performance.now());
  }

  // ---------- drawing ----------
  let hover = null, matches = null, warp = null;
  const bornAt = performance.now();
  const dimmed = (n) => matches && !matches.has(n);

  function drawStar(n, t, boost = 1) {
    const x = n.sx, y = n.sy, isHover = hover === n;
    const z = Math.min(1.6, Math.max(0.7, view.k));
    const pulse = reduce.matches ? 1 : 1 + 0.08 * Math.sin(t * 1.3 + n.phase);
    const R = (3.5 + 7 * n.mag) * z * pulse * (isHover ? 1.35 : 1) * boost;
    const alpha = dimmed(n) ? 0.18 : 0.35 + 0.65 * n.mag;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 0, x, y, R * 3);
    g.addColorStop(0, rgba(n.rgb, 0.95 * alpha)); g.addColorStop(0.12, rgba(n.rgb, 0.55 * alpha));
    g.addColorStop(0.4, rgba(n.rgb, 0.12 * alpha)); g.addColorStop(1, rgba(n.rgb, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 3, 0, TAU); ctx.fill();
    if (n.mag > 0.6 || isHover) {   // only the brightest (newest) posts get diffraction spikes
      const L = R * (isHover ? 2.6 : 1.9);
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const sg = ctx.createLinearGradient(x - dx * L, y - dy * L, x + dx * L, y + dy * L);
        sg.addColorStop(0, rgba(n.rgb, 0)); sg.addColorStop(0.5, rgba(n.rgb, (isHover ? 0.75 : 0.45) * alpha)); sg.addColorStop(1, rgba(n.rgb, 0));
        ctx.strokeStyle = sg; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - dx * L, y - dy * L); ctx.lineTo(x + dx * L, y + dy * L); ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalAlpha = alpha; ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x, y, (1 + 1.6 * n.mag) * z * boost, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    if (isHover || (matches && matches.has(n))) {
      ctx.strokeStyle = rgba(n.rgb, isHover ? 0.5 : 0.35); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, R * 1.5 + 4, 0, TAU); ctx.stroke();
    }
  }

  // Lines draw themselves in, then pulses of light travel along them (as on the home sky).
  function drawFigure(t, nowT) {
    const elapsed = nowT - bornAt, GAP = 12, TAIL = 80, PERIOD = 7;
    ctx.save(); ctx.lineCap = "round";
    for (const f of figure) {
      const ax = f.a.sx, ay = f.a.sy, bx = f.b.sx, by = f.b.sy;
      const len = Math.hypot(bx - ax, by - ay); if (len < GAP * 3) continue;
      const ux = (bx - ax) / len, uy = (by - ay) / len;
      const sx = ax + ux * GAP, sy = ay + uy * GAP, ex = bx - ux * GAP, ey = by - uy * GAP, L = len - 2 * GAP;
      let p = reduce.matches ? 1 : Math.max(0, Math.min(1, (elapsed - 300 - f.k * 220) / 900));
      p = 1 - Math.pow(1 - p, 3); if (p <= 0) continue;
      const lit = hover && (hover === f.a || hover === f.b);
      const dim = matches && !(matches.has(f.a) && matches.has(f.b));
      ctx.strokeStyle = f.inside ? rgba(f.a.rgb, 1) : LINE;
      ctx.globalAlpha = dim ? 0.08 : lit ? 0.75 : f.inside ? 0.38 : 0.2;
      ctx.lineWidth = lit ? 1.5 : 1;
      ctx.setLineDash(f.inside ? [] : [3, 5]);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (ex - sx) * p, sy + (ey - sy) * p); ctx.stroke();
      ctx.setLineDash([]);
      if (reduce.matches || p < 1 || dim) continue;
      const cycle = (t + f.k * 1.9) / PERIOD, q = (cycle - Math.floor(cycle)) / 0.5;
      if (q > 1) continue;
      const h = Math.sin(f.k * 12.9898 + Math.floor(cycle) * 78.233) * 43758.5453, rev = h - Math.floor(h) < 0.5;
      const from = rev ? f.b : f.a, to = rev ? f.a : f.b, dir = rev ? -1 : 1, along = rev ? 1 - q : q, fade = Math.sin(Math.PI * q);
      const px = sx + (ex - sx) * along, py = sy + (ey - sy) * along, back = Math.min(TAIL, L * q);
      const tx = px - dir * ux * back, ty = py - dir * uy * back, col = mix(from.rgb, to.rgb, q);
      const g = ctx.createLinearGradient(tx, ty, px, py);
      g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.85 * fade));
      ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py); ctx.stroke();
      ctx.shadowColor = rgba(col, 0.9 * fade); ctx.shadowBlur = 8; ctx.fillStyle = rgba(col, fade);
      ctx.beginPath(); ctx.arc(px, py, 2, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function draw(nowT) {
    if (warp) return drawWarp(nowT);
    const t = nowT / 1000;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = STAR;
    for (const s of bg) {    // background stars shift a little with the pan, for depth
      const x = ((s.x + view.x * s.depth) % W + W) % W, y = ((s.y + view.y * s.depth) % H + H) % H;
      ctx.globalAlpha = (reduce.matches ? 0.75 : 0.4 + 0.6 * Math.abs(Math.sin(t * s.sp + s.ph))) * 0.7;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawFigure(t, nowT);
    for (const n of nodes) drawStar(n, t);
  }

  // ---------- warp into a post (the same effect as the home sky) ----------
  function startWarp(n) {
    warp = { n, cx: n.sx, cy: n.sy, start: performance.now(), pts: bg.map((b) => ({ x: b.x - n.sx, y: b.y - n.sy, z: W / 2, px: null })) };
    body.classList.add("warping"); hideTip(); kick();
  }
  function drawWarp(nowT) {
    const w = warp, p = Math.min(1, (nowT - w.start) / warpDur), dt = Math.min(0.05, (nowT - last) / 1000);
    ctx.fillStyle = BG; ctx.globalAlpha = 0.28; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    const speed = (W / 2) * (0.3 + 4 * p * p) * dt;
    ctx.strokeStyle = STAR; ctx.lineCap = "round"; ctx.globalAlpha = Math.min(1, 0.35 + p);
    for (const q of w.pts) {
      q.z -= speed;
      const respawn = () => { q.x = (Math.random() - 0.5) * W * 1.4; q.y = (Math.random() - 0.5) * H * 1.4; q.z = W / 2; q.px = null; };
      if (q.z <= 1) { respawn(); continue; }
      const k = (W / 2) / q.z, nx = q.x * k + w.cx, ny = q.y * k + w.cy;
      if (nx < -50 || nx > W + 50 || ny < -50 || ny > H + 50) { respawn(); continue; }
      if (q.px !== null) { ctx.lineWidth = Math.min(2.5, 0.6 + k * 0.4); ctx.beginPath(); ctx.moveTo(q.px, q.py); ctx.lineTo(nx, ny); ctx.stroke(); }
      q.px = nx; q.py = ny;
    }
    ctx.globalAlpha = 1;
    drawStar(w.n, nowT / 1000, 1 + 8 * p * p);
    if (p > 0.75) { ctx.fillStyle = rgba(w.n.rgb, ((p - 0.75) / 0.25) * 0.9); ctx.fillRect(0, 0, W, H); }
    if (p >= 1 && !w.done) {
      w.done = true;
      try { sessionStorage.setItem(ARRIVE_KEY, rgba(w.n.rgb, 0.9)); } catch (_) { /* ignore */ }
      location.href = w.n.el.href;
    }
  }

  // ---------- loop ----------
  let raf = 0, last = performance.now();
  const visible = () => !body.classList.contains("show-list");
  const shouldRun = () => !document.hidden && (warp ? !warp.done : (fly || (!reduce.matches && visible())));
  function frame(nowT) {
    raf = 0;
    const dt = Math.min(0.05, (nowT - last) / 1000); last = nowT;
    if (!reduce.matches && !warp) for (const s of bg) { s.x += s.v * dt; if (s.x > W + 2) { s.x = -2; s.y = Math.random() * H; } }
    if (fly) {
      const u = Math.min(1, (nowT - fly.start) / 600), e = 1 - Math.pow(1 - u, 3);
      for (const key of ["x", "y", "k"]) view[key] = fly.from[key] + (fly.to[key] - fly.from[key]) * e;
      place(); if (u >= 1) fly = null;
    }
    draw(nowT);
    if (shouldRun()) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && shouldRun()) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  // ---------- hover card ----------
  const tip = document.getElementById("sky-tip");
  function showTip(n) {
    tip.style.setProperty("--c", n.color);
    const where = n.c ? n.c.name : "loose star";
    const tags = n.p.tags.length ? " · " + n.p.tags.map((t) => "#" + t).join(" ") : "";
    tip.innerHTML = `<b>${esc(n.p.title)}</b><span>${fmtDate(n.p.date)} · ${esc(where)}${esc(tags)}</span>`;
    const r = tip.getBoundingClientRect();
    let x = n.sx + 18, y = n.sy - r.height / 2;
    if (x + r.width > W - 10) x = n.sx - 18 - r.width;
    y = Math.max(80, Math.min(H - r.height - 70, y));
    tip.style.translate = `${x}px ${y}px`; tip.classList.add("on");
  }
  function hideTip() { tip.classList.remove("on"); }

  for (const n of nodes) {
    const enter = () => { hover = n; showTip(n); if (reduce.matches) draw(performance.now()); };
    const leave = () => { if (hover === n) { hover = null; hideTip(); } if (reduce.matches) draw(performance.now()); };
    n.el.addEventListener("pointerenter", enter); n.el.addEventListener("pointerleave", leave);
    n.el.addEventListener("focus", enter); n.el.addEventListener("blur", leave);
    n.el.addEventListener("click", (e) => {
      if (reduce.matches) return;                // reduced motion: plain navigation, no warp
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (!warp) startWarp(n);
    });
  }

  // ---------- pan with drag, zoom with wheel, pinch or buttons ----------
  const pointers = new Map();
  let pinch = null;
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cv.classList.add("is-panning"); fly = null;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; }
  });
  cv.addEventListener("pointermove", (e) => {
    const prev = pointers.get(e.pointerId); if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY }; pointers.set(e.pointerId, cur);
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch.d = d;
    } else if (pointers.size === 1) { view.x += cur.x - prev.x; view.y += cur.y - prev.y; place(); }
  });
  const endPointer = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (!pointers.size) cv.classList.remove("is-panning"); };
  cv.addEventListener("pointerup", endPointer); cv.addEventListener("pointercancel", endPointer);
  addEventListener("wheel", (e) => {
    if (!visible() || e.target.closest(".skybar")) return;
    e.preventDefault(); fly = null; zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }, { passive: false });
  for (const b of document.querySelectorAll("[data-zoom]")) {
    b.addEventListener("click", () => {
      const z = b.dataset.zoom;
      if (z === "fit") fit(true); else zoomAt(z === "in" ? 1.3 : 1 / 1.3, W / 2, H / 2);
    });
  }

  // ---------- find ----------
  const q = document.getElementById("sky-find"), count = document.getElementById("sky-count");
  function runQuery() {
    const query = q.value.trim().toLowerCase().replace(/^#/, "");
    if (!query) { matches = null; count.textContent = ""; body.classList.remove("has-query"); }
    else {
      matches = new Set(nodes.filter((n) => n.p.title.toLowerCase().includes(query) ||
        n.p.tags.some((t) => t.toLowerCase().startsWith(query))));
      count.textContent = `${matches.size} found`; body.classList.add("has-query");
    }
    if (reduce.matches) draw(performance.now());
  }
  if (q) {
    q.addEventListener("input", runQuery);
    q.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { q.value = ""; runQuery(); q.blur(); e.preventDefault(); e.stopPropagation(); }
      if (e.key === "Enter" && matches && matches.size) {
        if (!visible()) setList(false, true);
        const ms = [...matches], xs = ms.map((n) => n.x), ys = ms.map((n) => n.y);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
        const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
        const k = Math.max(0.6, Math.min(2, (W - 200) / (w || 1), (H - 240) / (h || 1)));
        flyTo({ k, x: W / 2 - cx * k, y: H / 2 + 20 - cy * k });
        setTimeout(() => ms[0].el.focus(), reduce.matches ? 0 : 620);
      }
    });
  }

  // ---------- keyboard: / finds, Esc closes the list or goes back to the sky ----------
  const back = document.querySelector("[data-hud-back]");
  addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.target === q || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "/" && q) { e.preventDefault(); q.focus(); }
    else if (e.key === "Escape") {
      if (!visible()) setList(false, true);
      else if (back) location.href = back.href;
    }
  });
  if (listBtn) listBtn.addEventListener("click", () => { hideTip(); kick(); draw(performance.now()); });

  // Coming back with the browser's Back button can restore this page mid-warp: reset it.
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    warp = null; hover = null; hideTip();
    body.classList.remove("warping");
    draw(performance.now()); kick();
  });

  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", kick);
  reduce.addEventListener("change", () => { draw(performance.now()); kick(); });
  resize(); kick();
  if (document.fonts) document.fonts.ready.then(() => { constellations.forEach((c) => (c.w = 0)); place(); });
})();
