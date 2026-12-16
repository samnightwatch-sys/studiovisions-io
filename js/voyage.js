/* =====================================================================
   STUDIO VISIONS v10 — LE VOYAGE
   Version légère d'Odyssée dans le poste de pilotage : on voyage en vaisseau
   à l'intérieur du Book. Les visuels flottent dans l'espace, groupés par série.
   Trois gestes : glisser pour tourner, molette ou pincement pour avancer,
   toucher un visuel pour s'en approcher. Rien d'autre que le voyage,
   l'Oracle et le contact.
   ===================================================================== */
(function () {
  "use strict";
  const S = window.SV, B = window.SV_BOOK, FX = window.FX, Tx = S.voyage;
  const { Sfx, decode, RM, store } = FX;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const touch = matchMedia("(hover: none)").matches;

  /* ---------------------------------------------------------------- le monde */
  const R = 24, SIZE = 5.2, NEAR = .7;
  const LIVE = B.items.filter(i => i.on);
  const SER = B.series.map(s => ({ id: s.id, name: s.name, items: LIVE.filter(i => i.s === s.id) })).filter(s => s.items.length);
  const ITEMS = [];
  SER.forEach((s, j) => {
    const th = j / SER.length * Math.PI * 2, y0 = Math.sin(j * 1.7) * 5;
    s.dir = [Math.sin(th), 0, Math.cos(th)];
    s.yaw = th;
    s.c = [s.dir[0] * R, y0, s.dir[2] * R];
    const right = [Math.cos(th), 0, -Math.sin(th)];
    s.items.forEach((it, n) => {
      /* spirale serrée dans le plan qui nous fait face, avec un peu de profondeur */
      const rr = n === 0 ? 0 : 6.6 * Math.sqrt(n + .1), an = n * 2.39996 + j;
      const ox = Math.cos(an) * rr * 1.3, oy = Math.sin(an) * rr * .62, oz = n ? 2.2 + (n % 3) * 1.7 : 0;
      ITEMS.push({ it, ser: j, n,
        p: [s.c[0] + right[0] * ox + s.dir[0] * oz, s.c[1] + oy, s.c[2] + right[2] * ox + s.dir[2] * oz],
        s: SIZE * (n === 0 ? 1.15 : 1), ar: it.ar || 1, el: null, sx: 0, sy: 0, px: 0, z: 0, vis: false, hi: false });
    });
    s.first = ITEMS.length - s.items.length;
  });
  const N = ITEMS.length;
  const COLORS = [["nb", "#d9dde3"], ["rouge", "#e5392b"], ["orange", "#f0902a"], ["vert", "#4fb86a"], ["bleu", "#3f8ef0"], ["rose", "#d85fb4"]]
    .filter(c => LIVE.some(i => i.c.includes(c[0])));
  const STARS = [];
  for (let i = 0; i < 520; i++) {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, r = 12 + Math.cbrt(Math.random()) * 85, q = Math.sqrt(1 - u * u);
    STARS.push({ p: [q * Math.cos(t) * r, u * r * .6, q * Math.sin(t) * r], b: .25 + Math.random() * .75, sx: 0, sy: 0, ok: false });
  }

  /* ---------------------------------------------------------------- état */
  let root = null, sky = null, g = null, space = null, tip = null, built = false, running = false, raf = 0, last = 0;
  let W = 0, H = 0, dpr = 1, F = 600;
  const cam = { x: 0, y: 0, z: 0, a: 0, b: 0 };
  const tg = { x: 0, y: 0, z: 0, a: 0, b: 0, dolly: 0 };
  let focus = -1, fSer = null, fCol = null, auto = 0, speed = 0, hover = -1, moved = false, hinted = false, big = false, contactOpen = false;
  let idle = 0, offX = 0, offY = 0;          /* le visuel choisi se décale pour laisser la place à sa fiche */

  const match = m => (!fSer || SER[m.ser].id === fSer) && (!fCol || m.it.c.includes(fCol));
  const order = () => ITEMS.map((m, i) => i).filter(i => match(ITEMS[i]));
  function fwd(a, b) { return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; }

  /* ---------------------------------------------------------------- montage */
  function build() {
    built = true;
    root = $("#voyage");
    const L = S.liaison;
    root.innerHTML =
      '<canvas id="vySky" aria-hidden="true"></canvas>' +
      '<div class="vy-space" id="vySpace" aria-label="' + esc(Tx.spaceLabel) + '"></div>' +
      '<div class="vy-labels" id="vyLabels" aria-hidden="true">' + SER.map((s, j) => '<button type="button" class="vy-lab" tabindex="-1" data-s="' + j + '"><b>' + esc(s.name) + "</b><i>" + pad(s.items.length) + "</i></button>").join("") + "</div>" +
      '<div class="vy-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<header class="vy-top">' +
        '<a class="vy-brand" href="#" aria-label="' + esc(Tx.home) + '">Studio Visions<sup>®</sup></a>' +
        '<p class="vy-read" aria-hidden="true"><span id="vyHdg">CAP 000°</span><span>' + pad(N) + " " + esc(Tx.visuals) + "</span><span>" + pad(SER.length) + " " + esc(Tx.seriesWord) + "</span></p>" +
        '<nav class="vy-nav">' +
          '<button type="button" class="hud-btn" id="vyAuto" aria-pressed="false">' + esc(Tx.auto) + "</button>" +
          '<button type="button" class="hud-btn" id="vyFull">' + esc(Tx.full) + "</button>" +
          '<button type="button" class="hud-btn" id="vyContact">' + esc(Tx.contact) + "</button>" +
          '<a class="btn-oracle" data-oracle href="' + esc(S.oracleUrl) + '"><i></i>' + esc(Tx.oracle) + "</a>" +
        "</nav></header>" +
      '<button type="button" class="vy-arrow l" id="vyPrev" aria-label="' + esc(Tx.prev) + '" hidden>‹</button>' +
      '<button type="button" class="vy-arrow r" id="vyNext" aria-label="' + esc(Tx.next) + '" hidden>›</button>' +
      '<aside class="vy-panel" id="vyPanel" aria-live="polite" hidden></aside>' +
      '<p class="vy-hint" id="vyHint" aria-hidden="true">' + (touch ? Tx.hintTouch : Tx.hint).map(h => "<span><b>" + esc(h[0]) + "</b> " + esc(h[1]) + "</span>").join("") + "</p>" +
      '<footer class="vy-bot"><nav class="vy-rail" aria-label="' + esc(Tx.filters) + '">' +
        '<button type="button" class="vy-chip on" data-ser="">' + esc(Tx.all) + "<i>" + pad(N) + "</i></button>" +
        SER.map(s => '<button type="button" class="vy-chip" data-ser="' + s.id + '">' + esc(s.name) + "<i>" + pad(s.items.length) + "</i></button>").join("") +
        '<span class="vy-sep" aria-hidden="true"></span>' +
        COLORS.map(c => '<button type="button" class="vy-dot" data-col="' + c[0] + '" style="--c:' + c[1] + '" aria-pressed="false" aria-label="' + esc(Tx.colors[c[0]]) + '" title="' + esc(Tx.colors[c[0]]) + '"></button>').join("") +
      '</nav><p class="vy-sign">' + esc(Tx.sign) + "</p></footer>" +
      '<div class="vy-tip" id="vyTip" aria-hidden="true"></div>' +
      '<div class="vy-big" id="vyBig" role="dialog" aria-modal="true" aria-label="' + esc(Tx.bigLabel) + '" hidden><img alt=""><button type="button" class="hud-btn">' + esc(Tx.close) + " <kbd>ÉCHAP</kbd></button></div>" +
      '<div class="vy-contact" id="vyCt" role="dialog" aria-modal="true" aria-labelledby="vyCtT" hidden><div class="vy-ct-in">' +
        '<button type="button" class="hud-btn vy-ct-x">' + esc(Tx.close) + " <kbd>ÉCHAP</kbd></button>" +
        '<p class="vy-k">' + esc(S.contact.kicker) + "</p>" +
        '<h2 id="vyCtT">' + esc(S.contact.title) + "</h2>" +
        '<p class="vy-ct-t">' + esc(S.contact.text) + "</p>" +
        '<form class="vy-form" novalidate>' +
          '<div class="fld"><label for="vy_name">' + esc(S.contact.name) + '</label><input id="vy_name" name="name" type="text" autocomplete="name"></div>' +
          '<div class="fld"><label for="vy_email">' + esc(S.contact.email) + '</label><input id="vy_email" name="email" type="email" autocomplete="email"></div>' +
          '<div class="fld full"><label for="vy_what">' + esc(S.contact.what) + '</label><textarea id="vy_what" name="what" rows="4"></textarea></div>' +
          '<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<div class="vy-ct-a"><button class="btn solid" type="submit">' + esc(S.contact.send) + '</button><a class="btn-oracle" data-oracle href="' + esc(S.oracleUrl) + '"><i></i>' + esc(S.contact.oracle) + "</a></div>" +
          '<p class="fstat" role="status"></p></form>' +
        '<p class="vy-direct"><span>' + esc(S.contact.direct) + '</span><a href="mailto:' + esc(L.email) + '">' + esc(L.email) + '</a><a href="tel:' + esc(L.phoneHref) + '">' + esc(L.phone) + "</a><em>" + esc(L.place) + "</em></p>" +
      "</div></div>";
    sky = $("#vySky"); g = sky.getContext("2d"); space = $("#vySpace"); tip = $("#vyTip");
    ITEMS.forEach((m, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "vy-it"; b.dataset.i = i; b.tabIndex = -1;
      b.setAttribute("aria-label", m.it.t + " — " + SER[m.ser].name);
      b.style.width = Math.round(200 * m.ar) + "px";
      b.innerHTML = '<img src="' + B.dir + "s/" + m.it.k + '.jpg" alt="" draggable="false" decoding="async">';
      space.appendChild(b); m.el = b;
    });
    SER.forEach((s, j) => { s.lab = $('.vy-lab[data-s="' + j + '"]', root); });
    bind();
  }

  /* ---------------------------------------------------------------- gestes */
  function bind() {
    const pts = new Map(); let drag = null, pinch = 0;
    const stopAuto = () => { if (auto) setAuto(false); };
    const acted = () => { idle = 0; if (!hinted) { hinted = true; $("#vyHint").classList.add("off"); } };
    root.addEventListener("pointerdown", e => {
      if (e.target.closest(".vy-top,.vy-bot,.vy-panel,.vy-arrow,.vy-big,.vy-contact")) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY, a: tg.a, b: tg.b, t: e.target.closest(".vy-it,.vy-lab") }; moved = false; }
      else if (pts.size === 2) { const p = [...pts.values()]; pinch = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); drag = null; moved = true; }
    });
    root.addEventListener("pointermove", e => {
      if (!pts.has(e.pointerId)) { if (!touch) hoverAt(e.target.closest(".vy-it")); return; }
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const p = [...pts.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
        if (pinch) { tg.dolly = clamp(tg.dolly + (d - pinch) * .06, 0, R - 9); if (focus >= 0) toMap(true); }
        pinch = d; acted(); stopAuto(); return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) { moved = true; root.classList.add("drag"); stopAuto(); hoverAt(null); }
      const k = 1.9 / F;
      tg.a = drag.a - dx * k; tg.b = clamp(drag.b + dy * k, -.55, .55);
      acted();
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId); pinch = 0; root.classList.remove("drag");
      if (drag && !moved && drag.t) {
        acted(); stopAuto();
        if (drag.t.classList.contains("vy-lab")) toSeries(+drag.t.dataset.s);
        else { const i = +drag.t.dataset.i; if (i === focus) openBig(); else toItem(i); }
      }
      drag = null;
    };
    root.addEventListener("pointerup", up); root.addEventListener("pointercancel", up);
    root.addEventListener("pointerleave", () => hoverAt(null));
    let wLock = 0;
    root.addEventListener("wheel", e => {
      if (e.target.closest(".vy-rail,.vy-contact,.vy-panel")) return;
      e.preventDefault(); acted(); stopAuto();
      const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (focus >= 0) {                                   /* devant un visuel : un cran = le visuel suivant */
        const now = performance.now();
        if (Math.abs(dy) > 8 && now > wLock) { wLock = now + 520; step(dy > 0 ? 1 : -1); }
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) tg.a += e.deltaX * .0016;
      else tg.dolly = clamp(tg.dolly - e.deltaY * .022, 0, R - 9);
    }, { passive: false });
    $(".vy-rail", root).addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.currentTarget.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    $(".vy-rail", root).addEventListener("click", e => {
      const c = e.target.closest(".vy-chip"), d = e.target.closest(".vy-dot");
      if (c) { setSeries(c.dataset.ser || null); Sfx.ok(); }
      else if (d) { fCol = fCol === d.dataset.col ? null : d.dataset.col; paintFilters(); Sfx.ok(); if (focus >= 0 && !match(ITEMS[focus])) toMap(true); }
      acted(); stopAuto();
    });
    $("#vyPrev").addEventListener("click", () => { stopAuto(); step(-1); });
    $("#vyNext").addEventListener("click", () => { stopAuto(); step(1); });
    $("#vyAuto").addEventListener("click", () => setAuto(!auto));
    $("#vyFull").addEventListener("click", fullscreen);
    $("#vyContact").addEventListener("click", () => { location.hash = "#liaison"; });
    $("#vyPanel").addEventListener("click", e => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      if (a.dataset.a === "big") openBig(); else if (a.dataset.a === "map") { Sfx.back(); toMap(); } else if (a.dataset.a === "ser") { setSeries(SER[ITEMS[focus].ser].id); Sfx.ok(); }
    });
    $("#vyBig").addEventListener("click", closeBig);
    const ct = $("#vyCt");
    ct.addEventListener("click", e => { if (e.target === ct || e.target.closest(".vy-ct-x")) { Sfx.back(); location.hash = "#vol"; } });
    const form = $("form", ct), stat = $(".fstat", ct), C = S.contact;
    const msg = (m, c) => { stat.className = "fstat " + (c || ""); stat.textContent = m; };
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email.trim()) || !d.what.trim()) { msg(C.invalid, "err"); Sfx.err(); return; }
      msg(C.sending, "busy"); Sfx.select();
      const seen = focus >= 0 ? "\n\nVisuel regardé : " + ITEMS[focus].it.t : "";
      const brief = "MESSAGE — poste de pilotage Studio Visions\n\n" + d.what.trim() + seen;
      const payload = { from: d.email.trim(), phone: "", note: d.name.trim(), brief, subject: "Contact site — " + d.name.trim(), total: "à chiffrer", page: location.href, hp: d.hp, session: { who: d.name.trim(), code: "" } };
      try {
        const r = await fetch("send.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const j = await r.json();
        if (!j.ok) throw new Error(j.msg);
        msg(C.ok, "ok"); form.reset(); Sfx.done();
      } catch (err) {
        msg(C.fallback, "err");
        location.href = "mailto:" + S.liaison.email + "?subject=" + encodeURIComponent(payload.subject) + "&body=" + encodeURIComponent(brief + "\n\n" + d.email);
      }
    });
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", () => { if (document.hidden) cancelAnimationFrame(raf); else if (running) { last = 0; raf = requestAnimationFrame(loop); } });
    document.addEventListener("fullscreenchange", () => { $("#vyFull").textContent = document.fullscreenElement ? Tx.fullOff : Tx.full; });
  }
  function hoverAt(el) {
    const i = el ? +el.dataset.i : -1;
    if (i === hover) return;
    hover = i;
    if (i >= 0 && i !== focus && match(ITEMS[i])) { tip.innerHTML = "<b>" + esc(ITEMS[i].it.t) + "</b>" + esc(SER[ITEMS[i].ser].name); tip.classList.add("on"); Sfx.move(); }
    else tip.classList.remove("on");
  }
  function fullscreen() {
    const d = document;
    try { if (d.fullscreenElement) d.exitFullscreen(); else { const p = d.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } } catch (e) {}
    Sfx.sw();
  }

  /* ---------------------------------------------------------------- navigation */
  function toItem(i, quiet) {
    const m = ITEMS[i]; if (!m) return;
    if (!match(m)) { fSer = null; fCol = null; paintFilters(); }
    focus = i; hover = -1; tip.classList.remove("on");
    const s = SER[m.ser], px = Math.min(H * (H < 520 ? .56 : W < 860 ? .4 : .58), W * (W < 860 ? .86 : .52) / m.ar), dist = m.s * F / px;
    /* on se place devant le visuel, dos au centre : ses voisins de série restent autour */
    tg.x = m.p[0] - s.dir[0] * dist; tg.y = m.p[1]; tg.z = m.p[2] - s.dir[2] * dist;
    tg.a = near(s.yaw, tg.a); tg.b = 0; tg.dolly = 0;
    const im = $("img", m.el);
    if (!im.dataset.hd) { im.dataset.hd = "1"; const hd = new Image(); hd.onload = () => { im.src = hd.src; }; hd.src = B.dir + m.it.k + ".jpg"; }
    paintPanel();
    if (!quiet) { Sfx.select(); if (!RM) Sfx.warp(.5); Sfx.whoosh("thud", { gain: .4, delay: .36 }); }
    document.title = m.it.t + " — Studio Visions";
  }
  function toSeries(j) {
    const s = SER[j];
    focus = -1; paintPanel();
    tg.a = near(s.yaw, tg.a); tg.b = clamp(Math.atan2(s.c[1], R) * .8, -.3, .3); tg.dolly = R - (W < 720 ? 21 : 15) - Math.sqrt(s.items.length) * 1.6;
    tg.x = tg.y = tg.z = 0;
    Sfx.select(); if (!RM) Sfx.warp(.45);
  }
  function toMap(quiet) {
    if (focus < 0 && !tg.dolly) return;
    const was = focus;
    focus = -1; paintPanel();
    tg.x = tg.y = tg.z = 0; tg.dolly = 0; tg.b = 0;
    if (was >= 0) tg.a = near(SER[ITEMS[was].ser].yaw, tg.a);
    if (!quiet) Sfx.whoosh("fast", { gain: .26 });
    document.title = "Le voyage — Studio Visions";
  }
  const near = (to, from) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + d; };
  function step(d) {
    const o = order(); if (!o.length) return;
    let k = o.indexOf(focus);
    if (k < 0) {                                          /* depuis la carte : le visuel le plus proche du centre de l'écran */
      let best = -1, bd = 1e9;
      o.forEach(i => { const m = ITEMS[i]; if (!m.vis) return; const q = Math.hypot(m.sx - W / 2, m.sy - H / 2); if (q < bd) { bd = q; best = i; } });
      toItem(best >= 0 ? best : o[0]); return;
    }
    toItem(o[(k + d + o.length) % o.length]);
  }
  function setSeries(id) {
    fSer = id; paintFilters();
    if (!id) { if (focus >= 0 && !match(ITEMS[focus])) toMap(true); return; }
    const j = SER.findIndex(s => s.id === id);
    if (focus >= 0 && ITEMS[focus].ser === j) return;
    toSeries(j);
  }
  function setAuto(v) {
    auto = v ? performance.now() : 0;
    const b = $("#vyAuto"); b.setAttribute("aria-pressed", !!v); b.classList.toggle("on", !!v);
    Sfx.sw();
    if (v && focus < 0) step(1);
  }
  function paintFilters() {
    $$(".vy-chip", root).forEach(c => c.classList.toggle("on", (c.dataset.ser || null) === fSer));
    $$(".vy-dot", root).forEach(d => d.setAttribute("aria-pressed", d.dataset.col === fCol));
    const on = $(".vy-chip.on", root); if (on) on.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function paintPanel() {
    const P = $("#vyPanel"), on = focus >= 0;
    root.classList.toggle("focus", on);
    $("#vyPrev").hidden = $("#vyNext").hidden = !on;
    ITEMS.forEach((m, i) => m.el.classList.toggle("cur", i === focus));
    if (!on) { P.hidden = true; return; }
    const m = ITEMS[focus], s = SER[m.ser], o = order(), k = o.indexOf(focus);
    P.innerHTML =
      '<p class="vy-k"><button type="button" data-a="ser">' + esc(s.name) + "</button><span>" + pad(k + 1) + " / " + pad(o.length) + "</span></p>" +
      "<h2>" + esc(m.it.t) + "</h2>" +
      '<p class="vy-tags">' + m.it.tags.map(esc).join(" · ") + "</p>" +
      '<div class="vy-acts"><a class="btn-oracle" data-oracle href="' + esc(S.oracleUrl) + '"><i></i>' + esc(Tx.same) + "</a>" +
        '<button type="button" class="btn" data-a="big">' + esc(Tx.big) + '</button><button type="button" class="btn" data-a="map">' + esc(Tx.map) + " <kbd>ÉCHAP</kbd></button></div>";
    P.hidden = false;
    P.classList.remove("in"); void P.offsetWidth; P.classList.add("in");
    decode($("h2", P));
  }
  function openBig() {
    if (focus < 0) return;
    const m = ITEMS[focus], el = $("#vyBig");
    $("img", el).src = B.dir + m.it.k + ".jpg"; $("img", el).alt = m.it.t;
    el.hidden = false; big = true; Sfx.whoosh("switch", { gain: .36 });
    $("button", el).focus({ preventScroll: true });
  }
  function closeBig() { if (!big) return; big = false; $("#vyBig").hidden = true; Sfx.back(); }
  function contact(v) {
    if (!built) return;
    contactOpen = v; const el = $("#vyCt");
    el.hidden = !v; root.classList.toggle("ct", v);
    if (v) { el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); Sfx.whoosh("air", { gain: .22 }); setTimeout(() => { const f = $("#vy_name"); f && f.focus({ preventScroll: true }); }, 60); }
  }

  /* ---------------------------------------------------------------- image par image */
  function size() {
    if (!running) return;
    W = root.clientWidth; H = root.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    sky.width = Math.round(W * dpr); sky.height = Math.round(H * dpr);
    F = Math.max(H * .82, W * .5);
    if (focus >= 0) toItem(focus, true);
  }
  function loop(t) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
    /* pilote automatique : un visuel toutes les sept secondes */
    if (auto && t - auto > 7000) { auto = t; step(1); }
    /* au repos sur la carte, le vaisseau dérive doucement */
    idle += dt;
    if (focus < 0 && !contactOpen && !big && idle > 4 && !RM) tg.a += dt * .025;
    const wantX = focus >= 0 ? tg.x : 0, wantY = focus >= 0 ? tg.y : 0, wantZ = focus >= 0 ? tg.z : 0;
    let gx = wantX, gy = wantY, gz = wantZ;
    if (focus < 0 && tg.dolly) { const f = fwd(tg.a, tg.b); gx = f[0] * tg.dolly; gy = f[1] * tg.dolly; gz = f[2] * tg.dolly; }
    const k = RM ? 1 : 1 - Math.exp(-dt * 3.4), ka = RM ? 1 : 1 - Math.exp(-dt * 5);
    const ox = cam.x, oy = cam.y, oz = cam.z, oa = cam.a;
    cam.x += (gx - cam.x) * k; cam.y += (gy - cam.y) * k; cam.z += (gz - cam.z) * k;
    cam.a += (tg.a - cam.a) * ka; cam.b += (tg.b - cam.b) * ka;
    const wx = focus >= 0 && W >= 860 && H >= 520 ? W * .09 : focus >= 0 && H < 520 ? W * .16 : 0, wy = focus >= 0 && W < 860 && H >= 520 ? -H * .085 : focus >= 0 ? -H * .02 : 0;
    offX += (wx - offX) * k; offY += (wy - offY) * k;
    speed = Math.hypot(cam.x - ox, cam.y - oy, cam.z - oz) / dt;
    const turn = Math.abs(cam.a - oa) / dt;
    draw(speed, turn);
  }
  function project(p, out) {
    const dx = p[0] - cam.x, dy = p[1] - cam.y, dz = p[2] - cam.z;
    const ca = Math.cos(cam.a), sa = Math.sin(cam.a), cb = Math.cos(cam.b), sb = Math.sin(cam.b);
    const x1 = dx * ca - dz * sa, z1 = dx * sa + dz * ca;
    const y2 = dy * cb - z1 * sb, z2 = dy * sb + z1 * cb;
    out.z = z2;
    if (z2 < NEAR) return false;
    out.sx = W / 2 + offX + x1 / z2 * F; out.sy = H / 2 + offY - y2 / z2 * F; out.k = F / z2;
    return true;
  }
  const tmp = { sx: 0, sy: 0, z: 0, k: 0 };
  function draw(sp, turn) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    /* étoiles : des points au repos, des traits dès qu'on avance */
    const streak = clamp(sp / 26, 0, 1);
    g.lineWidth = 1;
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i], had = s.ok, px = s.sx, py = s.sy;
      s.ok = project(s.p, tmp);
      if (!s.ok) continue;
      s.sx = tmp.sx; s.sy = tmp.sy;
      if (tmp.sx < -20 || tmp.sx > W + 20 || tmp.sy < -20 || tmp.sy > H + 20) continue;
      const a = s.b * clamp(1.4 - tmp.z / 90, .12, 1);
      if (streak > .04 && had && Math.hypot(tmp.sx - px, tmp.sy - py) < 220) {
        g.strokeStyle = "rgba(234,242,255," + (a * (.35 + streak * .55)).toFixed(3) + ")";
        g.beginPath(); g.moveTo(px + (px - tmp.sx) * streak * 1.5, py + (py - tmp.sy) * streak * 1.5); g.lineTo(tmp.sx, tmp.sy); g.stroke();
      } else {
        g.fillStyle = "rgba(234,242,255," + (a * .8).toFixed(3) + ")";
        const r = tmp.z < 30 ? 1.6 : 1.1; g.fillRect(tmp.sx, tmp.sy, r, r);
      }
    }
    /* l'orbite des séries : un cercle fin qui donne l'échelle du voyage */
    g.strokeStyle = "rgba(234,242,255,.1)"; g.beginPath();
    let pen = false;
    for (let q = 0; q <= 96; q++) {
      const an = q / 96 * Math.PI * 2;
      if (project([Math.sin(an) * R, -SIZE * 1.6, Math.cos(an) * R], tmp)) { if (pen) g.lineTo(tmp.sx, tmp.sy); else g.moveTo(tmp.sx, tmp.sy); pen = true; } else pen = false;
    }
    g.stroke();
    /* visuels */
    const ord = [];
    for (let i = 0; i < N; i++) {
      const m = ITEMS[i];
      m.vis = project(m.p, tmp) && tmp.sx > -W * .6 && tmp.sx < W * 1.6;
      if (!m.vis) { if (!m.hid) { m.hid = true; m.el.style.display = "none"; } continue;
      }
      m.sx = tmp.sx; m.sy = tmp.sy; m.z = tmp.z; m.px = m.s * tmp.k;
      ord.push(i);
    }
    ord.sort((a, b) => ITEMS[b].z - ITEMS[a].z);
    for (let r = 0; r < ord.length; r++) {
      const i = ord[r], m = ITEMS[i], st = m.el.style, sc = m.px / 200, ok = match(m);
      if (m.hid) { m.hid = false; st.display = ""; }
      let op = clamp(1.25 - m.z / (R * 1.9), .16, 1);
      if (m.z < 2.2) op *= clamp((m.z - NEAR) / 1.5, 0, 1);          /* on traverse : le visuel s'efface au lieu de heurter l'écran */
      if (!ok) op *= .1;
      else if (focus >= 0 && i !== focus) op *= ITEMS[focus].ser === m.ser ? .78 : .3;
      st.transform = "translate3d(" + (m.sx - 100 * m.ar * sc).toFixed(1) + "px," + (m.sy - 100 * sc).toFixed(1) + "px,0) scale(" + sc.toFixed(4) + ")";
      st.opacity = op.toFixed(2); st.zIndex = r + 1;
      st.pointerEvents = ok && op > .12 ? "" : "none";
    }
    /* fils : le visuel choisi et ceux de sa série, comme dans Odyssée */
    if (focus >= 0 && ITEMS[focus].vis) {
      const c = ITEMS[focus];
      g.strokeStyle = "rgba(234,242,255,.2)"; g.setLineDash([2, 5]); g.beginPath();
      for (let i = SER[c.ser].first, e = i + SER[c.ser].items.length; i < e; i++) {
        const m = ITEMS[i]; if (i === focus || !m.vis) continue;
        g.moveTo(c.sx, c.sy); g.lineTo(m.sx, m.sy);
      }
      g.stroke(); g.setLineDash([]);
    }
    /* noms des séries, sur la carte */
    for (let j = 0; j < SER.length; j++) {
      const s = SER[j], el = s.lab;
      const ok = focus < 0 && project([s.c[0], s.c[1] + SIZE * 1.15 + Math.sqrt(s.items.length) * 1.5, s.c[2]], tmp) && tmp.z > 9 && (!fSer || s.id === fSer);
      if (!ok) { if (!el.hidden) el.hidden = true; continue; }
      if (el.hidden) el.hidden = false;
      el.style.transform = "translate3d(" + tmp.sx.toFixed(1) + "px," + tmp.sy.toFixed(1) + "px,0) translate(-50%,-100%)";
      el.style.opacity = clamp(1.5 - Math.abs(tmp.sx - W / 2) / (W * .55), .25, 1).toFixed(2);
    }
    if (hover >= 0 && ITEMS[hover].vis) { const m = ITEMS[hover]; tip.style.transform = "translate3d(" + m.sx.toFixed(1) + "px," + (m.sy + m.px / 2 + 12).toFixed(1) + "px,0) translateX(-50%)"; }
    const hd = ((cam.a * 180 / Math.PI) % 360 + 360) % 360;
    const h = $("#vyHdg"); const txt = "CAP " + String(Math.round(hd) % 360).padStart(3, "0") + "°"; if (h.textContent !== txt) h.textContent = txt;
    root.classList.toggle("warp", sp > 9);
    Sfx.humSet && Sfx.humSet(clamp(sp / 40 + turn * .3, 0, 1) || 0, 0);
  }

  /* ---------------------------------------------------------------- interface publique */
  const Voyage = {
    get count() { return N; },
    open(opt) {
      if (!built) build();
      running = true; last = 0; size();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
      const k = opt && opt.focus ? ITEMS.findIndex(m => m.it.k === opt.focus) : -1;
      if (k >= 0) toItem(k, true);
      contact(!!(opt && opt.contact));
      if (!hinted && store.get("sv10.hint") === "1") { hinted = true; $("#vyHint").classList.add("off"); }
      store.set("sv10.hint", "1");
      if (focus < 0) document.title = "Le voyage — Studio Visions";
    },
    close() { running = false; cancelAnimationFrame(raf); if (auto) { auto = 0; const b = $("#vyAuto"); if (b) { b.setAttribute("aria-pressed", "false"); b.classList.remove("on"); } } if (big) { big = false; $("#vyBig").hidden = true; } },
    key(e) {
      const k = e.key, tgEl = e.target;
      if (tgEl && /^(INPUT|TEXTAREA|SELECT)$/.test(tgEl.tagName)) { if (k === "Escape" && contactOpen) { e.preventDefault(); location.hash = "#vol"; return true; } return false; }
      if (k === "Escape") {
        e.preventDefault();
        if (big) closeBig(); else if (contactOpen) { Sfx.back(); location.hash = "#vol"; } else if (focus >= 0 || tg.dolly) { Sfx.back(); toMap(); } else { Sfx.back(); location.hash = "#"; }
        return true;
      }
      if (contactOpen || big) return false;
      if (auto && /^(Arrow|Enter| )/.test(k)) setAuto(false);
      if (k === "ArrowRight" || k === "ArrowLeft") {
        e.preventDefault(); idle = 0;
        if (focus >= 0) step(k === "ArrowRight" ? 1 : -1); else { tg.a += (k === "ArrowRight" ? 1 : -1) * Math.PI * 2 / SER.length; Sfx.turn(); }
        return true;
      }
      if (k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); idle = 0; if (focus >= 0) { if (k === "ArrowDown") { Sfx.back(); toMap(); } } else tg.dolly = clamp(tg.dolly + (k === "ArrowUp" ? 5 : -5), 0, R - 9); return true; }
      if ((k === "Enter" || k === " ") && !(tgEl && /^(A|BUTTON)$/.test(tgEl.tagName) && !tgEl.classList.contains("vy-it"))) { e.preventDefault(); if (focus >= 0) openBig(); else step(1); return true; }
      const c = k.toLowerCase();
      if (c === "p") { setAuto(!auto); return true; }
      if (c === "f") { fullscreen(); return true; }
      if (c === "c") { location.hash = "#liaison"; return true; }
      return false;
    }
  };
  window.Voyage = Voyage;
})();
