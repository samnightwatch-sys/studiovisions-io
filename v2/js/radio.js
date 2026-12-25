/* =====================================================================
   RADIO NIGHTWATCH FORCES : un bandeau d'écoute, comme l'autoradio d'un jeu.
   Elle démarre avec le son du site, on change de morceau, on la coupe. Le choix est gardé sur l'appareil.
   Morceaux et textes : S.radio dans v10.js. Morceaux de Sam : dossier « 3 Radio ».
   ===================================================================== */
(function () {
  "use strict";
  const S = window.SV, R = S.radio, el = document.getElementById("radio"), { Sfx, store, RM } = window.FX;
  const visite = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };      /* radio coupée : pour cette visite seulement */
  const au = new Audio(); au.preload = "none"; au.volume = 0;
  let i = Math.min(R.tracks.length - 1, Math.max(0, +(store.get("sv10.track") || 0))), want = visite.get("sv10.radio") !== "0", scr = "", son = false, ctx = null, an = null, data = null, fade = 0, lv = 0, tour = 0;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const [OFF, ON, PREV, NEXT, MUTE] = R.ui;
  el.setAttribute("aria-label", R.name);
  el.innerHTML = '<button type="button" class="rp" data-r="p"><i></i></button><canvas width="72" height="36" aria-hidden="true"></canvas><p><b>' + esc(R.name) + '</b><span id="rT" aria-live="polite"></span></p>' +
    '<button type="button" class="rs" data-r="-1" aria-label="' + esc(PREV) + '">‹</button><button type="button" class="rs" data-r="1" aria-label="' + esc(NEXT) + '">›</button>';
  const cv = el.querySelector("canvas"), g = cv.getContext("2d");
  const can = () => want && son && scr !== "oath" && scr !== "boot" && scr !== "";
  function paint() {
    const p = can(); el.dataset.on = p ? "1" : "0";
    document.getElementById("rT").textContent = p ? R.tracks[i].t : MUTE;
    const b = el.querySelector(".rp"); b.setAttribute("aria-label", p ? OFF : ON); b.title = p ? OFF : ON;
  }
  function graph() {                                  /* pour lire le niveau ; si le navigateur refuse, la radio joue quand même */
    if (ctx || an === false) return;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); an = ctx.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = .72; data = new Uint8Array(an.frequencyBinCount); ctx.createMediaElementSource(au).connect(an); an.connect(ctx.destination); } catch (e) { an = false; }
  }
  function to(v, ms, done) { clearInterval(fade); const a = au.volume, t0 = performance.now(); fade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); au.volume = a + (v - a) * k; if (k === 1) { clearInterval(fade); done && done(); } }, 40); }
  function sync() {
    paint();
    if (!can()) { if (!au.paused) to(0, 500, () => { if (!can()) au.pause(); }); return; }
    graph(); if (ctx && ctx.state === "suspended") ctx.resume();
    if (!au.src) au.src = R.tracks[i].f;
    au.play().then(() => to(R.vol, 1400)).catch(() => {});
    if (!tour) tour = requestAnimationFrame(boucle);
  }
  /* le nom du morceau s'affiche en grand au milieu, le temps d'une seconde */
  let flash = null;
  function annonce() {
    if (!flash) { flash = document.createElement("div"); flash.id = "rflash"; flash.setAttribute("aria-hidden", "true"); document.body.appendChild(flash); }
    flash.innerHTML = "<small>" + esc(R.name) + "</small><b>" + esc(R.tracks[i].t) + "</b><i>" + R.tracks.map((_, k) => '<u class="' + (k === i ? "on" : "") + '"></u>').join("") + "</i>";
    flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
  }
  function step(d, auto) {
    i = (i + d + R.tracks.length) % R.tracks.length; store.set("sv10.track", String(i));
    if (!auto) { want = true; visite.set("sv10.radio", "1"); if (son) { Sfx.cue("radio", { gain: .28 }); annonce(); } }
    au.pause(); au.volume = 0; au.src = R.tracks[i].f; sync();
    if (!auto && !son) document.getElementById("snd").click();     /* demander un morceau, c'est demander le son */
  }
  function toggle() {
    if (can()) { want = false; Sfx.cue("off", { gain: .25 }); } else { want = true; }
    visite.set("sv10.radio", want ? "1" : "0");
    if (want && !son) { document.getElementById("snd").click(); return; }
    if (want) { Sfx.cue("radio", { gain: .28 }); annonce(); }
    sync();
  }
  function boucle() {
    tour = requestAnimationFrame(boucle);
    if (document.hidden) return;
    let s = 0; g.clearRect(0, 0, 72, 36);
    if (an && !au.paused) an.getByteFrequencyData(data);
    g.fillStyle = el.dataset.on === "1" ? S.fluo : "rgba(255,255,255,.35)";
    for (let k = 0; k < 9; k++) { const v = an && !au.paused ? data[1 + k * 3] / 255 : 0; s += v; const h = Math.max(2, v * 32); g.fillRect(k * 8, 34 - h, 4, h); }
    lv += (s / 9 - lv) * .2;
    if (au.paused && lv < .003) { cancelAnimationFrame(tour); tour = 0; }
  }
  el.addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (!b) return; if (b.dataset.r === "p") toggle(); else step(+b.dataset.r); if (e.detail) b.blur(); });
  au.addEventListener("ended", () => step(1, true));
  au.addEventListener("error", () => { if (au.src && R.tracks.length > 1) setTimeout(() => step(1, true), 800); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (!au.paused) { au.pause(); au.volume = 0; } } else if (can()) sync(); });
  ["pointerdown", "pointerup", "click", "keydown"].forEach(ev => document.addEventListener(ev, () => { if (can() && au.paused) sync(); else if (ctx && ctx.state === "suspended" && can()) ctx.resume(); }, { capture: true }));
  window.Radio = {
    screen(id) { scr = id; son = Sfx.on; el.hidden = id === "boot" || id === "oath" || id === "oracle"; sync(); },
    sound(on) { son = on; sync(); },
    step, toggle, level: () => lv, get etat() { return { t: R.tracks[i].t, joue: !au.paused, vol: au.volume }; }
  };
  g.fillStyle = "rgba(255,255,255,.35)"; for (let k = 0; k < 9; k++) g.fillRect(k * 8, 32, 4, 2);
})();
