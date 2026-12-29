/* =====================================================================
   STUDIO VISIONS v10 — COCKPIT
   Machine d'états : boot -> titre -> serment -> vol (6 univers en logos) -> page d'univers -> pages du studio
   Machine d'états v9.2 : boot -> blason (générique) -> titre -> vol -> page d'univers (photos, liens) -> pages du site
   Routes : # (titre)  #serment  #vol  #u-<univers>  #<page du studio>  #op-<clé>  #questions (l'Œil, s'il est dans le site)
   ===================================================================== */
(function () {
  "use strict";
  const S = window.SV, FX = window.FX, tr = S.tr;      /* tr("français") : la phrase dans la langue du visiteur (js/i18n.js) */
  const { Sfx, Terrain, Holo, Radar, decode, RM, store } = FX;
  const Voice = window.Voice;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = s => esc(s).replace(/\[(À REMPLIR|À VALIDER)\]/g, m => (S.draft ? '<mark class="todo">' + m + "</mark>" : ""));
  const pad = n => String(n).padStart(2, "0");
  const pic = k => (k.indexOf("/") < 0 ? S.img + k + ".jpg" : k);      /* v10 : une clé de l'ancien dossier img/, ou un chemin complet (dossiers de Sam) */
  const touch = matchMedia("(hover: none)").matches;
  const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  /* ?embed=1 : le poste est affiché dans une page du site officiel (pas de séquence de démarrage) */
  const EMBED = /[?&]embed=1\b/.test(location.search);
  if (EMBED) document.documentElement.classList.add("embed");

  /* les mots écrits dans la page elle-même */
  if (S.lang !== "fr") {
    $$("[aria-label]").forEach(e => e.setAttribute("aria-label", tr(e.getAttribute("aria-label"))));
    $("#skip").textContent = tr($("#skip").textContent);
    { const d = $('meta[name="description"]'); d.content = tr(d.content); }
  }

  let current = null, booted = false, hqBuilt = false, curMission = null;
  let timers = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  /* ---------------------------------------------------------------- écrans */
  const TERRAIN = {
    boot: { mode: "lines", horizonPx: null, alpha: 0 },
    title: { mode: "lines", horizonPx: null, alpha: 0, now: true },          /* l'accueil a sa propre scène : l'essaim de particules */
    oath: { mode: "lines", horizonPx: null, alpha: .5, speed: .4, horizon: .64, amp: .8 },
    hq: { mode: "lidar", alpha: 1, speed: .55, horizon: .4, amp: 1 },
    oracle: { mode: "lines", horizonPx: null, alpha: 0 }
  };
  let backHash = "#vol";
  function show(id) {
    const prev = current;
    for (const s of $$(".screen")) s.hidden = s.id !== id;
    current = id;
    if (prev === "oracle" && id !== "oracle") { window.Oracle.close(); setAlert(false); }
    document.body.dataset.screen = id;
    $("#skip").hidden = !(id === "boot" || id === "oath");
    $("#snd").hidden = id === "boot";
    sndPlace();
    Terrain.set(TERRAIN[id]);
    if (id !== "hq") { closeDossier(true); closeTx(true); closeCmd(); closeWorld(true); }
    Sfx.hum(id === "hq");
    if (id !== "oath") Sfx.stage(-1, 1.2);
    if (window.Radio) window.Radio.screen(id);
    if (id !== "title" && window.Adn) window.Adn.stop();
    visPaint();
    if (prev === "hq" && id !== "hq") { Voice.hush(); metClear(); }
  }

  /* transition en volets, puis changement de route */
  function go(hash) {
    const c = $("#curtain");
    if (RM) { location.hash = hash; return; }
    c.classList.remove("go", "red"); void c.offsetWidth; c.classList.add("go");
    setTimeout(() => { location.hash = hash; }, 380);
    setTimeout(() => c.classList.remove("go"), 950);
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("on"), 2000);
  }

  /* ---------------------------------------------------------------- BOOT
     v9.3.0, l'ordre posé par Sam sur le plan du site : 1 la porte, 2 l'accueil, 3 le démarrage, 4 le générique, 5 le cockpit.
     Rien ne démarre avant le premier geste : les navigateurs interdisent le son sans lui.
     La porte (« Press start ») règle donc le son et ouvre l'accueil. Le démarrage et le générique jouent ensuite,
     une fois par visite, quand le visiteur lance la partie depuis l'accueil ; puis le cockpit. */
  let bootRun = false, opened = false;
  function boot() {
    clearTimers();
    show("boot");
    bootRun = false;
    const el = $("#boot"), G = S.gate;
    el.classList.remove("p2", "off");
    $(".presents p", el).textContent = S.title.presents;
    $(".log", el).innerHTML = "";
    $("#skip").hidden = true;
    Sfx.prefetch();
    let gate = $(".gate", el);
    if (!gate) { gate = document.createElement("div"); gate.className = "gate"; el.appendChild(gate); }
    gate.hidden = false;
    gate.innerHTML =
      '<p class="g-name">Studio Visions<sup>®</sup></p>' +
      '<button type="button" class="g-start" data-s="1"><i aria-hidden="true"></i>' + esc(G.start) + "</button>" +
      '<button type="button" class="g-quiet" data-s="0">' + esc(G.quiet) + "</button>" +
      '<p class="g-hint" aria-hidden="true">' + esc(touch ? G.hintTouch : G.hint) + "</p>";
    gate.onclick = e => { const b = e.target.closest("[data-s]"); e.stopPropagation(); gateGo(!b || b.dataset.s === "1"); };      /* un clic n'importe où démarre avec le son */
    $(".g-start", gate).focus({ preventScroll: true });
    /* si le navigateur accepte déjà le son (on vient d'une autre page du site), la porte s'ouvre seule, avec le son */
    if (Sfx.on) sonPermis(() => { if (current === "boot" && !bootRun) gateGo(true); });
  }
  /* v10.1.0 : le son part dès l'arrivée quand le navigateur l'autorise ; sinon, au tout premier geste. */
  function sonPermis(ok) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    let c, n = 0; try { c = new AC(); } catch (e) { return; }
    (function voir() {
      if (c.state === "running") { c.close(); Sfx.unlock(); Voice.arm(); if (current === "hq") Sfx.hum(true); ok && ok(); }
      else if (++n < 8) setTimeout(voir, 60); else c.close();
    })();
  }
  /* 1 → 2 : la porte s'ouvre sur l'accueil */
  function gateGo(sound) {
    if (bootRun || current !== "boot") return;
    setSound(sound, true);
    booted = true;
    goTitle();
    Sfx.cue("impact", { gain: .8 });
  }
  /* 3 : le démarrage, lancé depuis l'accueil */
  function bootStart() {
    if (bootRun) return;
    clearTimers();
    show("boot");
    bootRun = true; opened = true;
    const el = $("#boot"), log = $(".log", el), per = 560;
    el.classList.remove("p2", "off");
    $(".presents p", el).textContent = S.title.presents;
    log.innerHTML = "";
    const gate = $(".gate", el); if (gate) gate.hidden = true;
    $("#skip").hidden = false;
    Sfx.cue("startup", { gain: .7 });                      /* le terminal s'allume, puis les bips de données */
    Sfx.cue("beeps", { gain: .55, delay: .5 });
    let i = 0;
    (function next() {
      if (i < S.boot.length) {
        const k = S.boot[i][0], v = S.boot[i][1].replace("{version}", S.version);
        const ln = document.createElement("div");
        ln.className = "ln";
        ln.innerHTML = '<span class="k">' + (i > 1 ? "&gt; " : "") + esc(k) + '</span><span class="d"></span><span class="v' + (v === "EN ATTENTE" ? " wait" : "") + '">' + esc(v) + "</span>";
        log.appendChild(ln); i++; Sfx.tick();
        later(next, per);
      } else {
        const cur = document.createElement("div"); cur.innerHTML = '<span class="cursor"></span>'; log.appendChild(cur);
        later(() => el.classList.add("p2"), 700);
        later(() => el.classList.add("off"), 3600);
        later(() => endBoot(true), 4050);
      }
    })();
    /* la montée se termine au moment où l'accueil apparaît */
    later(() => Sfx.cue("riser", { gain: .6 }), Math.max(0, S.boot.length * per + 4050 - 5000));
  }
  function bootKey(k) { if (!bootRun && !blasonOn) gateGo(k !== "Escape"); else endBoot(); }
  /* 4 puis 5 : le démarrage est allé à son terme, le blason arrive en générique, puis le cockpit. Si on passe, on saute tout. */
  function endBoot(auto) {
    clearTimers();
    booted = true; bootRun = false;
    Sfx.cut("beeps", .2); Sfx.cut("startup", .2); Sfx.cut("riser", .3);
    if (auto === true && !blasonOn && blasonCan()) { blasonPlay(toDeck); return; }
    blasonStop();
    toDeck();
  }
  /* entrée dans le poste : le vaisseau passe, la porte se ferme */
  function toDeck() {
    Sfx.cue("flyby", { gain: .7 }); Sfx.cue("door", { gain: .6, delay: .9 });
    go("#vol");
  }

  /* ---------------------------------------------------------------- BLASON (générique)
     Le blason Studio Visions arrive de très près et recule dans un champ d'étoiles, comme un titre de film.
     Réglages : S.intro dans worlds.js (on, logo, ms). Un clic, Échap ou Entrée : on passe. */
  let blasonOn = false, blasonRaf = 0, blasonEnd = null;
  const blasonCan = () => !!(S.intro && S.intro.on && S.intro.logo) && !RM && !EMBED;
  function blasonPlay(done) {
    const ms = S.intro.ms || 5600, logo = esc(S.intro.logo);
    const el = document.createElement("div");
    el.id = "blason";
    el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="bl-stage"><div class="bl-crest"><img src="' + logo + '" alt="Studio Visions" draggable="false">' +
      '<i class="bl-sheen" style="-webkit-mask-image:url(' + logo + ');mask-image:url(' + logo + ')"></i></div></div>';
    document.body.appendChild(el);
    blasonOn = true;
    el.addEventListener("click", () => endBoot());
    const cv = $("canvas", el), cx = cv.getContext("2d"), crest = $(".bl-crest", el), sheen = $(".bl-sheen", el);
    let W = 0, H = 0, dpr = 1, ended = false;
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr); };
    size(); addEventListener("resize", size);
    const N = innerWidth < 700 ? 700 : 1300, st = [];
    for (let i = 0; i < N; i++) st.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() });
    const t0 = performance.now(), ease = x => 1 - Math.pow(1 - x, 4);
    blasonEnd = quick => {
      if (ended) return;
      ended = true; blasonEnd = null;
      const kill = () => { cancelAnimationFrame(blasonRaf); removeEventListener("resize", size); el.remove(); blasonOn = false; };
      if (quick) kill(); else { el.classList.add("out"); setTimeout(kill, 620); }
    };
    function frame(now) {
      const t = (now - t0) / 1000, e = ease(Math.min(t / (ms / 1000 * .9), 1));
      const warp = 1 + (1 - e) * 14;
      crest.style.opacity = Math.min(t / .7, 1).toFixed(3);
      crest.style.transform = "translate3d(0," + (Math.sin(t * .9) * 8 * e).toFixed(2) + "px,0) scale(" + (4.2 - 3.2 * e).toFixed(4) + ") rotateY(" +
        (Math.sin(t * .35) * 6 * e).toFixed(2) + "deg) rotateZ(" + (Math.sin(t * .45) * 1.2 * e).toFixed(2) + "deg)";
      sheen.style.backgroundPosition = (150 - (((t * .16) % 1.6) - .3) * 120).toFixed(1) + "% 0";
      cx.fillStyle = "rgba(0,0,0,.55)"; cx.fillRect(0, 0, W, H);
      const f = Math.min(W, H) * .5;
      for (const p of st) {
        const z0 = p.z; p.z -= .0009 * warp;
        if (p.z <= .01) { p.z = 1; p.x = Math.random() * 2 - 1; p.y = Math.random() * 2 - 1; continue; }
        const x = W / 2 + p.x * f / p.z, y = H / 2 + p.y * f / p.z;
        if (x < 0 || x > W || y < 0 || y > H) continue;
        const b = Math.min(1, (1 - p.z) * 1.3);
        cx.strokeStyle = "rgba(" + (200 + 55 * b | 0) + "," + (210 + 45 * b | 0) + ",255," + b.toFixed(3) + ")";
        cx.lineWidth = (1 - p.z) * 2 * dpr + .3;
        cx.beginPath(); cx.moveTo(W / 2 + p.x * f / z0, H / 2 + p.y * f / z0); cx.lineTo(x, y); cx.stroke();
      }
      if (!ended && t * 1000 >= ms) { blasonEnd(false); done(); }   /* le cockpit apparaît sous le blason qui s'efface */
      blasonRaf = requestAnimationFrame(frame);
    }
    Sfx.cue("impact", { gain: .8 });
    blasonRaf = requestAnimationFrame(frame);
  }
  function blasonStop() { if (blasonEnd) blasonEnd(true); }

  /* ---------------------------------------------------------------- ACCUEIL
     Plein écran : l'essaim (ADN, galaxie) avec ses relevés en direct, et un menu de jeu.
     Le nom s'écrit toujours comme le logotype : « Studio Visions », jamais tout en capitales. */
  const svName = '<span class="sv-name">Studio Visions</span>';
  const sig = () => esc(S.signature).replace("Studio Visions", svName);
  const homeA = () => (S.home && S.home.url)
    ? '<a href="' + esc(S.home.url) + '" target="_top" rel="noopener">' + esc(S.home.label) + " ↗</a>" : "";
  /* la langue : choisie à l'accueil (ou dans le menu), gardée sur l'appareil, transmise aux pages des univers */
  /* v9.2.2 : un menu déroulant, en plus grand. Le bouton montre la langue en cours ; la liste donne les quatre noms en entier. */
  const langSel = () => {
    const cur = S.langs.find(l => l[0] === S.lang) || S.langs[0];
    return '<span class="lg-sel">' +
      '<button type="button" class="lg-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(S.v2.lang + " : " + cur[1]) + '">' +
        "<small>" + esc(S.v2.lang) + "</small><b>" + esc(cur[1]) + '</b><i aria-hidden="true"></i></button>' +
      '<ul class="lg-list" role="listbox" aria-label="' + esc(S.v2.lang) + '" hidden>' + S.langs.map(([c, n]) =>
        '<li role="option" tabindex="-1" data-lang="' + c + '" lang="' + c + '" aria-selected="' + (c === S.lang) + '"><b>' + esc(n) + "</b><small>" + c.toUpperCase() + "</small></li>").join("") +
      "</ul></span>";
  };
  let lgOpen = null;                                     /* ouvre ou ferme le menu des langues de l'accueil */
  document.addEventListener("click", e => { if (lgOpen && !e.target.closest(".lg-sel")) lgOpen(false); });
  function setLang(c) {
    try { localStorage.setItem("sv_lang", c); } catch (e) {}
    ss.set("sv9.noboot", "1");                          /* la page se recharge dans la langue, sans rejouer le démarrage */
    const u = new URL(location.href); u.searchParams.set("lang", c);
    location.replace(u.toString());
  }
  let tItems = [], tSel = 0;
  function goTitle() {
    clearTimers();
    show("title");
    document.title = "Studio Visions";
    const t = S.title, G = t.game, home = S.home && S.home.url, seen = store.get("sv7.seen") === "1";
    tItems = [
      { id: "start", label: seen ? G.cont[0] : G.start[0], desc: seen ? G.cont[1] : G.start[1] },
      S.eye.on ? { id: "oracle", label: G.oracle[0], desc: G.oracle[1] } : { id: "contact", label: G.contact[0], desc: G.contact[1] },
      home ? { id: "site", label: G.site[0], desc: G.site[1] } : null,
      { id: "oath", label: G.oath[0], desc: G.oath[1] },
      { id: "sound", label: G.options[0], desc: "" }
    ].filter(Boolean);
    $("#title").innerHTML =
      '<canvas class="adn" id="adn" aria-hidden="true"></canvas>' +
      '<header class="en-top"><span>© ' + svName + '</span><span class="en-mid">' + esc(t.tag) + "</span>" + langSel() + "</header>" +
      '<div class="en-form" id="enForm" aria-hidden="true"></div>' +
      '<div class="en-main">' +
        '<p class="en-k">' + esc(t.kicker) + "</p>" +
        '<h1 class="en-name">' + esc(t.name) + "<sup>®</sup></h1>" +
        '<p class="en-line">' + esc(t.line) + "</p>" +
        '<ul class="gm" role="menu" aria-label="' + esc(G.label) + '">' + tItems.map((m, i) =>
          '<li role="none"><button type="button" role="menuitem" data-i="' + i + '"><small>' + pad(i + 1) + "</small><b>" + esc(m.label) + "</b><span>" + esc(m.desc) + "</span></button></li>").join("") + "</ul>" +
        '<p class="gm-hint" aria-hidden="true">' + esc(touch ? G.hintTouch : G.hint) + "</p>" +
      "</div>" +
      '<footer class="en-foot"><span>' + sig() + '</span><span class="en-r">' + esc(t.place) + " · " + esc(S.version) + "</span></footer>";
    const ls = $("#title .lg-sel");
    if (ls) {
      const btn = $(".lg-btn", ls), list = $(".lg-list", ls), opts = $$("[data-lang]", list);
      const at = fn => { const o = fn(); if (o) o.focus({ preventScroll: true }); };
      lgOpen = on => {
        list.hidden = !on; ls.classList.toggle("open", on); btn.setAttribute("aria-expanded", on);
        if (on) at(() => opts.find(o => o.dataset.lang === S.lang) || opts[0]);
      };
      const pick = o => { lgOpen(false); if (o.dataset.lang !== S.lang) { Sfx.select(); setLang(o.dataset.lang); } else btn.focus({ preventScroll: true }); };
      btn.addEventListener("click", () => { Sfx.move(); lgOpen(list.hidden); });
      list.addEventListener("click", e => { const o = e.target.closest("[data-lang]"); if (o) pick(o); });
      /* le clavier reste dans le menu des langues : sans cela, Entrée et les flèches piloteraient le menu de jeu en dessous */
      ls.addEventListener("keydown", e => {
        const k = e.key, i = opts.indexOf(document.activeElement), n = opts.length;
        if (list.hidden) {
          if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") { e.preventDefault(); e.stopPropagation(); Sfx.move(); lgOpen(true); }
          return;
        }
        e.stopPropagation();
        if (k === "Escape") { e.preventDefault(); lgOpen(false); btn.focus({ preventScroll: true }); }
        else if (k === "Tab") lgOpen(false);
        else if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); at(() => opts[((i < 0 ? 0 : i) + (k === "ArrowDown" ? 1 : -1) + n) % n]); Sfx.move(); }
        else if (k === "Home" || k === "End") { e.preventDefault(); at(() => opts[k === "Home" ? 0 : n - 1]); }
        else if (k === "Enter" || k === " ") { e.preventDefault(); if (i >= 0) pick(opts[i]); }
      });
    } else lgOpen = null;
    const menu = $(".gm");
    menu.addEventListener("mouseover", e => { const b = e.target.closest("button"); if (b && +b.dataset.i !== tSel) { tSel = +b.dataset.i; tPaint(false); Sfx.move(); } });
    menu.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { tSel = +b.dataset.i; tPaint(false); tAct(); } });
    tSel = 0; tPaint(true);
    /* relevés de la scène, en direct : ce sont les valeurs de la simulation */
    const X = t.data, lab = $("#enForm");
    window.Adn.mount($("#adn"), X, s => {
      lab.innerHTML = "<b>" + esc(s.kind === "helix" ? X.helix : X.galaxy) + "</b>" +
        "<span>" + esc(s.n.toLocaleString(S.lang === "fr" ? "fr-BE" : S.lang === "nl" ? "nl-BE" : S.lang) + " " + X.count) + "</span>" +
        "<span>" + esc(X.morph + " " + Math.round(s.morph * 100) + " %") + "</span>" +
        "<span>" + esc(X.spin + " " + s.spin.toFixed(2).replace(".", ",") + " rad/s") + "</span>" +
        "<span>" + esc(X.fps + " " + s.fps) + "</span>" +
        (s.x === null ? "" : "<span>" + esc(X.aim + " x " + s.x.toFixed(2).replace(".", ",") + " · y " + s.y.toFixed(2).replace(".", ",")) + "</span>");
    });
    window.Adn.ink(VISION[vision].ink, VISION[vision].m5);
    window.Adn.start();
  }
  function tPaint(focus) {
    const G = S.title.game, bs = $$(".gm button");
    bs.forEach((b, i) => {
      b.classList.toggle("sel", i === tSel);
      if (tItems[i] && tItems[i].id === "sound") $("span", b).textContent = Sfx.on ? G.soundOn : G.soundOff;
    });
    if (focus && bs[tSel]) bs[tSel].focus({ preventScroll: true });
  }
  function tAct() {
    const id = tItems[tSel].id;
    if (id === "start") enter();
    else if (id === "oracle") oracleGo();
    else if (id === "contact") { Sfx.select(); go("#liaison"); }
    else if (id === "site") { Sfx.select(); window.open(S.home.url, "_top"); }
    else if (id === "oath") { Sfx.select(); go("#serment"); }
    else if (id === "sound") { toggleSound(); tPaint(false); }
  }
  /* 2 → 3 : depuis l'accueil. La première fois de la visite, le démarrage et le générique passent avant le cockpit. */
  function enter() {
    Sfx.select();
    if (store.get("sv8.tilt") === "1") tiltOn(true);
    store.set("sv7.seen", "1");
    if (!opened && !EMBED) { bootStart(); return; }
    toDeck();
  }

  /* ---------------------------------------------------------------- SERMENT
     v10 : une conversation. La Nightwatch écrit, on répond. À chaque réponse, une couche de musique s'ouvre, l'image monte, le relief accélère. */
  let oathRun = 0, oathAll = null, hold = null, oathPick = null;
  function goOath() {
    clearTimers();
    show("oath");
    document.title = S.oath.label + " — Studio Visions";
    const o = $("#oath"), O = S.serment, run = ++oathRun, N = O.steps.length;
    o.className = "screen v10"; o.style.setProperty("--p", 0);
    o.innerHTML =
      '<video class="ofilm" src="../projets/media/night-watch.mp4" poster="../projets/images/night-watch.jpg" muted loop playsinline ' + (RM ? "" : "autoplay ") + 'aria-hidden="true"></video><i class="oveil" aria-hidden="true"></i>' +
      '<div class="bar t"></div><div class="bar b"></div>' +
      '<p class="olabel"><b class="jp" aria-hidden="true">' + O.jp + "</b><span>" + esc(O.from) + "</span></p>" +
      '<div class="otalk"><p class="oq" id="oq" aria-live="polite"></p><div class="oa" id="oa"></div></div>' +
      '<div class="oprog" aria-hidden="true">' + O.steps.map(() => "<i></i>").join("") + "</div>" +
      '<div class="holdwrap"><button type="button" class="hold" aria-label="' + esc(touch ? O.holdTouch : O.hold) + '">' +
        '<svg viewBox="0 0 84 84" aria-hidden="true"><circle class="trk" cx="42" cy="42" r="40"/><circle class="prg" cx="42" cy="42" r="40"/></svg>' +
        '<span class="core" aria-hidden="true">誓</span></button>' +
        '<span class="holdtxt">' + esc(touch ? O.holdTouch : O.hold) + "</span></div>" +
      '<div class="seal" aria-live="assertive"><span class="stamp">' + esc(O.sealed) + '</span><b class="who" id="oWho"></b><p>' + esc(O.welcome) + "</p></div>";
    later(() => o.classList.add("lb"), 40);
    hold = null; oathPick = null;
    const q = $("#oq", o), box = $("#oa", o), ticks = $$(".oprog i", o);
    let who = "";
    const film = $(".ofilm", o); if (!RM) film.play().catch(() => {});
    const hush = n => { o.style.setProperty("--p", (n / N).toFixed(2)); Terrain.set({ speed: .4 + n * .55, amp: .8 + n * .12, alpha: .5 }); Sfx.stage(n >= 4 ? 3 : n >= 2 ? 2 : n >= 1 ? 1 : 0); };
    const write = (txt, done) => {
      box.innerHTML = ""; oathPick = null; q.classList.remove("in"); void q.offsetWidth; q.classList.add("in");
      let i = 0; q.setAttribute("aria-label", txt);
      const all = () => { q.textContent = txt; oathAll = null; done(); };
      if (RM) { all(); return; }
      oathAll = () => { clearTimers(); all(); };
      (function pas() { if (run !== oathRun) return; i++; q.textContent = txt.slice(0, i); if (i % 2) Sfx.tick(); if (i < txt.length) later(pas, /[.?!,]/.test(txt[i - 1]) ? 210 : 34); else later(all, 220); })();
    };
    const hit = n => { Sfx.cue("impact", { gain: .22 + n * .13 }); const f = $("#flash"); if (!RM && n > 2) { f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); } o.classList.remove("hit"); void o.offsetWidth; o.classList.add("hit"); };
    const answers = n => {
      const st = O.steps[n];
      if (st.name) {
        box.innerHTML = '<form class="osign"><input id="oName" maxlength="32" autocomplete="name" autocapitalize="words" spellcheck="false" placeholder="' + esc(O.type) + '" aria-label="' + esc(O.type) + '"><button class="btn solid">' + esc(O.sign) + "</button></form>";
        const inp = $("#oName", box); if (!touch) inp.focus({ preventScroll: true });
        inp.addEventListener("input", () => Sfx.tick());
        $("form", box).addEventListener("submit", e => { e.preventDefault(); who = inp.value.trim(); if (!who) { Sfx.cue("non", { gain: .3 }); inp.focus(); return; } inp.blur(); ticks[n].classList.add("on"); hit(5); hush(5); final(); });
        return;
      }
      const l = Math.random() < .5 ? [1, 0] : [0, 1];                 /* la bonne réponse n'est pas toujours à la même place */
      box.innerHTML = l.map(g => '<button type="button" class="obtn" data-g="' + g + '">' + esc(g ? st.a : st.b) + "</button>").join("");
      const pick = g => {
        if (!g) { Sfx.cue("non", { gain: .32 }); o.classList.remove("no"); void o.offsetWidth; o.classList.add("no"); write(st.r, () => answers(n)); return; }
        ticks[n].classList.add("on"); hit(n + 1); hush(n + 1);
        box.innerHTML = '<p class="orep">' + esc(st.a) + "</p>"; oathPick = null;
        later(() => { if (run === oathRun) write(O.steps[n + 1].q, () => answers(n + 1)); }, RM ? 200 : 1300);
      };
      $$(".obtn", box).forEach(b => { b.addEventListener("click", () => pick(b.dataset.g === "1")); b.addEventListener("mouseenter", () => Sfx.move()); });
      if (!touch) $(".obtn", box).focus({ preventScroll: true });
    };
    const final = () => {
      $("#oWho", o).textContent = who;
      write(O.end, () => { box.innerHTML = '<p class="orep sig">' + esc(who) + "</p>"; later(() => { if (run !== oathRun) return; $(".holdwrap", o).classList.add("in"); $(".hold", o).focus({ preventScroll: true }); }, RM ? 0 : 500); });
    };
    hush(0);
    later(() => { if (run === oathRun) write(O.steps[0].q, () => answers(0)); }, RM ? 0 : 1100);
    bindHold(o);
  }
  function bindHold(o) {
    const btn = $(".hold", o), prg = $(".prg", o), C = 251.3, DUR = 1300;
    let t0 = 0, raf = 0, on = false, done = false;
    const tick = t => {
      const p = Math.min(1, (t - t0) / DUR);
      prg.style.strokeDashoffset = (C * (1 - p)).toFixed(1);
      if (p >= 1) { finish(); return; }
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (done || on || !$(".holdwrap", o).classList.contains("in")) return;
      on = true; btn.classList.add("on"); prg.style.transition = "";
      t0 = performance.now(); Sfx.holdStart(); raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (!on || done) return;
      on = false; btn.classList.remove("on"); cancelAnimationFrame(raf); Sfx.holdStop();
      prg.style.transition = "stroke-dashoffset .3s"; prg.style.strokeDashoffset = C;
    };
    const finish = () => {
      done = true; on = false; Sfx.holdStop(); Sfx.seal(); Sfx.cue("braam", { gain: .75 }); Sfx.stage(-1, 3.2);
      store.set("sv7.sworn", "1"); store.set("sv7.seen", "1");
      const f = $("#flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go");
      o.classList.add("sealed");
      later(() => go("#vol"), RM ? 900 : 3400);
    };
    btn.addEventListener("pointerdown", e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) {} start(); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => btn.addEventListener(ev, stop));
    btn.addEventListener("contextmenu", e => e.preventDefault());
    hold = { start, stop };
  }

  /* ---------------------------------------------------------------- POSTE DE PILOTAGE
     Chaque mission est un cap sur le ruban. On tourne l'appareil vers un cap
     (flèches, souris, voix), on engage, et le panneau de verre s'ouvre. */
  const D = { sel: 0, hdg: 0, roll: 0, pitch: 0, mx: 0, my: 0, open: false, world: null, boost: 0, raf: 0, last: 0, W: 0, H: 0, top: 0, dpr: 1, hud: null, wps: [],
    warp: 0, warpT: 0, streaks: null, going: false, wpGo: false, settle: false, free: false, push: false };
  const NW = S.worlds.length;                                  /* les caps du pare-brise sont les six univers */
  const WPH = S.worlds.map((m, i) => Math.round(i * 360 / NW));
  const eyeHref = () => S.eyeUrl + "?q=1&lang=" + S.lang;      /* l'Œil, en accès direct aux questions */
  const FROM_EYE = /[?&]from=oeil\b/.test(location.search);
  const adiff = (a, b) => ((a - b + 540) % 360) - 180;
  const deg3 = d => String(Math.round(((d % 360) + 360) % 360) % 360).padStart(3, "0") + "°";
  let FONT_MONO = "monospace", FONT_HUD = "sans-serif";

  /* première vue du poste lui-même, sans page ouverte : l'aide en trois gestes et le mot du copilote.
     v9.3.1 : vaut aussi quand on arrive par une page (depuis l'Œil, par un lien) et qu'on revient ensuite au poste. */
  function deckGreet(arriving) {
    if (!volOn()) coachShow();                       /* en vol : l'aide vient quand on est arrivé devant le premier logo */
    if (ss.get("sv9.hello") === "1") return;
    ss.set("sv9.hello", "1");
    later(() => { if (current === "hq" && !D.open && !D.world) copilot(S.deck.hello, true); }, 900);
    /* arrivée directe au poste : les plans de passage (cadres « TRANSITION » tant que les vidéos n'existent pas) */
    if (arriving) { if (FROM_EYE) transition("T3", () => transition("T4")); else transition("T4"); }
  }

  let volVu = false;
  function goHQ(id, sub, world) {
    const wasHQ = current === "hq";
    if (current !== "hq") {
      clearTimers();
      show("hq");
      if (!hqBuilt) buildDeck();
      deckSize();
      deckTick(0);                                   /* première image tout de suite, sans attendre la boucle */
      if (!D.raf) { D.last = 0; D.raf = requestAnimationFrame(deckLoop); }
      paintSound();
      if (!id && !world) deckGreet(true);
      /* arrivée de l'Œil sur une page (v9.3.1 : il ouvre la page Studio Visions) : le plan de passage T3, une fois par visite */
      else if (FROM_EYE && world && ss.get("sv9.t3") !== "1") { ss.set("sv9.t3", "1"); transition("T3"); }
    }
    if (id) {
      closeWorld(true);
      if (D.sel !== 0) { selectWp(0, true); D.hdg = WPH[0]; }   /* les pages du studio appartiennent à l'univers Studio Visions */
      if (id !== curMission || !D.open) openMission(id);
      if (id === "operations" && sub) openDossier(sub); else closeDossier(true);
    } else {
      closePanel(); closeDossier(true);
      if (world) openWorld(world);
      else {
        closeWorld(); if (wasHQ) deckGreet(false);
        if (volOn()) { if (volVu) window.Vol.retour(D.sel); else { volVu = true; window.Vol.arrive(D.sel); } }      /* première entrée : les six ensemble */
      }
    }
  }

  function buildDeck() {
    hqBuilt = true;
    const H = S.hud, K = S.deck;
    const eyeBtn = cls => S.eye.on
      ? '<a class="btn-oracle ' + (cls || "") + '" data-oracle href="' + esc(eyeHref()) + '"><i></i>' + esc(S.v2.questions) + "</a>"
      : '<a class="btn-oracle ' + (cls || "") + '" href="#liaison"><i></i>' + esc(S.v2.contact) + "</a>";
    const menuBtn = '<button class="hud-btn cmdb" type="button" aria-haspopup="dialog">' + esc(K.command) + " <kbd>/</kbd></button>";
    /* v10 : le tableau de bord (rendu 3D, outils/tableau-de-bord.py) remplace le fauteuil dessiné. Son écran porte le menu du studio. */
    /* v10.2.0 : le cockpit de Sam (sa vidéo Midjourney, vitre découpée). Le menu est dans les deux écrans du tableau, la cible au milieu. */
    const lien = (m, i) => '<a href="#' + m.id + '"><small>' + m.n + "</small><b>" + esc(S.dash.items[i]) + '</b><span class="jp" aria-hidden="true">' + m.jp + "</span></a>";
    const dash = '<img class="dk-ck" src="img/cockpit.webp" srcset="img/cockpit-m.webp 1456w, img/cockpit.webp 3200w" sizes="(max-width:860px) 165vw, 140vw" alt="" draggable="false">' +
      '<nav class="dk-dash" aria-label="' + esc(S.dash.label) + '"><div class="dk-menu"><div class="sc a">' + S.missions.slice(0, 4).map(lien).join("") + '</div><div class="sc b">' + S.missions.slice(4).map((m, i) => lien(m, i + 4)).join("") + "</div></div></nav>";
    $("#hq").innerHTML =
      '<button type="button" class="skiplink" id="skipNav">' + esc(K.skip) + "</button>" +
      '<header class="dk-top">' +
        '<a class="brand" href="#" aria-label="Studio Visions"><span class="bn">Studio Visions<sup>®</sup></span></a>' +
        '<span class="dk-call">' + esc(K.callsign) + "</span>" +
        '<div class="status"><i class="dot"></i><span id="stTxt">' + esc(H.status) + '</span><span class="jp" id="stJp">' + H.statusJp + "</span></div>" +
        '<div class="clock"><span id="clk">--:--:--</span> <span class="dim">' + tr("BRUXELLES") + '</span></div>' +
        menuBtn + eyeBtn() +
      "</header>" +
      '<section class="dk-wind" aria-label="' + esc(S.v2.worlds) + '">' +
        '<canvas id="vol" aria-hidden="true"></canvas><canvas id="hud" aria-hidden="true"></canvas>' +
        /* les six univers : chaque cap est un logo qui flotte à l'horizon */
        '<div class="dk-wps">' + S.worlds.map((m, i) =>
          '<button type="button" class="wp" style="--o:' + (m.o || 1) + '" data-i="' + i + '" tabindex="-1" aria-label="' + esc(m.label) + '" hidden>' +
            (m.logo ? '<span class="lg"><img src="' + esc(m.logo) + '" alt="" draggable="false"><b class="sh" aria-hidden="true" style="-webkit-mask-image:url(' + esc(m.logo) + ');mask-image:url(' + esc(m.logo) + ')"></b></span>'
                    : '<span class="lg ph"><b>' + esc(m.code) + "</b><small>" + esc(S.v2.logoTodo) + "</small></span>") +
            '<span class="nm">' + esc(m.label) + "</span></button>").join("") + "</div>" +
        '<div class="dk-mets"></div>' +
        '<div class="dk-pillar l" aria-hidden="true"></div><div class="dk-pillar r" aria-hidden="true"></div>' +
        '<button type="button" class="dk-arrow l"><i aria-hidden="true">‹</i><span><small>' + esc(S.volUi[0]) + '</small><b id="volG"></b></span></button>' +
        '<button type="button" class="dk-arrow r"><span><small>' + esc(S.volUi[1]) + '</small><b id="volD"></b></span><i aria-hidden="true">›</i></button>' +
        dash +
        '<div class="dk-tgt" id="tgBody" aria-live="polite"></div>' +
        '<p class="dk-prompt" id="dkPrompt" aria-hidden="true"></p>' +
        '<div class="dk-coach" id="dkCoach" hidden></div>' +
      "</section>" +
      /* l'Œil : toujours joignable, il porte aussi les phrases du copilote */
      (S.eye.on
        ? '<a class="dk-eye" data-oracle href="' + esc(eyeHref()) + '" aria-label="' + esc(S.v2.eyeTip) + '"><span class="co"><b>' + esc(S.v2.questions) + '</b><span class="co-line" id="coLine" aria-live="polite"></span><span class="co-heard" id="coHeard"></span></span><img src="img/oeil.webp" alt="" width="64" height="64" draggable="false"></a>'
        /* sans l'Œil : il ne reste que la bulle du copilote, en bas à droite */
        : '<div class="dk-eye off"><span class="co"><span class="co-line" id="coLine" aria-live="polite"></span><span class="co-heard" id="coHeard"></span></span></div>') +
      /* v10.3.0 : l'interface de Tactical OS autour des pages (missions à gauche, radar à droite, bandeau en bas) */
      '<nav class="missions os" aria-label="' + esc(K.tabs) + '"><h2><span>' + tr("MISSIONS") + '</span><span>' + pad(S.missions.length) + "</span></h2>" +
        '<ul class="mlist">' + S.missions.map((m, i) =>
          '<li><a class="mi" href="#' + m.id + '" data-i="' + i + '"><span class="n">' + m.n + '</span><span class="l">' + esc(m.label) + '</span><span class="s"><span>' + esc(m.sub) + '</span><span class="jp" aria-hidden="true">' + m.jp + "</span></span></a></li>").join("") + "</ul>" +
        '<button type="button" class="os-back"><span aria-hidden="true">‹</span>' + esc(K.back) + "<kbd>" + esc(S.os.keys[S.os.keys.length - 1][0]) + "</kbd></button></nav>" +
      '<aside class="tele os" aria-hidden="true"><h2><span>' + tr("RADAR") + '</span><span>' + esc(S.os.ops) + " " + pad(S.operations.list.length) + "</span></h2>" +
        '<div class="radar"><canvas id="radar"></canvas></div><ul class="tlist">' +
          "<li><span>" + tr("POSITION") + "</span><b>50°11′N 05°34′E</b></li><li><span>" + tr("BASE") + "</span><b>LA ROCHE-EN-ARDENNE</b></li><li><span>" + esc(S.os.relay) + "</span><b>" + esc(S.os.bxl) + "</b></li>" +
          '<li><span>' + tr("MISSION") + '</span><b id="tMis">--</b></li><li><span>' + esc(S.os.sound) + '</span><b id="tSnd"></b></li><li><span>' + tr("VISION") + '</span><b id="tMode"></b></li></ul>' +
        "<div><h2><span>" + tr("SIGNAL") + "</span><span>" + tr("STABLE") + "</span></h2>" + '<div class="sigbars" id="sigbars">' + "<i></i>".repeat(16) + "</div></div></aside>" +
      '<footer class="hud-bot os" aria-hidden="true"><div class="ticker"><span>' + esc(S.os.ticker.repeat(4)) + '</span></div><div class="keys">' + S.os.keys.map(k => "<span><kbd>" + esc(k[0]) + "</kbd>" + esc(k[1]) + "</span>").join("") + "</div></footer>" +
      /* en-tête du panneau : les sept pages du studio en onglets, plus précédent / suivant */
      '<main class="panel glass" id="panel" tabindex="-1" aria-label="' + esc(S.v2.site) + '" hidden><div class="gl-head">' +
        '<button type="button" class="gl-step" data-step="-1" aria-label="' + tr("Page précédente") + '">‹</button>' +
        '<nav class="gl-tabs" aria-label="' + esc(K.tabs) + '">' + S.missions.map((m, i) =>
          '<a href="#' + m.id + '" data-i="' + i + '"><small>' + m.n + "</small>" + esc(m.label) + "</a>").join("") + "</nav>" +
        '<button type="button" class="gl-step" data-step="1" aria-label="' + tr("Page suivante") + '">›</button>' +
        '<button type="button" class="hud-btn" id="glClose"><span class="lg">' + esc(K.back) + ' <kbd>' + tr("ÉCHAP") + '</kbd></span><span class="sm">' + esc(K.close) + "</span></button></div>" +
        '<div class="scanbar" aria-hidden="true"></div><div class="pin" id="pin"></div></main>';

    $("#cmd").innerHTML =
      '<form class="cmd-box" autocomplete="off" tabindex="-1"><label class="vh" for="cmdIn">' + esc(K.command) + "</label>" +
      '<input id="cmdIn" type="text" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="cmdList" aria-autocomplete="list" placeholder="' + esc(K.cmdPlaceholder) + '">' +
      '<ul id="cmdList" role="listbox" aria-label="' + esc(K.command) + '"></ul>' +
      '<p class="cmd-hint" aria-hidden="true">' + esc(K.cmdHint) + "</p></form>";

    const cs = getComputedStyle(document.body);
    FONT_MONO = cs.getPropertyValue("--mono") || FONT_MONO;
    FONT_HUD = cs.getPropertyValue("--hud") || FONT_HUD;
    if (document.fonts && document.fonts.load) document.fonts.load('400 18px "SV Text"').catch(() => {});
    D.wps = $$(".wp");
    /* le vol : les logos sont dans l'espace, on va de l'un à l'autre (js/vol.js) */
    if (window.Vol && window.Vol.init($("#vol"), S.worlds.map(m => ({ src: m.logo, r: m.ar || 1, o: m.o || 1 })), {
      ordre: L6.ord, pause: () => D.open || !!D.world || !$("#cmd").hidden || !$("#trans").hidden,
      vroum: d => { if (current === "hq" && !D.open && !D.world) Sfx.warp(d); },
      arrive: e => { if (e !== "groupe" && !D.open && !D.world) coachShow(); if (e !== "groupe" && !D.open && !D.world) { Sfx.lock(); if (D.veutEntrer) { D.veutEntrer = false; engage(); } } },
      perdu: () => { document.body.classList.remove("vol"); D.wps.forEach(b => { b.style.width = b.style.height = ""; }); deckSize(); }
    })) document.body.classList.add("vol");

    /* caps : pare-brise, flèches, liste */
    $(".dk-wps").addEventListener("click", e => {
      const b = e.target.closest(".wp"); if (!b) return;
      const i = +b.dataset.i;
      if (i === D.sel) engage(); else selectWp(i);
    });
    $(".dk-dash").addEventListener("mouseover", e => { const a = e.target.closest("a"); if (a && a !== D.mn) { D.mn = a; Sfx.move(); } });
    $(".dk-dash").addEventListener("click", e => { if (e.target.closest("a")) Sfx.select(); });
    { const mn = $(".dk-menu"); mn.addEventListener("wheel", e => { if (mn.scrollWidth > mn.clientWidth) e.stopPropagation(); }, { passive: true }); }
    $(".dk-arrow.l").addEventListener("click", () => stepWp(-1));
    $(".dk-arrow.r").addEventListener("click", () => stepWp(1));
    $("#tgBody").addEventListener("click", e => { if (e.target.closest("[data-engage]")) { e.preventDefault(); engage(); } });
    [$("#glClose"), $(".os-back")].forEach(b => b.addEventListener("click", () => { Sfx.back(); location.hash = "#vol"; }));
    $(".missions.os").addEventListener("mouseover", e => { const a = e.target.closest(".mi"); if (a && a !== D.mi) { D.mi = a; Sfx.move(); } });
    $(".missions.os").addEventListener("click", e => { if (e.target.closest(".mi")) Sfx.select(); });
    const barres = $$("#sigbars i"), signal = () => { if (!D.open || document.hidden) return; const n = RM ? 13 : 11 + Math.round(Math.random() * 5); barres.forEach((b, i) => b.classList.toggle("on", i < n)); tele(); };
    D.signal = signal; setInterval(signal, 900);
    /* les visuels des opérations arrivent pendant qu'on vole : la page s'ouvre déjà pleine */
    if (!(navigator.connection && navigator.connection.saveData)) setTimeout(() => S.operations.list.forEach((p, i) => setTimeout(() => { const im = new Image(); im.decoding = "async"; im.src = pic(p.imgs[0]); }, i * 120)), 3500);
    $$("#panel .gl-step").forEach(b => b.addEventListener("click", () => stepMission(+b.dataset.step)));
    /* page d'univers : retour, univers précédent ou suivant, lien pas encore branché */
    $("#world").addEventListener("click", e => {
      if (e.target.closest("#wlBack")) { backToDeck(); return; }
      const st = e.target.closest("[data-w]"); if (st) { Sfx.turn(); stepWp(+st.dataset.w); return; }
      if (e.target.closest("[data-soon]")) { Sfx.back(); toast(S.v2.soon); return; }
      const pk = e.target.closest("[data-pk]"); if (pk) { galGo(+pk.dataset.pk, true); return; }
      if (e.target.closest("[data-bas]")) { const w = $("#world"); w.scrollTo({ top: $(".wl-hero", w).offsetHeight, behavior: RM ? "auto" : "smooth" }); return; }
      const pp = e.target.closest("[data-p]"); if (pp) { const g = pp.classList.contains("wl-hit") ? e.clientX - hitX : 0; galStep(Math.abs(g) > 40 ? (g < 0 ? 1 : -1) : +pp.dataset.p, true); return; }
    });
    /* à la souris aussi, on fait glisser la grande image */
    let hitX = 0; $("#world").addEventListener("pointerdown", e => { hitX = e.clientX; });
    /* au doigt : on glisse sur la photo pour passer à la suivante */
    let tsx = 0, tsy = 0, tsOk = false;
    $("#world").addEventListener("touchstart", e => { const t = e.touches[0]; tsx = t.clientX; tsy = t.clientY; tsOk = GAL.n > 1 && !e.target.closest("a,button") && (e.target.closest(".wl-hero") ? true : !$("#world").classList.contains("film") && (innerWidth > 860 || tsy < innerHeight * .5)); }, { passive: true });
    $("#world").addEventListener("touchend", e => {
      if (!tsOk) return;
      const t = e.changedTouches[0], dx = t.clientX - tsx, dy = t.clientY - tsy;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.8) galStep(dx < 0 ? 1 : -1, true);
    }, { passive: true });
    $("#skipNav").addEventListener("click", () => {
      const t = D.open ? $("#panel") : D.world ? $("#world .wl-go") : $(".dk-arrow.r");
      t && t.focus();
    });

    /* glisser sur le pare-brise pour changer de cap */
    const wind = $(".dk-wind"); let sx0 = null;
    wind.addEventListener("pointerdown", e => { if (!e.target.closest("button,a,.mt,.dk-dash")) { sx0 = e.clientX; D.push = true; } });
    wind.addEventListener("pointerup", e => { D.push = false; if (sx0 !== null && Math.abs(e.clientX - sx0) > 44) stepWp(e.clientX < sx0 ? 1 : -1); sx0 = null; });
    wind.addEventListener("pointercancel", () => { sx0 = null; D.push = false; });
    wind.addEventListener("pointerleave", () => { D.push = false; });
    /* molette ou pavé tactile : un cran = un cap. Dans une page du site officiel,
       seul le geste horizontal tourne, pour ne pas bloquer le défilement de la page. */
    let wAcc = 0, wLock = 0, wLast = 0;
    wind.addEventListener("wheel", e => {
      if (D.open || D.world) return;
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (EMBED && !horiz) return;
      e.preventDefault();
      const now = performance.now();
      if (now < wLock) return;
      if (now - wLast > 240) wAcc = 0;
      wLast = now;
      wAcc += horiz ? e.deltaX : e.deltaY;
      if (Math.abs(wAcc) >= 50) { stepWp(wAcc > 0 ? 1 : -1); wAcc = 0; wLock = now + 420; }
    }, { passive: false });
    addEventListener("pointermove", e => {
      if (current !== "hq" || e.pointerType === "touch") return;
      D.mx = e.clientX / innerWidth - .5; D.my = e.clientY / innerHeight - .5;
    });

    /* voix, micro, menu */
    $$(".vox", $("#hq")).forEach(b => b.addEventListener("click", toggleVoice));
    $$(".mic", $("#hq")).forEach(b => b.addEventListener("click", () => { if (Voice.listening) Voice.stop(); else talkStart(); }));
    $$(".cmdb", $("#hq")).forEach(b => b.addEventListener("click", openCmd));
    const cmd = $("#cmd"), cf = $("#cmd form"), ci = $("#cmdIn"), cl = $("#cmdList");
    cf.addEventListener("submit", e => { e.preventDefault(); cmdRun(CMD.sel); });
    ci.addEventListener("input", () => { CMD.sel = 0; cmdRender(); });
    ci.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cmdMove(e.key === "ArrowDown" ? 1 : -1); }
      else if (e.key === "Tab") { e.preventDefault(); cmdMove(e.shiftKey ? -1 : 1); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeCmd(true); }
    });
    /* clic sur le fond : fermer ; clic dans la liste : garder le curseur dans le champ */
    cmd.addEventListener("mousedown", e => { if (e.target === cmd) closeCmd(true); else if (e.target !== ci) e.preventDefault(); });
    cl.addEventListener("click", e => { const li = e.target.closest("[role=option]"); if (li) cmdRun(+li.dataset.i); });
    cl.addEventListener("mousemove", e => {
      const li = e.target.closest("[role=option]");
      if (li && +li.dataset.i !== CMD.sel) { CMD.sel = +li.dataset.i; cmdPaint(); }
    });


    const fmt = new Intl.DateTimeFormat("fr-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const clk = () => { const c = $("#clk"); if (c) c.textContent = fmt.format(new Date()); };
    clk(); setInterval(clk, 1000);
    selectWp(D.sel, true);
    D.hdg = WPH[D.sel];
  }

  const vus = {};                                       /* vidéo du logo visé : chargée d'avance, une seule fois */
  function prechargeTr(w) {
    const t = w && S.transitions[w.tr];
    if (RM || !t || !t.src || vus[t.src]) return;
    vus[t.src] = 1; fetch(t.src).catch(() => {});
  }
  function selectWp(i, silent) {
    prechargeTr(S.worlds[(i + S.worlds.length) % S.worlds.length]);
    D.sel = ((i % NW) + NW) % NW;
    const m = S.worlds[D.sel];
    D.wps.forEach((b, j) => b.classList.toggle("sel", j === D.sel));
    $("#tgBody").innerHTML =
      '<p class="tg-n"><b>' + pad(D.sel + 1) + " / " + pad(NW) + "</b><span>" + esc(m.tag) + "</span></p>" +
      '<a class="btn solid" data-engage href="#u-' + m.id + '">' + esc(S.deck.engage) + ' <kbd>↵</kbd></a>';
    $("#dkPrompt").textContent = tr("CAP") + " " + deg3(WPH[D.sel]) + " · " + m.label + " · " + S.deck.prompt;
    $("#volG").textContent = S.worlds[(D.sel + NW - 1) % NW].label; $("#volD").textContent = S.worlds[(D.sel + 1) % NW].label;
    D.veutEntrer = false;
    if (volOn()) { if (silent || D.open || D.world) window.Vol.sel = D.sel; else window.Vol.vers(D.sel); }
    if (!silent) { Sfx.turn(); D.settle = !volOn(); }
  }
  const volOn = () => !!(window.Vol && window.Vol.ok);
  function stepWp(d) {
    selectWp(D.sel + d);
    if (D.world) location.hash = "#u-" + S.worlds[D.sel].id;
  }
  /* dans les pages du studio : page précédente ou suivante */
  function stepMission(d) {
    const n = S.missions.length, i = Math.max(0, S.missions.findIndex(m => m.id === curMission));
    location.hash = "#" + S.missions[((i + d) % n + n) % n].id;
  }
  function engage() {
    const m = S.worlds[D.sel];
    coachDone();
    if (RM) { location.hash = "#u-" + m.id; return; }
    if (D.going) return;                                /* un seul départ à la fois */
    if (volOn() && window.Vol.etat !== "repos") {       /* encore loin : on vole d'abord jusqu'au logo, puis on entre */
      D.veutEntrer = true; if (window.Vol.etat !== "vol") window.Vol.vers(D.sel); return;
    }
    D.going = true; D.wpGo = true; D.boost = 1; D.warpT = .62; Sfx.warp(.6); Sfx.cue("enter", { gain: .32 });
    copilot(S.deck.toward + " " + m.say + ".", true);
    later(() => { transition(m.tr || "T5", () => { D.going = false; location.hash = "#u-" + m.id; }); }, 600);
  }
  function goCap(i) { location.hash = "#" + S.missions[i].id; }
  function backToDeck() { Sfx.back(); transition("T6", () => { location.hash = "#vol"; }); }

  /* aide de première visite : trois gestes, montrés une seule fois */
  function coachShow() {
    const el = $("#dkCoach");
    if (!el || store.get("sv8.coach") === "1") return;
    const C = S.deck.coach;
    el.innerHTML = (touch ? C.touch : C.keys).map(([a, b]) => "<span><b>" + esc(a) + "</b> " + esc(b) + "</span>").join('<i class="sep" aria-hidden="true">·</i>') +
      (tiltCan() && !TILT.on ? '<button type="button" class="alt" data-tilt>' + esc(S.deck.tilt.cta) + "</button>" : "") +
      '<button type="button" data-ok>' + esc(C.ok) + "</button>";
    el.hidden = false;
    $("[data-ok]", el).addEventListener("click", coachDone);
    const tb = $("[data-tilt]", el);
    if (tb) tb.addEventListener("click", () => { tiltOn(); coachDone(); });
  }
  function coachDone() {
    const el = $("#dkCoach");
    if (el && !el.hidden) { el.hidden = true; store.set("sv8.coach", "1"); }
  }

  /* le copilote écrit sa phrase, et la dit si la voix est active */
  let coIv = 0;
  function copilot(text, speak) {
    const el = $("#coLine"); if (!el) return;
    clearInterval(coIv);
    if (RM) el.textContent = text;
    else { let i = 0; coIv = setInterval(() => { i += 2; el.textContent = text.slice(0, i); if (i >= text.length) clearInterval(coIv); }, 20); }
    if (speak) Sfx.radio();
    if (speak) Voice.speak(text);
    const eye = $(".dk-eye"); if (eye) { eye.classList.add("say"); clearTimeout(copilot.t); copilot.t = setTimeout(() => eye.classList.remove("say"), Math.min(9000, 2600 + text.length * 60)); }
  }
  Voice.on_("talk", v => {
    $("#snd").classList.toggle("talk", v);
    const s = $("#coState"); if (s && !Voice.listening) s.textContent = v ? S.deck.states.talk : S.deck.states.idle;
  });
  Voice.on_("voices", () => paintVoice());
  Voice.on_("listen", v => {
    $$(".mic").forEach(b => b.classList.toggle("on", v));
    const s = $("#coState"); if (s) s.textContent = v ? S.deck.states.listen : S.deck.states.idle;
    if (v) { const h = $("#coHeard"); if (h) h.textContent = "…"; Sfx.tick(); }
  });
  Voice.on_("heard", (txt, final) => {
    const h = $("#coHeard"); if (h) h.textContent = "« " + txt.trim() + " »";
    if (!final) return;
    if (current === "oracle") window.Oracle.hear(txt); else if (current === "hq") runIntent(txt);
  });
  Voice.on_("error", code => {
    if (current !== "hq") return;
    if (/not-allowed|service-not-allowed|indisponible/.test(code)) { copilot(S.deck.micDenied, false); openCmd(); }
  });

  function talkStart() {
    if (!Voice.canListen) { if (current === "hq") { copilot(S.deck.noMic, false); openCmd(); } return; }
    Voice.listen();
  }
  window.SVTalk = () => { if (Voice.listening) Voice.stop(); else talkStart(); };
  /* ---- son : un seul interrupteur, toujours visible, coupe les effets ET la voix ---- */
  function paintSound() {
    const b = $("#snd"), on = Sfx.on, L = S.sound, t = on ? L.off : L.on;
    b.dataset.on = on ? "1" : "0";
    b.title = on ? L.offTip : L.onTip;
    b.setAttribute("aria-label", on ? L.offTip : L.onTip);
    $(".lb", b).innerHTML = '<span class="v">' + esc(t[0]) + "</span>" + esc(t[1]);
    sndPlace();
    paintVoice();
    if (current === "title") tPaint(false);
  }
  /* la place réservée au bouton du son suit sa vraie largeur : le mot change avec la langue (v10.5.0) */
  function sndPlace() { const w = $("#snd").offsetWidth; if (w) document.documentElement.style.setProperty("--sndw", (w + 12) + "px"); }
  addEventListener("resize", sndPlace);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sndPlace);
  function paintVoice() {
    const on = Voice.on && Sfx.on, any = Voice.voices().length > 0;
    $$(".vox").forEach(b => { b.setAttribute("aria-pressed", on); $("b", b).textContent = on ? "ON" : "OFF"; b.hidden = !any; });
  }
  function setSound(on, quiet) {
    if (on !== Sfx.on) Sfx.toggle(on);
    if (on && current === "hq") Sfx.hum(true);
    Voice.mute(!on);
    if (window.Radio) window.Radio.sound(on);
    paintSound();
    if (!quiet) toast(on ? S.sound.toastOn : S.sound.toastOff);
  }
  function toggleSound() { setSound(!Sfx.on); }
  function toggleVoice() {
    if (!Voice.voices().length) { copilot(S.deck.voiceNone, false); return; }
    const want = !(Voice.on && Sfx.on);
    if (want && !Sfx.on) setSound(true, true);      /* demander la voix, c'est demander le son */
    Voice.toggle(want);
    paintVoice();
    toast(want ? S.deck.voiceOn : S.deck.voiceOff);
    if (want) copilot(S.deck.voiceHello, true);
  }

  /* ---- le menu : tout le site dans une liste filtrable (clavier, souris, doigt) ---- */
  const CMD = { items: [], sel: 0, mode: "main", opener: null };
  function cmdAll() {
    const M = S.deck.menu, out = [];
    if (CMD.mode === "voices") {
      out.push({ g: M.voices, label: "← " + M.voiceBack, keep: true, run: () => { CMD.mode = "main"; } });
      Voice.voices().forEach(v => out.push({
        g: M.voices, label: v.name, hint: v.lang + (v.current ? " · " + M.voiceCurrent : ""), keep: true,
        run: () => {
          Voice.choose(v.name);
          if (!Sfx.on) setSound(true, true);
          Voice.toggle(true); paintVoice();
          copilot(S.deck.voiceHello, true);
        }
      }));
      return out;
    }
    S.worlds.forEach((w, i) => out.push({ g: S.v2.worlds, n: pad(i + 1), label: w.label, hint: w.tag, kw: w.say + " " + w.code + " " + w.id, run: () => { location.hash = "#u-" + w.id; } }));
    if (S.eye.on) out.push({ g: S.v2.questions, label: S.v2.questions, hint: S.v2.eyeTip, kw: "oeil oracle question prix tarif devis aide eye oog ojo", run: oracleGo });
    else out.push({ g: S.v2.contact, label: S.v2.contact, hint: S.v2.contactTip, kw: "contact question prix tarif devis aide mail telephone ecrire liaison", run: () => { location.hash = "#liaison"; } });
    S.missions.forEach((m, i) => out.push({ g: M.caps, n: m.n, label: m.label, hint: m.sub, kw: m.say + " " + m.desc, run: () => goCap(i) }));
    if (D.open || D.world) out.push({ g: M.actions, label: M.back, kw: "fermer retour vol", run: () => { location.hash = "#vol"; } });
    out.push({ g: M.actions, label: Sfx.on ? M.soundOff : M.soundOn, kw: "son silence muet audio stop", run: toggleSound });
    if (Voice.voices().length) {
      out.push({ g: M.actions, label: (Voice.on && Sfx.on) ? M.voiceOff : M.voiceOn, kw: "voix parler copilote", run: toggleVoice });
      out.push({ g: M.actions, label: M.voicePick, hint: Voice.current, kw: "voix changer choisir", keep: true, run: () => { CMD.mode = "voices"; } });
    }
    VORDER.forEach(v => out.push({ g: M.vision, label: S.deck.vision.modes[v], hint: v === vision ? S.deck.vision.current : "", kw: "vision mode couleur " + v, run: () => setVision(v) }));
    if (tiltCan()) out.push({ g: M.actions, label: TILT.on ? S.deck.tilt.menuOff : S.deck.tilt.menuOn, kw: "gyroscope pencher incliner telephone", run: () => { if (TILT.on) tiltOff(); else tiltOn(); } });
    out.push({ g: M.actions, label: M.oath, kw: "serment nightwatch", run: () => go("#serment") });
    out.push({ g: M.actions, label: M.title, kw: "accueil titre debut entree", run: () => go("#") });
    S.langs.forEach(([c, n]) => out.push({ g: S.v2.lang, label: n, hint: c === S.lang ? S.deck.vision.current : "", kw: "langue language taal idioma " + c, run: () => { if (c !== S.lang) setLang(c); } }));
    if (S.home && S.home.url) out.push({ g: M.actions, label: S.home.label + " ↗", kw: "site officiel studio", run: () => { window.open(S.home.url, "_top"); } });
    return out;
  }
  function cmdRender() {
    const ci = $("#cmdIn"), raw = ci.value.trim(), q = Voice.norm(raw), all = cmdAll();
    let items = q ? all.filter(it => Voice.norm([it.n, it.label, it.hint, it.kw].filter(Boolean).join(" ")).includes(q)) : all;
    if (q && !items.length && CMD.mode === "main") items = [{ g: S.deck.menu.actions, label: S.deck.menu.ask + " : « " + raw + " »", run: () => runIntent(raw) }];
    CMD.items = items;
    if (CMD.sel >= items.length) CMD.sel = 0;
    let g = null, html = "";
    items.forEach((it, i) => {
      if (it.g !== g) { g = it.g; html += '<li class="cg" role="presentation">' + esc(g) + "</li>"; }
      html += '<li role="option" id="cmdO' + i + '" data-i="' + i + '">' + (it.n ? '<span class="n">' + it.n + "</span>" : "") +
        "<span>" + esc(it.label) + "</span>" + (it.hint ? "<small>" + esc(it.hint) + "</small>" : "") + "</li>";
    });
    $("#cmdList").innerHTML = html;
    cmdPaint(true);
  }
  function cmdPaint(scroll) {
    $$("#cmdList [role=option]").forEach((li, i) => {
      li.setAttribute("aria-selected", i === CMD.sel);
      if (scroll && i === CMD.sel) li.scrollIntoView({ block: "nearest" });
    });
    $("#cmdIn").setAttribute("aria-activedescendant", CMD.items.length ? "cmdO" + CMD.sel : "");
  }
  function cmdMove(d) { const n = CMD.items.length; if (!n) return; CMD.sel = (CMD.sel + d + n) % n; cmdPaint(true); Sfx.move(); }
  function cmdRun(i) {
    const it = CMD.items[i]; if (!it) return;
    if (it.keep) {                                   /* reste ouvert : sous-menu des voix, essai d'une voix */
      const mode = CMD.mode; it.run();
      if (CMD.mode !== mode) { CMD.sel = 0; $("#cmdIn").value = ""; }
      cmdRender(); return;
    }
    closeCmd(); Sfx.select(); it.run();
  }
  function openCmd() {
    const c = $("#cmd");
    if (!c.firstChild || current !== "hq" || !$("#dossier").hidden) return;
    CMD.mode = "main"; CMD.sel = 0; CMD.opener = document.activeElement;
    c.hidden = false;
    const i = $("#cmdIn"); i.value = ""; cmdRender();
    (touch ? $(".cmd-box", c) : i).focus({ preventScroll: true });   /* au doigt : pas de clavier qui masque la liste */
    visPaint();
  }
  function closeCmd(restore) {
    const c = $("#cmd"); if (!c || c.hidden) return;
    c.hidden = true;
    visPaint();
    if (restore && CMD.opener && CMD.opener.isConnected && CMD.opener !== document.body) CMD.opener.focus({ preventScroll: true });
  }

  function runIntent(txt) {
    const it = Voice.intent(txt);
    const h = $("#coHeard"); if (h) h.textContent = "« " + String(txt).trim() + " »";
    if (it.type === "mission") {
      location.hash = "#" + it.id;
    } else if (it.type === "oracle") oracleGo();
    else if (it.type === "back") { if (D.open || D.world) { Sfx.back(); location.hash = "#vol"; } else copilot(S.deck.inFlight, true); }
    else if (it.type === "next") { if (D.open) stepMission(1); else stepWp(1); }
    else if (it.type === "prev") { if (D.open) stepMission(-1); else stepWp(-1); }
    else if (it.type === "engage") { if (!D.open && !D.world) engage(); }
    else if (it.type === "vis") setVision(it.id);
    else if (it.type === "meteor") {
      const m = MET.list.slice().sort((a, b) => Math.abs(a.t - .5) - Math.abs(b.t - .5))[0];
      if (m) { if (RM) location.hash = m.it.href; else metFly(m); } else copilot(S.deck.meteor.none, true);
    }
    else if (it.type === "mute") setSound(false);
    else if (it.type === "help") { copilot(S.deck.help, true); openCmd(); }
    else copilot(S.deck.unknown, true);
  }

  /* ---- météorites : les visuels traversent le pare-brise en nuage de points ---- */
  const MET = { list: [], next: 0, last: 0, items: null, told: false };
  function metItems() {
    if (!MET.items) {
      const M = S.meteors || {};
      MET.items = (M.items && M.items.length) ? M.items
        : S.operations.list.map(p => ({ src: pic(p.imgs ? p.imgs[0] : p.k), label: p.lab, href: "#op-" + p.k }));
      metShuffle();
    }
    return MET.items;
  }
  /* v9.4.0 : ordre tiré au sort à chaque visite, puis rebattu à chaque tour ; jamais deux fois la même image de suite */
  function metShuffle() {
    const a = MET.items, last = a[a.length - 1];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.length > 1 && MET.next && a[0] === last) a.push(a.shift());
  }
  /* poussière en deux bras de spirale autour du visuel : l'effet galaxie */
  function metDust(n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const r = .58 + Math.pow(Math.random(), .7) * .75;
      out.push([r, (i % 2 ? Math.PI : 0) + r * 3.4 + (Math.random() - .5) * .9]);
    }
    return out;
  }
  function metSpawn(now) {
    const items = metItems();
    if (MET.next && MET.next % items.length === 0) metShuffle();
    const it = items[MET.next % items.length];
    MET.next++; MET.last = now;
    FX.cloud(it.src, 1100).then(c => {
      if (current !== "hq" || D.open || D.world) return;
      const left = MET.next % 2 === 0, lane = (MET.next % 3) / 3, el = document.createElement("a");   /* côtés alternés, trois couloirs */
      el.className = "mt"; el.href = it.href; el.tabIndex = -1;
      el.setAttribute("aria-label", it.label + " — " + S.deck.meteor.hint);
      el.innerHTML = '<img src="' + esc(it.src) + '" alt=""><span><b>' + esc(it.label) + "</b>" + esc(S.deck.meteor.hint) + "</span>";
      /* profondeur : 0 = loin (petit, lent, pâle), 1 = près (grand, rapide). Un sur quatre est un bolide. */
      const z = Math.random(), fast = Math.random() < .26;
      const m = { it, c, el, t: 0, z, fast, hover: false, fly: 0, x: 0, y: 0, w: 0,
        dur: fast ? 5 + Math.random() * 2.5 : 24 - z * 11 + Math.random() * 5,
        x0: left ? -.18 : 1.18, x1: left ? 1.18 : -.18, y0: .12 + lane * .2 + Math.random() * .06, y1: .18 + (1 - lane) * .32 + Math.random() * .06,
        s0: .26 + z * .3, s1: .5 + z * .72, rot: (Math.random() - .5) * .3, spin: (Math.random() - .5) * (fast ? .5 : .14),
        dust: metDust(22 + Math.round(z * 30)), dsp: (Math.random() < .5 ? -1 : 1) * (.12 + Math.random() * .2) };
      el.addEventListener("mouseenter", () => { m.hover = true; Sfx.ping(); });
      el.addEventListener("mouseleave", () => { m.hover = false; });
      el.addEventListener("focus", () => { m.hover = true; });
      el.addEventListener("blur", () => { m.hover = false; });
      el.addEventListener("click", e => {
        if (e.metaKey || e.ctrlKey || RM) { Sfx.select(); return; }
        e.preventDefault();
        metFly(m);
      });
      $(".dk-mets").appendChild(el);
      MET.list.push(m);
      MET.list.sort((a, b) => a.z - b.z);                 /* les plus lointains dessinés d'abord */
      if (!MET.told) { MET.told = true; later(() => { if (current === "hq" && !D.open) copilot(S.deck.meteor.intro, false); }, 5200); }
    }).catch(() => {});
  }
  /* on fonce vers le visuel choisi : il grossit jusqu'à nous, puis son dossier s'ouvre */
  function metFly(m) {
    if (m.fly || D.going) return;
    D.going = true; m.fly = performance.now(); m.fx = m.x; m.fy = m.y; m.fw = m.w;
    m.el.classList.add("fly");
    D.warpT = .6; Sfx.select(); Sfx.warp(.55);
  }
  function metClear() { MET.list.forEach(m => m.el.remove()); MET.list = []; }
  function metTick(dt, g, W, H, ink) {
    const now = performance.now();
    if (D.open || D.world) { if (MET.list.length) metClear(); return; }
    const calme = !volOn() || window.Vol.etat === "repos";      /* pas de visuels pendant l'arrivée ni pendant un vol */
    if (!RM && !D.going && calme && MET.list.length < (volOn() ? (W < 700 ? 1 : 2) : 5) && now - MET.last > (MET.list.length ? 2600 + MET.list.length * 700 : 1800)) metSpawn(now);
    const base = Math.max(Math.min(W * .2, H * .46), Math.min(W * .4, 150)) * (volOn() ? .62 : 1), pal = VISION[vision].m5;
    for (let i = 0; i < MET.list.length; i++) {
      const m = MET.list[i];
      let x, y, w, fade;
      if (m.fly) {
        const p = Math.min(1, (now - m.fly) / 560), e = p * p;
        if (p >= 1) { D.going = false; location.hash = m.it.href; return; }
        x = m.fx + (W / 2 - m.fx) * e; y = m.fy + (H * (D.hz || .5) - m.fy) * e; w = m.fw * (1 + e * 4.2);
        fade = 1 - Math.max(0, (p - .72) / .28);
      } else {
        m.t += dt / m.dur * (m.hover ? .08 : 1);
        if (m.t >= 1) { m.el.remove(); MET.list.splice(i, 1); i--; continue; }
        const e = m.t;
        x = (m.x0 + (m.x1 - m.x0) * e) * W; y = (m.y0 + (m.y1 - m.y0) * e) * H;
        w = base * (m.s0 + (m.s1 - m.s0) * e);
        fade = Math.max(0, Math.min(1, e / .06, (1 - e) / .06)) * (.5 + m.z * .5);
        m.rot += m.spin * dt;
      }
      m.x = x; m.y = y; m.w = w;
      const h = w * m.c.ratio;
      const vx = (m.x1 - m.x0) * W, vy = (m.y1 - m.y0) * H, vl = Math.hypot(vx, vy) || 1, ux = vx / vl, uy = vy / vl;
      /* traîne : quelques filets derrière le visuel, plus longs pour les bolides */
      g.strokeStyle = "rgba(" + ink + "," + (.2 * fade).toFixed(3) + ")";
      g.beginPath();
      for (let k = -2; k <= 2; k++) {
        const ox = -uy * k * h * .2, oy = ux * k * h * .2, len = w * (.45 + ((k + 2) % 2) * .5) * (m.fast ? 2.4 : 1);
        g.moveTo(x - ux * w * .56 + ox, y - uy * w * .56 + oy);
        g.lineTo(x - ux * (w * .56 + len) + ox, y - uy * (w * .56 + len) + oy);
      }
      g.stroke();
      const cs = Math.cos(m.rot), sn = Math.sin(m.rot), pts = m.c.pts, a0 = (m.hover && !m.fly ? .18 : 1) * fade;
      /* poussière de galaxie : deux bras qui tournent lentement autour du visuel */
      g.fillStyle = "rgba(" + (pal ? pal[1] : ink) + "," + (.5 * a0).toFixed(2) + ")";
      const da = now / 1000 * m.dsp;
      for (let j = 0; j < m.dust.length; j++) {
        const d = m.dust[j], px = Math.cos(d[1] + da) * d[0] * w * .62, py = Math.sin(d[1] + da) * d[0] * w * .3;
        g.fillRect(x + px * cs - py * sn, y + px * sn + py * cs, 1.2, 1.2);
      }
      let bucket = -1;
      for (let j = 0; j < pts.length; j++) {
        const p = pts[j], b = (p[2] * 5) | 0;
        if (b !== bucket) { bucket = b; g.fillStyle = "rgba(" + (pal ? pal[Math.min(4, b)] : ink) + "," + Math.min(1, a0 * (.22 + b * .19)).toFixed(2) + ")"; }
        const px = p[0] * w, py = p[1] * w;
        g.fillRect(x + px * cs - py * sn, y + px * sn + py * cs, 1.5, 1.5);
      }
      const st = m.el.style;
      st.width = w.toFixed(1) + "px"; st.height = h.toFixed(1) + "px"; st.opacity = fade.toFixed(2);
      st.transform = "translate(" + (x - w / 2).toFixed(1) + "px," + (y - h / 2).toFixed(1) + "px) rotate(" + m.rot.toFixed(3) + "rad)";
    }
  }

  function deckSize() {
    const w = $(".dk-wind"), c = $("#hud"); if (!w || !c) return;
    const r = w.getBoundingClientRect();
    D.dpr = Math.min(2, window.devicePixelRatio || 1);
    D.W = r.width; D.H = r.height; D.top = r.top;
    /* le cockpit : échelle, bas de la vitre, écrans. Repère de l'image : 1456 × 624 */
    { const w = innerWidth, h = innerHeight, we = Math.min(w, Math.max(1456, h * 2.5)),      /* écran très large (32:9) : le cockpit garde ses proportions au milieu, la vitre reste haute */
        k = Math.max(we / 1456, Math.min(h / 624, w / 900)), bande = k < .85, off = bande ? (h < 520 ? 44 : 58) : 0, x0 = w / 2 - 728 * k, y0 = h < 520 ? h - off - 24 - 358 * k : h - 624 * k - off, st = document.documentElement.style, px = (n, v) => st.setProperty(n, v.toFixed(1) + "px");
      px("--ck-x", x0); px("--ck-y", y0); px("--ck-w", 1456 * k); px("--ck-h", 624 * k); px("--vit", h - y0 - 358 * k);
      px("--sy", y0 + 463 * k); px("--sh", 108 * k); px("--sw", 214 * k); px("--ax", x0 + 388 * k); px("--bx", x0 + 855 * k); px("--mx", x0 + 643 * k); px("--mw", 172 * k); st.setProperty("--ck", k.toFixed(3));
      document.body.classList.toggle("ckb", bande); document.body.classList.toggle("ckl", we < w - 1);
      const bas = y0 + 358 * k, petit = w < 860, haut = h < 520 ? 92 : petit ? 158 : 122, hy = bas - Math.max(h < 520 ? 26 : petit ? 118 : 74, (bas - haut) * .19), ciel = hy - haut, hs = Math.min((ciel - (h < 520 ? 18 : 40)) * .95, w * .5 / 1.22, we < w - 1 ? 420 : 330);
      D.vit = bas;
      if (volOn()) window.Vol.taille(w, h, { vx: w / 2, vy: haut + (ciel - 26) / 2, f: Math.max(we * .75, h * .62), hy, hSel: hs, haut: ciel }); }
    D.tapes = r.width > 720 && r.height >= 700;       /* vitesse et altitude : seulement quand la fenêtre est assez haute */
    D.hz = r.height < 300 ? .72 : r.width < 700 ? .63 : .57;   /* l'horizon est bas : le ciel est pour les logos */
    if (!volOn()) { D.hz = (D.vit - 74 - r.top) / r.height; D.tapes = false; }      /* sans 3D : la rangée à plat reste au-dessus des boutons de vol */
    logosFit();
    c.width = Math.round(r.width * D.dpr); c.height = Math.round(r.height * D.dpr);
    D.hud = c.getContext("2d");
    Holo.fit();
  }
  /* v10.1.0 : les six logos sont tous affichés, en une rangée centrée (deux rangées de trois sur téléphone).
     Ordre : Studio Visions au milieu, puis les autres dans l'ordre des flèches. Celui qu'on vise grandit sur place. */
  const L6 = { ord: S.worlds.map((_, i) => (i + NW - Math.floor((NW - 1) / 2)) % NW), k: S.worlds.map((_, i) => i ? 0 : 1), r: S.worlds.map(m => (m.ar || 1) * (m.o || 1)) };
  function logosFit() {
    const W = D.W, H = D.H, cy = H * D.hz, grid = W < 1000 && H > W * .75, box = $(".dk-wps");
    L6.grid = grid; L6.rest = grid ? .84 : .74;
    L6.top = H < 420 ? 44 : grid && W < 860 ? 112 : 84;
    L6.bot = cy - (D.tapes ? 80 : grid ? 26 : 18);
    const lab = grid ? 38 : 30, rows = grid ? 2 : 1, hMax = (L6.bot - L6.top) / rows - lab - (grid ? 8 : 26);
    L6.gap = grid ? 0 : Math.max(18, Math.min(64, W * .034));
    const sum = L6.r.reduce((a, x) => a + x, 0), mx = Math.max.apply(null, L6.r);
    const wMax = grid ? (W - 24) / 3 / mx * .96 : (W - 2 * Math.max(20, W * .035) - L6.gap * (NW - 1)) / (sum * L6.rest + mx * (1 - L6.rest));
    L6.h = Math.max(46, Math.min(hMax, wMax, 270)); L6.lab = lab;
    box.style.setProperty("--lgh", L6.h.toFixed(1) + "px");
    box.classList.toggle("grid", grid); box.classList.toggle("few", !grid && W < 1000);      /* pas la place : seul le logo visé garde son nom */
  }
  /* place de chaque logo : la rangée entière reste centrée pendant que le logo visé grandit */
  function logosPlace(dt) {
    const W = D.W, n = L6.ord.length, out = [];
    for (let i = 0; i < n; i++) { const t = i === D.sel ? 1 : 0; L6.k[i] = RM || !dt ? t : L6.k[i] + (t - L6.k[i]) * Math.min(1, dt * 7); }
    const sc = i => L6.rest + (1 - L6.rest) * L6.k[i], dx = RM || L6.grid ? 0 : -D.mx * 18;
    if (L6.grid) {
      const cw = (W - 24) / 3, rh = L6.h + L6.lab + 8, y0 = L6.top + Math.max(0, (L6.bot - L6.top - rh * 2) / 2);
      L6.ord.forEach((i, q) => { const j = (q + n - 1) % n; out[i] = [12 + cw * (j % 3 + .5), y0 + rh * (Math.floor(j / 3) + 1) - 8, sc(i)]; });      /* Studio Visions au milieu de la première rangée */
    } else {
      const w = L6.ord.map(i => L6.r[i] * L6.h * sc(i)), tot = w.reduce((a, x) => a + x, 0) + L6.gap * (n - 1), h = L6.h + L6.lab;
      let x = W / 2 - tot / 2 + dx; const y = L6.top + (L6.bot - L6.top + h) / 2 + 4;
      L6.ord.forEach((i, j) => { out[i] = [x + w[j] / 2, y, sc(i)]; x += w[j] + L6.gap; });
    }
    return out;
  }
  addEventListener("resize", () => { if (current === "hq") { deckSize(); deckTick(0); } });

  function deckLoop(t) {
    if (current !== "hq") { D.raf = 0; return; }
    D.raf = requestAnimationFrame(deckLoop);
    if (document.hidden) return;
    volImage(t);
    const dt = Math.min(.1, (t - D.last) / 1000 || 0);
    if (D.last && t - D.last < 30) return;
    D.last = t;
    deckTick(dt);
  }
  /* chaque image de l'écran : l'espace, puis les noms posés sous les logos */
  let volN = 0, ck = null;
  function volImage(t) {
    if (!volOn() || (D.world && document.body.classList.contains("worlded") && D.warp < .02)) return;
    if (D.open && ++volN % 3) return;
    ck = ck || $(".dk-ck");
    const v = vision === "std" ? null : VISION[vision].ink.split(",").map(x => +x / 255);
    const R = window.Vol.image(t, { warp: D.wpGo ? D.warp * D.warp : D.warp * .35, pousse: D.push && !D.open ? D.boost : 0, mx: D.free ? 0 : D.mx, my: D.my, logos: !D.open && !D.world, teinte: v });
    if (!R) return;
    /* la cabine vibre et recule un peu quand on accélère */
    if (!RM) { const k = R.boost, a = t / 1000; ck.style.transform = k < .01 ? "" : "translate(" + (Math.sin(a * 61) * k * 1.8 + R.bank * 14).toFixed(2) + "px," + (Math.cos(a * 53) * k * 1.6 + k * 5).toFixed(2) + "px) scale(" + (1 + k * .018).toFixed(4) + ")"; }
    D.volR = R; const etroit = innerWidth < 1000, grp = R.etat === "groupe" || R.etat === "arrivee";
    for (let i = 0; i < D.wps.length; i++) {
      const b = D.wps[i], q = R.logos[i], vis = !!q && q.a > .05 && q.x > -q.w && q.x < innerWidth + q.w;
      if (b.hidden === vis) b.hidden = !vis;
      if (!vis) continue;
      const st = b.style, w = Math.max(44, q.w), h = Math.max(44, q.h);
      st.width = w.toFixed(1) + "px"; st.height = h.toFixed(1) + "px";
      st.transform = "translate(" + (q.x - w / 2).toFixed(1) + "px," + (q.y - h / 2 - D.top).toFixed(1) + "px)";
      const nm = b.lastElementChild, o = (grp ? q.w > 46 : i === D.sel || (!etroit && q.z < 36)) && q.z < 90 && !(D.wpGo && D.warp > .1) ? Math.min(1, q.a * 1.1) * (i === D.sel ? 1 : .75) : 0;
      nm.style.opacity = o.toFixed(2);
    }
  }
  function deckTick(dt) {
    D.dt = dt;
    const tilt = TILT.on && TILT.seen && !RM;
    /* pilotage en penchant le téléphone : le roulis fait tourner l'appareil, et le cap le plus proche se sélectionne */
    D.free = false;
    if (tilt && !D.open && !D.going) {
      const r = TILT.roll, dz = 7;
      if (Math.abs(r) > dz) {
        D.free = true;
        D.hdg = (D.hdg + Math.sign(r) * (Math.abs(r) - dz) * 3.2 * dt + 360) % 360;
        let best = D.sel, bd = 999;
        WPH.forEach((w, i) => { const a = Math.abs(adiff(w, D.hdg)); if (a < bd) { bd = a; best = i; } });
        if (best !== D.sel) selectWp(best);
      }
    }
    const d = adiff(WPH[D.sel], D.hdg);
    if (RM) { D.hdg = WPH[D.sel]; D.roll = 0; D.pitch = 0; }
    else {
      if (!D.free) D.hdg = (D.hdg + d * Math.min(1, dt * 3) + 360) % 360;
      const rollT = tilt ? Math.max(-34, Math.min(34, TILT.roll * .9)) : Math.max(-26, Math.min(26, d * .7)) - D.mx * 5;
      D.roll += (rollT - D.roll) * Math.min(1, dt * (tilt ? 7 : 4.5));
      D.pitch += ((tilt ? -TILT.pitch * 1.6 : D.my * 16) - D.pitch) * Math.min(1, dt * 4);
      /* cap atteint : un double bip, une seule fois */
      if (D.settle && !D.free && Math.abs(d) < .8) { D.settle = false; if (!D.open) Sfx.lock(); }
    }
    if (volOn() && D.volR && !tilt) D.roll = D.volR.bank * 57 + D.mx * 5;      /* l'appareil penche avec le vol */
    D.boost = Math.max(0, D.boost - dt * 1.1);
    if (D.push && !D.open) D.boost = Math.min(1, D.boost + dt * 3.2);     /* doigt ou clic maintenu sur le pare-brise : poussée */
    /* voyage : l'intensité monte tant que le compte à rebours court, puis retombe */
    if (D.warpT > 0) { D.warpT -= dt; D.warp += (1 - D.warp) * Math.min(1, dt * 7); }
    else D.warp = Math.max(0, D.warp - dt * 2.4);
    const speed = (D.open ? .22 : .55) + D.boost * 3.2 + D.warp * 6;
    Terrain.cam.yaw = D.hdg * Math.PI / 180;
    Terrain.cam.roll = -D.roll * Math.PI / 180;
    Terrain.cam.pitch = D.pitch;
    Terrain.set({ horizonPx: D.top + D.H * (D.hz || .5), speed, alpha: volOn() ? 0 : D.open ? .45 : 1 });
    Sfx.humSet(speed, D.roll);
    drawHud();
  }


  function drawHud() {
    const g = D.hud, W = D.W, H = D.H; if (!g || !W) return;
    const ink = VISION[vision].ink;
    const c = a => "rgba(" + ink + "," + a + ")";
    const mono = "10.5px " + FONT_MONO, hudF = s => "400 " + s + "px " + FONT_HUD;
    g.setTransform(D.dpr, 0, 0, D.dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const cx = W / 2, my = H * (D.hz || .5), cy = my + D.pitch, ppd = W / 84, pd = H < 300 ? 4.5 : 8;
    g.lineWidth = 1; g.textBaseline = "middle";

    const plat = !volOn();                             /* sans WebGL : l'ancien viseur et la rangée de logos à plat */
    if (plat) {
    /* horizon et échelle de tangage, inclinés avec l'appareil */
    g.save(); g.translate(cx, cy); g.rotate(-D.roll * Math.PI / 180);
    g.strokeStyle = c(.5);
    g.beginPath(); g.moveTo(-W, 0); g.lineTo(-74, 0); g.moveTo(74, 0); g.lineTo(W, 0); g.stroke();
    g.font = mono; g.fillStyle = c(.6);
    for (const p of [-10, -5, 5, 10]) {
      const y = -p * pd, l = p % 10 === 0 ? 62 : 32;
      if (cy + y < L6.bot + 14) continue;                /* jamais sur les noms des logos */
      g.setLineDash(p < 0 ? [6, 5] : []);
      g.beginPath(); g.moveTo(-l - 44, y); g.lineTo(-44, y); g.moveTo(44, y); g.lineTo(l + 44, y); g.stroke();
      if (p % 10 === 0) { g.textAlign = "right"; g.fillText(String(Math.abs(p)), -l - 52, y); g.textAlign = "left"; g.fillText(String(Math.abs(p)), l + 52, y); }
    }
    g.setLineDash([]); g.restore();

    /* voyage : des filets de vitesse partent du point de fuite et s'allongent */
    const wk = Math.max(D.warp, D.boost * .5);
    if (wk > .02) {
      if (!D.streaks) D.streaks = Array.from({ length: 110 }, () => ({ a: Math.random() * Math.PI * 2, p: Math.random(), v: .5 + Math.random() * 1.1 }));
      const R = Math.hypot(W, H) * .56;
      g.lineWidth = 1.2;
      for (const s of D.streaks) {
        s.p += (D.dt || 0) * s.v * (.5 + wk * 2.6);
        if (s.p > 1) { s.p -= 1; s.a = Math.random() * Math.PI * 2; }
        const r0 = (.05 + s.p * s.p) * R, r1 = r0 + (10 + 240 * wk) * (.25 + s.p), ca = Math.cos(s.a), sa = Math.sin(s.a);
        g.strokeStyle = c((wk * Math.min(1, s.p * 2.5) * .85).toFixed(3));
        g.beginPath(); g.moveTo(cx + ca * r0, my + sa * r0); g.lineTo(cx + ca * r1, my + sa * r1); g.stroke();
      }
      g.lineWidth = 1;
    }

    /* vecteur vitesse, fixe au centre */
    g.strokeStyle = c(.95); g.lineWidth = 1.4;
    g.beginPath(); g.arc(cx, my, 7, 0, Math.PI * 2);
    g.moveTo(cx - 26, my); g.lineTo(cx - 7, my); g.moveTo(cx + 7, my); g.lineTo(cx + 26, my); g.moveTo(cx, my - 7); g.lineTo(cx, my - 16);
    g.stroke(); g.lineWidth = 1;
    }

    /* ruban de cap */
    const ty = 46;
    g.strokeStyle = c(.5); g.fillStyle = c(.78); g.textAlign = "center"; g.font = mono;
    const h0 = Math.floor((D.hdg - 44) / 5) * 5;
    for (let a = h0; a <= D.hdg + 44; a += 5) {
      const x = cx + (a - D.hdg) * ppd, k = 1 - Math.min(1, Math.abs(a - D.hdg) / 44);
      const aa = ((a % 360) + 360) % 360;
      g.globalAlpha = Math.pow(k, .6);
      g.beginPath(); g.moveTo(x, ty); g.lineTo(x, ty + (aa % 10 === 0 ? 10 : 5)); g.stroke();
      if (aa % 30 === 0) g.fillText(aa === 0 ? "N" : aa === 90 ? "E" : aa === 180 ? "S" : aa === 270 ? (S.lang === "fr" || S.lang === "es" ? "O" : "W") : String(aa).padStart(3, "0"), x, ty + 22);
    }
    g.globalAlpha = 1;
    WPH.forEach((w, i) => {
      const dd = adiff(w, D.hdg); if (Math.abs(dd) > 44) return;
      const x = cx + dd * ppd;
      g.fillStyle = i === D.sel ? c(1) : c(.4);
      g.beginPath(); g.moveTo(x, ty - 2); g.lineTo(x - 5, ty - 10); g.lineTo(x + 5, ty - 10); g.closePath(); g.fill();
    });
    g.fillStyle = "rgba(0,0,0,.72)"; g.strokeStyle = c(.8);
    g.beginPath(); g.rect(cx - 36, 6, 72, 26); g.fill(); g.stroke();
    g.fillStyle = c(1); g.font = hudF(18); g.fillText(deg3(D.hdg), cx, 20);

    /* rubans de vitesse et d'altitude : valeurs du simulateur de vol, pas des chiffres du studio */
    if (plat && D.tapes) {
      const tape = (x, label, val, unit, right) => {
        g.strokeStyle = c(.3); g.beginPath(); g.moveTo(x, my - 72); g.lineTo(x, my + 72); g.stroke();
        const off = (val % 10) / 10 * 14;
        g.strokeStyle = c(.5);
        for (let i = -5; i <= 5; i++) { const yy = my + i * 14 + off; if (Math.abs(yy - my) > 72) continue; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + (right ? -8 : 8), yy); g.stroke(); }
        const bx = right ? x - 84 : x + 14;
        g.fillStyle = "rgba(0,0,0,.72)"; g.strokeStyle = c(.8);
        g.beginPath(); g.rect(bx, my - 15, 70, 30); g.fill(); g.stroke();
        g.fillStyle = c(1); g.font = hudF(19); g.textAlign = "center"; g.fillText(String(Math.round(val)), bx + 35, my + 1);
        g.font = mono; g.fillStyle = c(.55); g.fillText(label, bx + 35, my - 28); g.fillText(unit, bx + 35, my + 28);
      };
      tape(W * .15, "VIT", 190 + Terrain.speed * 140, "KT", false);
      tape(W * .85, "ALT", 220 + Terrain.alt * 120, "M", true);
    }

    metTick(D.dt || 0, g, W, H, ink);

    /* les six logos des univers dans le pare-brise, tous visibles (logosPlace) */
    const pos = logosPlace(D.dt || 0);
    if (plat) for (let i = 0; i < D.wps.length; i++) {
      const b = D.wps[i], vis = !D.world;
      if (b.hidden === vis) b.hidden = !vis;
      if (vis) {
        const go = i === D.sel && D.wpGo && D.warp > .02, away = D.wpGo && i !== D.sel ? 1 - Math.min(1, D.warp * 1.6) : 1;     /* l'univers engagé grossit : on fonce dessus, les autres s'effacent */
        const [x, y, k] = pos[i];
        b.style.setProperty("--k", k.toFixed(3));
        b.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-100%) scale(" + (go ? 1 + D.warp * D.warp * 4 : 1).toFixed(3) + ")";
        b.style.opacity = go ? (1 - D.warp * .85).toFixed(2) : ((.8 + .2 * L6.k[i]) * away).toFixed(2);
      }
    }
  }

  /* gabarits communs */
  const head = (m, title, sub) =>
    '<header class="sec-head"><p class="sec-label"><span>[' + m.n + "/07] — " + esc(m.label) + '</span><span class="jp">' + m.jp + "</span></p>" +
    '<h1 class="sec-title" data-decode>' + esc(title) + "</h1>" + (sub ? '<p class="sec-sub">' + T(sub) + "</p>" : "") + "</header>";
  const oracleA = cls => S.eye.on
    ? '<a class="btn-oracle ' + (cls || "") + '" data-oracle href="' + esc(eyeHref()) + '"><i></i>' + esc(S.v2.questions) + "</a>"
    : (curMission === "liaison" ? "" : '<a class="btn-oracle ' + (cls || "") + '" href="#liaison"><i></i>' + esc(S.v2.contact) + "</a>");
  const nextBlock = idx => {
    const n = S.missions[(idx + 1) % S.missions.length];
    return '<nav class="next" aria-label="' + tr("Suite") + '"><a class="btn solid" href="#' + n.id + '">' + tr("Page suivante") + " — " + n.n + " " + esc(n.label) + "</a>" + oracleA() + "</nav>";
  };
  const footer = () => {
    const L = S.liaison, F = S.footer;
    return '<footer class="pfoot">' + (F.sign ? '<p class="pf-sign">' + esc(F.sign) + "</p>" : "") + '<div><b class="sv-name">Studio Visions<sup>®</sup></b><p>' + esc(F.line) + "</p></div>" +
      '<div><a href="mailto:' + L.email + '">' + L.email + '</a><br><a href="tel:' + L.phoneHref + '">' + L.phone + "</a><br>" + tr("La Roche-en-Ardenne, Belgique") + "</div>" +
      '<p class="copy">' + esc(F.copy) + '</p><p class="copy sign">' + sig() + (homeA() ? " · " + homeA() : "") + "</p></footer>";
  };

  /* ---------------------------------------------------------------- MISSIONS */
  const BUILD = {
    briefing(m) {
      const b = S.briefing, a = b.agent;
      return head(m, b.title) +
        '<p class="lead">' + T(b.text) + "</p>" +
        '<blockquote class="quote"><p>' + T(b.quote) + "</p><cite>" + esc(b.sign) + "</cite></blockquote>" +
        '<h2 class="h3">' + tr("ÉTAT DES FORCES") + '</h2>' +
        '<div class="stats">' + b.stats.map(s =>
          '<div class="stat"><div class="v">' + esc(s.v) + (s.u ? "<small>" + esc(s.u) + "</small>" : "") + '</div><div class="l">' + esc(s.l) + '</div><div class="gauge"><i></i></div></div>').join("") + "</div>" +
        '<h2 class="h3">' + esc(a.code) + "</h2>" +
        '<article class="dossier-agent"><div class="ph"><img src="' + S.img + a.img + '" alt="' + esc(a.alt) + '" loading="lazy"></div>' +
          '<div class="meta"><span class="code">' + tr("DOSSIER") + ' 001 — ' + esc(a.code) + '</span><span class="nm">' + esc(a.name) + '</span><span class="rl">' + esc(a.role) + "</span><p>" + esc(a.text) + "</p>" +
          "<dl><dt>" + tr("BASE") + "</dt><dd>La Roche-en-Ardenne</dd><dt>" + tr("RELAIS") + "</dt><dd>" + tr("Bruxelles") + "</dd><dt>" + tr("UNITÉ") + "</dt><dd>Studio Visions</dd><dt>" + tr("CANAL") + "</dt><dd>" + S.liaison.email + "</dd></dl></div></article>" +
        '<h2 class="h3">' + tr("UNITÉS DE L'ÉCOSYSTÈME NIGHT WATCH FORCES") + '</h2>' +
        '<div class="units">' + b.units.map(u =>
          '<div class="unit brk"><div class="ins"><span>' + esc(u.n) + "</span></div><h4>" + esc(u.name) + "</h4><p>" + esc(u.l) + "</p></div>").join("") + "</div>" +
        '<h2 class="h3">' + esc(b.alliesLabel) + "</h2>" +
        '<p class="lead">' + esc(b.alliesLine) + '</p><div class="allies">' + b.allies.map(x => "<span>" + T(x) + "</span>").join("") + "</div>";
    },

    arsenal(m) {
      const A = S.arsenal;
      return head(m, A.title, A.sub) +
        '<div class="ars"><div class="slots" role="tablist" aria-label="' + tr("Familles de services") + '">' + A.families.map((f, i) =>
          '<button type="button" class="slot" role="tab" id="slot' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '" aria-controls="adetail" tabindex="' + (i === 0 ? 0 : -1) + '">' +
          '<span class="sn"><span>[' + f.n + ']</span><span class="lv" aria-hidden="true"><i></i><i></i><i></i></span></span>' +
          '<span class="nm">' + esc(f.name) + '</span><span class="ln">' + esc(f.line) + "</span></button>").join("") + "</div>" +
        '<div class="adetail" id="adetail" role="tabpanel" aria-labelledby="slot0"></div></div>' +
        '<h2 class="h3">' + tr("NIVEAUX DE QUALITÉ — CHAQUE BRIQUE EN TROIS") + '</h2>' +
        '<div class="levels">' + A.levels.map((l, i) =>
          '<div class="lvl"><div class="meter" aria-hidden="true">' + [0, 1, 2].map(j => '<i class="' + (j <= i ? "on" : "") + '"></i>').join("") + "</div>" +
          "<small>" + tr("NIVEAU") + " " + l.n + "</small><b>" + esc(l.name) + "</b><p>" + esc(l.l) + "</p></div>").join("") + "</div>" +
        '<p class="lnote">' + esc(A.levelsNote) + "</p>";
    },

    operations(m) {
      const O = S.operations;
      return head(m, O.title, O.sub) +
        '<div class="ops">' + O.list.map((p, i) =>
          '<a class="op" href="#op-' + p.k + '" data-k="' + p.k + '">' +
          '<img src="' + esc(pic(p.imgs ? p.imgs[0] : p.k)) + '" alt="' + esc(p.alt) + '" loading="lazy" decoding="async">' +
          '<span class="ret brk" aria-hidden="true"></span>' +
          '<span class="top" aria-hidden="true"><span class="rec"><i></i>OP-' + pad(i + 1) + "</span><span>" + esc(p.year) + "</span></span>" +
          '<span class="open" aria-hidden="true">' + tr("OUVRIR LE DOSSIER") + '</span>' +
          '<span class="bot"><b>' + esc(p.lab) + "</b><small>" + esc(p.role) + "</small></span></a>").join("") + "</div>" +
        "";
    },

    terrains(m) {
      const Z = S.terrains, n = Z.zones.reduce((t, z) => t + z.jobs.length, 0);
      return head(m, Z.title, Z.sub) +
        '<div class="terr v10"><div class="map" id="map"><div class="mapw" id="mapw">' + contours() +
          Z.zones.map((z, i) => '<button type="button" class="zone" data-z="' + i + '" style="left:' + z.x + "%;top:" + z.y + '%"><i><b>' + z.z + "</b></i><span>" + esc(z.name) + "</span></button>" +
            z.jobs.map((j, k) => { const a = (146 + 248 * (k + .5) / z.jobs.length) * Math.PI / 180, r = 1.02 + (k % 2) * .3;      /* tout autour, sauf sous le nom de la zone */
              return '<button type="button" class="job" tabindex="-1" data-j="' + i + "." + k + '" style="left:' + (z.x + Math.cos(a) * 9.6 * r).toFixed(2) + "%;top:" + (z.y + Math.sin(a) * 11.5 * r).toFixed(2) + '%"><i></i><span>' + esc(j[0]) + "</span></button>"; }).join("")).join("") + "</div>" +
          '<span class="coords tl">' + n + " " + esc(Z.count).toUpperCase() + '</span><span class="coords br">' + esc(Z.help) + "</span>" +
          '<div class="mapz"><button type="button" data-m="+" aria-label="' + tr("Zoomer") + '">+</button><button type="button" data-m="-" aria-label="' + tr("Dézoomer") + '">−</button><button type="button" class="w" data-m="0">' + esc(Z.all) + "</button></div></div>" +
        '<aside class="mpan" id="mpan" aria-live="polite"></aside></div>';
    },

    protocole(m) {
      const P = S.protocole;
      return head(m, P.title) +
        '<div class="steps" id="steps">' + P.steps.map(s =>
          '<div class="step"><div class="ph">' + tr("PHASE") + " " + s.n + '</div><div class="node" aria-hidden="true"></div><b>' + esc(s.name) + "</b><p>" + esc(s.t) + "</p></div>").join("") + "</div>" +
        '<h2 class="h3">' + esc(P.skillsLabel) + "</h2>" +
        '<div class="skl">' + P.skills.map((g, i) => '<section><small>' + pad(i + 1) + "</small><h3>" + esc(g[0]) + "</h3><ul>" + g[1].map(x => "<li>" + esc(x) + "</li>").join("") + "</ul></section>").join("") + "</div>" +
        '<h2 class="h3">' + esc(P.doneLabel) + "</h2>" +
        '<div class="done">' + P.done.map(d => { const op = S.operations.list.find(x => x.lab.replace(/’/g, "'") === d[0]); const t = "<b>" + esc(d[0]) + "</b><span>" + esc(d[1]) + "</span>"; return op ? '<a href="#op-' + op.k + '">' + t + '<em aria-hidden="true">→</em></a>' : "<div>" + t + "</div>"; }).join("") + "</div>";
    },

    renseignement(m) {
      const R = S.renseignement;
      return head(m, R.title, R.sub) +
        R.articles.map((a, i) =>
          '<details class="intel"><summary><span class="ic">' + pad(i + 1) + " — <em>" + esc(a.cat) + "</em>" + (T(a.date) ? " — " + T(a.date) : "") + "</span>" +
          '<span class="it">' + esc(a.title) + '</span><p class="ichap">' + esc(a.chapo) + '</p><span class="pm" data-o="' + tr("LIRE") + '" data-f="' + tr("FERMER") + '" aria-hidden="true"></span></summary>' +
          '<div class="ibody">' + a.body.map(p => "<p>" + T(p) + "</p>").join("") + "</div></details>").join("") +
        '<h2 class="h3">' + esc(R.faqLabel) + "</h2>" +
        '<h2 class="sec-title sm" data-decode>' + esc(R.faqTitle) + "</h2>" +
        '<div class="faq">' + R.faq.map(q =>
          '<details class="qa"><summary><b>' + esc(q[0]) + '</b><span class="pm" aria-hidden="true"></span></summary><p>' + T(q[1]) + "</p></details>").join("") + "</div>";
    },

    liaison(m) {
      const L = S.liaison, F = L.form;
      const fld = (n, lab, type, ac, cls, req) =>
        '<div class="fld ' + (cls || "") + '"><label for="f_' + n + '">' + esc(lab) + "</label>" +
        (type === "textarea" ? '<textarea id="f_' + n + '" name="' + n + '"' + (req ? " required" : "") + "></textarea>"
          : type === "select" ? '<select id="f_' + n + '" name="' + n + '"><option value="">—</option>' + F.budgets.map(b => "<option>" + esc(b) + "</option>").join("") + "</select>"
          : '<input id="f_' + n + '" name="' + n + '" type="' + type + '"' + (ac ? ' autocomplete="' + ac + '"' : "") + (req ? " required" : "") + ">") + "</div>";
      return head(m, L.title, L.sub) +
        '<div class="lia"><form class="form" id="lform" novalidate><p class="ft"><span>' + tr("CANAL SÉCURISÉ — FORMULAIRE") + '</span><b id="fready">' + tr("PRÊT") + '</b></p>' +
          '<div class="fgrid">' +
            fld("name", F.name, "text", "name", "", true) + fld("company", F.company, "text", "organization") +
            fld("email", F.email, "email", "email", "", true) + fld("phone", F.phone, "tel", "tel") +
            fld("what", F.what, "textarea", "", "full", true) +
            fld("budget", F.budget, "select") + fld("delay", F.delay, "text") +
          "</div>" +
          '<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<div class="fact"><button class="btn solid" type="submit">' + esc(F.send) + '</button><p class="fstat" id="fstat" role="status"></p></div>' +
        "</form>" +
        '<aside class="direct v10">' + L.lines.map((l, i) =>
            '<div class="ligne' + (l.img ? " im" : "") + '">' + (l.img ? '<div class="lvis" aria-hidden="true">' + l.img.map((x, k) => '<img src="' + S.media + x + '" alt="" style="animation-delay:-' + (k * 4) + 's">').join("") + "</div>" : "") +
            '<small>' + esc(l.label) + '</small><a class="num" href="tel:' + l.href + '">' + esc(l.phone) + '</a><canvas class="porteuse" data-k="' + i + '" aria-hidden="true"></canvas></div>').join("") +
          '<div class="row"><small>' + tr("EMAIL") + '</small><a class="em" href="mailto:' + L.email + '">' + L.email + "</a></div>" +
          '<div class="row"><small>' + tr("BASE") + '</small><p>' + esc(L.place) + "</p></div>" +
          '<div class="row">' + oracleA("big") + "</div></aside></div>" +
        '<div class="final"><p>' + esc(L.final) + "</p>" + oracleA("big") + "</div>";
    }
  };

  const BIND = {
    arsenal(pin) {
      const slots = $$(".slot", pin);
      const sel = (i, focus) => {
        slots.forEach((s, j) => { s.setAttribute("aria-selected", j === i); s.tabIndex = j === i ? 0 : -1; });
        if (focus) slots[i].focus();
        const f = S.arsenal.families[i], d = $("#adetail");
        d.setAttribute("aria-labelledby", "slot" + i);
        d.innerHTML =
          '<div class="ad-top"><span>' + tr("FAMILLE") + " " + f.n + "/6</span><span>" + tr("EXEMPLES DE BRIQUES") + "</span></div>" +
          "<h3>" + esc(f.name) + '</h3><p class="tag">' + esc(f.line) + '</p><p class="intro">' + esc(f.intro) + "</p>" +
          "<h4>" + tr("BRIQUES") + "</h4><ul>" + f.items.map((x, j) => "<li><span>" + pad(j + 1) + "</span>" + esc(x) + "</li>").join("") + "</ul>" +
          '<h4>' + tr("POUR QUI") + '</h4><div class="who">' + f.who.map(w => "<span>" + esc(w) + "</span>").join("") + "</div>" +
          '<div class="acts">' + oracleA() + '<a class="btn" href="#operations">' + tr("Voir les opérations") + '</a></div>';
        d.classList.remove("swap"); void d.offsetWidth; d.classList.add("swap");
      };
      slots.forEach((s, i) => {
        s.addEventListener("click", () => { sel(i); Sfx.select(); if (innerWidth < 1440) $("#adetail").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); });
        s.addEventListener("mouseenter", () => Sfx.move());
      });
      $(".slots", pin).addEventListener("keydown", e => {
        const i = slots.indexOf(document.activeElement); if (i < 0) return;
        const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 }[e.key];
        if (d === undefined) return;
        e.preventDefault(); e.stopPropagation();
        const n = (i + d + slots.length) % slots.length; sel(n, true); Sfx.move();
      });
      sel(0);
    },
    operations(pin) {
      $$(".op", pin).forEach(a => {
        a.addEventListener("mouseenter", () => { Radar.focus(a.dataset.k); Sfx.move(); });
        a.addEventListener("focus", () => Radar.focus(a.dataset.k));
        a.addEventListener("mouseleave", () => Radar.focus(null));
      });
    },
    terrains(pin) {
      const Z = S.terrains, map = $("#map", pin), W = $("#mapw", pin), pan = $("#mpan", pin), V = { x: 0, y: 0, k: 1 };
      let zi = -1, moved = false;
      const lim = () => { const r = map.getBoundingClientRect(), mx = r.width * (V.k - 1), my = r.height * (V.k - 1); V.x = Math.min(0, Math.max(-mx, V.x)); V.y = Math.min(V.k > 1.7 ? 64 : 0, Math.max(-my, V.y)); };
      const put = anim => { lim(); W.style.transition = anim && !RM ? "transform .7s cubic-bezier(.2,.8,.2,1)" : "none"; W.style.transform = "translate(" + V.x.toFixed(1) + "px," + V.y.toFixed(1) + "px) scale(" + V.k.toFixed(3) + ")"; W.style.setProperty("--ik", (1 / V.k).toFixed(4)); map.classList.toggle("near", V.k > 1.7); };
      const zoom = (k, cx, cy, anim) => { const r = map.getBoundingClientRect(); if (cx === undefined) { cx = r.width / 2; cy = r.height / 2; } k = Math.min(4, Math.max(1, k)); V.x = cx - (cx - V.x) * k / V.k; V.y = cy - (cy - V.y) * k / V.k; V.k = k; put(anim); };
      const fly = (px, py, k) => { const r = map.getBoundingClientRect(); V.k = k; V.x = r.width / 2 - px / 100 * r.width * k; V.y = r.height * .6 - py / 100 * r.height * k; put(true); };      /* un peu bas : les missions sont au-dessus du losange */
      const mark = (z, j) => { $$(".zone", W).forEach(b => b.classList.toggle("on", +b.dataset.z === z)); $$(".job", W).forEach(b => { const [a, c] = b.dataset.j.split(".").map(Number); b.classList.toggle("sib", a === z); b.classList.toggle("on", a === z && c === j); b.tabIndex = a === z ? 0 : -1; }); };
      const overview = () => { zi = -1; mark(-1, -1);
        pan.innerHTML = '<ul class="mz">' + Z.zones.map((z, i) => '<li><button type="button" data-z="' + i + '"><small>' + z.z + "</small><b>" + esc(z.name) + "</b><em>" + z.jobs.length + "</em></button></li>").join("") + "</ul>"; };
      const zone = i => { const z = Z.zones[i]; zi = i; mark(i, -1);
        pan.innerHTML = '<button type="button" class="mback" data-m="0">‹ ' + esc(Z.all) + '</button><p class="mk">' + z.z + '</p><h3>' + esc(z.name) + '</h3><p class="mt0">' + esc(z.t) + '</p><ul class="mz">' + z.jobs.map((j, k) => '<li><button type="button" data-j="' + i + "." + k + '"><b>' + esc(j[0]) + '</b><em aria-hidden="true">+</em></button></li>').join("") + "</ul>"; pan.scrollTop = 0; };
      const job = (i, k) => { const z = Z.zones[i], j = z.jobs[k], n = z.jobs.length; zi = i; mark(i, k);
        pan.innerHTML = '<button type="button" class="mback" data-z="' + i + '">‹ ' + esc(z.name) + '</button><p class="mk">' + z.z + pad(k + 1) + '</p><h3>' + esc(j[0]) + '</h3><p class="mt0">' + esc(j[1]) + '</p><div class="mact"><a class="btn solid" href="#liaison" data-talk="' + esc(j[0]) + '">' + esc(Z.talk) + '</a><button type="button" class="btn" data-j="' + i + "." + ((k + 1) % n) + '">' + esc(tr("Suivante")) + "</button></div>"; };
      const goZ = i => { Sfx.vary(["turn1", "turn2", "turn3"], .22); zone(i); const z = Z.zones[i]; fly(z.x, z.y, innerWidth < 760 ? 2.3 : 2.5); };
      const goJ = t => { const [i, k] = t.split(".").map(Number), b = $('.job[data-j="' + t + '"]', W); Sfx.cue("tone", { gain: .3 }); job(i, k); fly(parseFloat(b.style.left), parseFloat(b.style.top), 3); };
      const all = () => { Sfx.back(); overview(); V.k = 1; V.x = V.y = 0; put(true); };
      $(".terr", pin).addEventListener("click", e => {
        if (moved) { moved = false; return; }
        const t = e.target.closest("[data-talk]"); if (t) { ss.set("sv_mot", t.dataset.talk + " : "); return; }
        const j = e.target.closest("[data-j]"); if (j) { goJ(j.dataset.j); return; }
        const z = e.target.closest("[data-z]"); if (z) { goZ(+z.dataset.z); return; }
        const m = e.target.closest("[data-m]"); if (m) { if (m.dataset.m === "0") all(); else { Sfx.move(); zoom(V.k * (m.dataset.m === "+" ? 1.5 : 1 / 1.5), undefined, undefined, true); } }
      });
      /* glisser, pincer, molette */
      const P = new Map(); let p0 = null;
      map.addEventListener("pointerdown", e => { if (e.target.closest(".mapz")) return; P.set(e.pointerId, [e.clientX, e.clientY]); moved = false; if (P.size === 1) p0 = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y }; });
      map.addEventListener("pointermove", e => {
        if (!P.has(e.pointerId)) return;
        const a = [...P.values()], d0 = P.size === 2 ? Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) : 0; P.set(e.pointerId, [e.clientX, e.clientY]);
        if (P.size === 2) { const b = [...P.values()], r = map.getBoundingClientRect(), d = Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]); moved = true; zoom(V.k * d / (d0 || d), (b[0][0] + b[1][0]) / 2 - r.left, (b[0][1] + b[1][1]) / 2 - r.top); return; }
        if (!p0) return;
        const dx = e.clientX - p0.x, dy = e.clientY - p0.y; if (!moved && Math.hypot(dx, dy) < 6) return;
        if (V.k <= 1.01) return;                      /* carte entière : le doigt fait défiler la page */
        if (!moved) { moved = true; try { map.setPointerCapture(e.pointerId); } catch (x) {} }
        V.x = p0.vx + dx; V.y = p0.vy + dy; put(false);
      });
      const up = e => { P.delete(e.pointerId); if (!P.size) { p0 = null; if (moved) setTimeout(() => { moved = false; }, 60); } else { const a = [...P.values()][0]; p0 = { x: a[0], y: a[1], vx: V.x, vy: V.y }; } };
      ["pointerup", "pointercancel"].forEach(n => map.addEventListener(n, up)); map.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !moved) up(e); });
      map.addEventListener("wheel", e => { if (V.k <= 1.01 && e.deltaY > 0) return; e.preventDefault(); const r = map.getBoundingClientRect(); zoom(V.k * Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
      map.addEventListener("dblclick", e => { if (e.target.closest("button")) return; const r = map.getBoundingClientRect(); zoom(V.k * 1.7, e.clientX - r.left, e.clientY - r.top, true); });
      overview(); put(false);
    },
    liaison(pin) {
      /* la ligne porteuse : un vrai tracé, en fluo, qui suit la radio quand elle joue */
      $$(".porteuse", pin).forEach(cv => {
        const g = cv.getContext("2d"), k = +cv.dataset.k; let w = 0, h = 0, last = 0;
        const size = () => { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
        size();
        const draw = t => {
          if (!cv.isConnected) return;
          if (!RM) requestAnimationFrame(draw);
          if (t - last < 30 || document.hidden) return; last = t;
          if (cv.clientWidth !== w) size();
          const lv = window.Radio ? window.Radio.level() : 0, T0 = t / 1000 + k * 7;
          g.clearRect(0, 0, w, h);
          for (const [al, lw, ph] of [[.16, 1, .5], [.34, 1, .25], [1, 1.6, 0]]) {
            g.beginPath(); g.globalAlpha = al; g.lineWidth = lw; g.strokeStyle = S.fluo;
            for (let x = 0; x <= w; x += 2) {
              const u = x / w, e = Math.pow(Math.sin(Math.PI * u), 2), pk = Math.exp(-Math.pow((u - ((T0 * .16 + ph * .1) % 1.4) + .2) / .09, 2));
              const y = h / 2 + (Math.sin(u * 38 - T0 * 5 + ph * 4) * (.10 + lv * .5) * e + Math.sin(u * 96 - T0 * 9) * pk * (.28 + lv * .35) * e) * h;
              x ? g.lineTo(x, y) : g.moveTo(x, y);
            }
            g.stroke();
          }
          g.globalAlpha = 1;
        };
        if (RM) { last = -99; draw(1000); } else requestAnimationFrame(draw);
      });
      { const f = $("#f_what", pin), w = ss.get("sv_mot"); if (f && w) f.value = w; const m = ss.get("sv_mail"); if (m) $("#f_email", pin).value = m; }
      const form = $("#lform", pin), st = $("#fstat", pin), F = S.liaison.form;
      const say = (msg, cls) => { st.className = "fstat " + (cls || ""); st.innerHTML = T(msg); };
      form.addEventListener("submit", async e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(form));
        if (!d.name.trim() || !d.what.trim() || !/^\S+@\S+\.\S+$/.test(d.email.trim())) { say(F.invalid, "err"); Sfx.back(); return; }
        say(F.sending, "busy"); Sfx.select(); $("#fready").textContent = tr("ÉMISSION");
        const brief = "STUDIOVISIONS.IO\n\n" + F.name + " : " + d.name + "\n" + F.company + " : " + (d.company || "-") + "\n" + F.budget + " : " + (d.budget || "-") + "\n" + F.delay + " : " + (d.delay || "-") + "\n\n" + F.what + " :\n" + d.what;
        const payload = { from: d.email.trim(), phone: d.phone, note: [d.name, d.company].filter(Boolean).join(" — "), brief, subject: "Studio Visions [" + S.lang.toUpperCase() + "] — " + d.name, total: "à chiffrer", page: location.href, hp: d.hp, session: { who: d.name, code: "" } };
        try {
          const r = await fetch("send.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
          const j = await r.json();
          if (!j.ok) throw new Error(j.msg);
          say(F.ok); form.reset(); $("#fready").textContent = tr("REÇU"); Sfx.tx();
        } catch (err) {
          say(F.fallback, "err"); $("#fready").textContent = tr("REPLI");
          location.href = "mailto:" + S.liaison.email + "?subject=" + encodeURIComponent(payload.subject) + "&body=" + encodeURIComponent(brief + "\n\n" + d.email + (d.phone ? " / " + d.phone : ""));
        }
      });
    }
  };

  /* courbes de niveau dessinées une fois (graine fixe) */
  function contours() {
    let s = 77;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    let out = '<svg viewBox="0 0 160 110" preserveAspectRatio="none">';
    for (let h = 0; h < 6; h++) {
      const cx = 12 + rnd() * 136, cy = 10 + rnd() * 90, base = 9 + rnd() * 16;
      const p1 = rnd() * 6, p2 = rnd() * 6, k = 2 + Math.round(rnd() * 2);
      for (let l = 1; l <= 6; l++) {
        const r0 = base * l / 3.2;
        let d = "";
        for (let j = 0; j <= 64; j++) {
          const a = j / 64 * Math.PI * 2;
          const r = r0 * (1 + .2 * Math.sin(k * a + p1 + l * .3) + .1 * Math.sin(5 * a + p2));
          d += (j ? "L" : "M") + (cx + Math.cos(a) * r).toFixed(1) + " " + (cy + Math.sin(a) * r * .8).toFixed(1);
        }
        out += '<path d="' + d + 'Z"' + (l % 3 === 0 ? ' class="hi"' : "") + "/>";
      }
    }
    return out + "</svg>";
  }

  /* la télémétrie dit l'état réel : page ouverte, son, vision */
  function tele() {
    const a = $("#tMis"); if (!a) return;
    const m = S.missions.find(x => x.id === curMission), put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
    if (m) put(a, m.n + "/" + pad(S.missions.length) + " " + m.label);
    put($("#tSnd"), $("#snd").dataset.on === "1" ? "ON" : "OFF");
    put($("#tMode"), S.deck.vision.modes[vision].toUpperCase());
  }
  function openMission(id) {
    const m = S.missions.find(x => x.id === id), idx = S.missions.indexOf(m);
    curMission = id;
    const pin = $("#pin"), panel = $("#panel");
    pin.innerHTML = BUILD[id](m, idx) + nextBlock(idx) + footer();
    coachDone();
    if (panel.hidden) { panel.hidden = false; panel.classList.remove("up"); void panel.offsetWidth; panel.classList.add("up"); }
    $$(".gl-tabs a").forEach((a, j) => {
      if (j !== idx) { a.removeAttribute("aria-current"); return; }
      a.setAttribute("aria-current", "page");
      const box = a.parentNode, centre = () => { box.scrollLeft = a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2; };      /* onglet courant ramené au centre de la rangée */
      centre(); if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(centre);
    });
    $$(".missions.os .mi").forEach((a, j) => { if (j === idx) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    D.open = true;
    document.body.classList.add("paneled");
    if (!D.radar) { D.radar = true; Radar.mount($("#radar"), S.operations.list.map(p => p.k), S.operations.list.map(p => p.lab)); }
    D.signal && D.signal(); tele();
    panel.scrollTop = 0;
    if (!panel.contains(document.activeElement)) panel.focus({ preventScroll: true });   /* le clavier fait défiler le contenu tout de suite */
    panel.classList.remove("wipe"); void panel.offsetWidth; panel.classList.add("wipe");
    $$("[data-decode]", pin).forEach(el => decode(el));
    if (BIND[id]) BIND[id](pin);
    setTimeout(() => {
      $$(".gauge", pin).forEach((g, i) => setTimeout(() => g.classList.add("go"), i * 140));
      const st = $("#steps", pin); if (st) st.classList.add("go");
    }, 260);
    document.title = m.label + " — Studio Visions";
    D.going = false; D.wpGo = false;
    if (!RM && D.warpT <= 0) D.warpT = .32;            /* un reste de vitesse derrière le panneau qui arrive */
    Sfx.arrive();
  }
  function closePanel() {
    const panel = $("#panel");
    D.open = false; D.going = false; D.wpGo = false;
    document.body.classList.remove("paneled");
    if (!panel) return;
    const mf = $(".dk-mfds"); if (mf) mf.inert = false;
    if (!panel.hidden) {
      const had = panel.contains(document.activeElement);
      panel.hidden = true; document.title = "Studio Visions";
      const a = $(".mfd-nav .mi[aria-current]");     /* le clavier reprend là où il était : sur le cap choisi */
      if (had && a && a.offsetParent) a.focus({ preventScroll: true });
    }
  }

  /* ---------------------------------------------------------------- UNIVERS
     Chaque logo ouvre une page de présentation : une grande photo, un texte, une invitation à entrer. */
  function openWorld(id) {
    const i = S.worlds.findIndex(w => w.id === id), m = S.worlds[i], el = $("#world");
    if (i !== D.sel) selectWp(i, true);
    D.hdg = WPH[i];
    D.world = id; D.going = false; D.wpGo = false;
    coachDone(); metClear();
    const arrow = t => ' <span aria-hidden="true">' + t + "</span>";
    const withLang = u => u + (u.indexOf("?") < 0 ? "?" : "&") + "lang=" + S.lang;
    /* le bouton d'entrée : une page du studio, une page de studiovisions.io (même onglet), un autre site (nouvel onglet), ou « bientôt » */
    const act = m.go ? '<a class="btn solid wl-go" href="' + esc(m.go) + '">' + esc(m.cta) + arrow("→") + "</a>"
      : m.page ? '<a class="btn solid wl-go" href="' + esc(withLang(m.page)) + '">' + esc(m.cta) + arrow("→") + "</a>"
      : m.url ? '<a class="btn solid wl-go" href="' + esc(m.url) + '" target="_blank" rel="noopener">' + esc(m.cta) + arrow("↗") + "</a>"
      : '<button type="button" class="btn wl-go soon" data-soon>' + esc(m.cta) + (m.soonOnly ? "" : " <small>· " + esc(S.v2.soonTag) + "</small>") + "</button>";
    const links = (m.links || []).filter(l => l && l.label && (l.url || l.page || l.go)).map(l => l.go
      ? '<a href="' + esc(l.go) + '">' + esc(l.label) + arrow("→") + "</a>"
      : l.page
      ? '<a href="' + esc(withLang(l.page)) + '">' + esc(l.label) + arrow("→") + "</a>"
      : '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + arrow("↗") + "</a>").join("");
    /* les photos : la vidéo d'abord s'il y en a une, puis la série. Les deux premières se chargent tout de suite, les autres à leur tour. */
    const ph = m.photos && m.photos.length ? m.photos.slice() : [];
    if (!ph.length && m.photo && !(m.video && !RM)) ph.push(m.photo);
    /* une photo s'écrit "chemin.jpg", ou { src: "chemin.jpg", fit: "contain" } pour la montrer entière (affiche avec du texte) */
    const F = m.film, pt = innerWidth <= 860, fv = n => F.dir + n + (pt ? "-m.mp4" : ".mp4"), fp = n => F.dir + n + ".jpg", fc = n => ' style="object-position:50% ' + (F.cadre && F.cadre[n] != null ? F.cadre[n] : 50) + '%"';
    const slides = F ? F.hero.map(n => RM ? { i: fp(n), c: fc(n) } : { v: fv(n), p: fp(n), c: fc(n), lazy: true }) : (m.video && !RM ? [{ v: m.video, p: m.photo }] : []).concat(ph.map(p => typeof p === "string" ? { i: p } : { i: p.src, fit: p.fit }));
    const top = '<header class="wl-top"><button type="button" class="hud-btn" id="wlBack">‹ <span class="lg">' + esc(S.v2.back) + '</span><span class="sm">' + esc(tr("RETOUR")) + "</span> <kbd>" + tr("ÉCHAP") + "</kbd></button>" +
        '<span class="wl-n">' + pad(i + 1) + " / " + pad(NW) + "</span>" +
        '<span class="wl-nav"><button type="button" class="gl-step" data-w="-1" aria-label="' + esc(S.v2.prev) + '">‹</button><button type="button" class="gl-step" data-w="1" aria-label="' + esc(S.v2.next) + '">›</button></span></header>';
    const dit = o => o[S.lang] || o.fr;
    el.classList.toggle("film", !!F);
    el.innerHTML = (F ? top + '<section class="wl-hero">' : "") +
      '<div class="wl-ph">' + (slides.length ? slides.map((s, k) =>
        '<div class="wl-s' + (k === 0 ? " on" : "") + '">' + (s.v
          ? '<video ' + (s.lazy && k ? "data-src" : "src") + '="' + esc(s.v) + '"' + (s.p ? ' poster="' + esc(s.p) + '"' : "") + (s.lazy && k ? "" : " autoplay") + (s.c || "") + ' muted loop playsinline preload="auto"></video>'
          : '<i class="bg"></i><img ' + (k < 2 ? "src" : "data-src") + '="' + esc(s.i) + '"' + (s.fit === "contain" ? ' data-fit="contain"' : "") + (s.c || "") + ' alt="" decoding="async" draggable="false">') + "</div>").join("")
        : '<div class="slot"><i></i><i></i><i></i><i></i><b>' + esc(S.v2.photoTodo) + "</b><small>" + esc(m.label) + "</small></div>") + "</div>" +
      (slides.length > 1 ? '<button type="button" class="wl-hit" data-p="1" tabindex="-1" aria-hidden="true"></button>' +
        '<div class="wl-gal" id="wlGal" role="group" aria-label="' + esc(S.v2.photos) + '">' +
          '<button type="button" class="gl-step" data-p="-1" aria-label="' + esc(S.v2.photoPrev) + '">‹</button>' +
          '<span class="wl-ticks">' + slides.map((s, k) => '<button type="button" data-pk="' + k + '" aria-label="' + esc(S.v2.photos) + " " + (k + 1) + '"' + (k === 0 ? ' aria-current="true"' : "") + ">" + pad(k + 1) + "</button>").join("") + "</span>" +
          '<span class="wl-count"><b id="wlK">01</b> / ' + pad(slides.length) + "</span>" +
          '<button type="button" class="gl-step" data-p="1" aria-label="' + esc(S.v2.photoNext) + '">›</button>' +
          '<i class="wl-prog" aria-hidden="true"><b></b></i></div>' : "") +
      (F ? "" : top) +
      '<div class="wl-body">' +
        (m.logo ? '<img class="wl-logo' + (m.wide ? " wide" : "") + '" src="' + esc(m.logo) + '" alt="' + esc(m.label) + '">'
                : '<div class="wl-logo ph"><b>' + esc(m.code) + "</b><small>" + esc(S.v2.logoTodo) + "</small></div>") +
        (m.motto ? '<p class="wl-motto">' + esc(m.motto) + "</p>" : "") +
        '<p class="wl-tag">' + esc(m.tag) + "</p>" +
        '<h1 class="wl-title">' + m.title.split(/(?<=\.) /).map(x => "<span data-decode>" + esc(x) + "</span>").join(" ") + "</h1>" +      /* une phrase = une ligne */
        '<p class="wl-text">' + T(m.text) + "</p>" +
        '<p class="wl-inv">' + esc(m.invite) + "</p>" +
        '<div class="wl-acts">' + act + (S.eye.on ? '<a class="btn-oracle" data-oracle href="' + esc(eyeHref()) + '"><i></i>' + esc(S.v2.questions) + "</a>" : "") + "</div>" +
        (links ? '<p class="wl-links">' + links + "</p>" : "") +
        (m.foot ? '<p class="wl-foot">' + esc(m.foot) + "</p>" : "") +
      "</div>" +
      (F ? '<button type="button" class="wl-bas" data-bas><span>' + esc(dit(F.bas)) + '</span><i aria-hidden="true"></i></button></section>' +
        '<section class="wl-suite"><p class="ws-ph"><span>' + esc(dit(F.phrase)) + "</span></p>" +
        F.suite.map(n => '<div class="ws-s">' + (RM ? '<img src="' + esc(fp(n)) + '" alt="" loading="lazy" decoding="async"' + fc(n) + '>'
          : '<video data-src="' + esc(fv(n)) + '" data-poster="' + esc(fp(n)) + '"' + fc(n) + ' muted loop playsinline preload="none" aria-hidden="true"></video>') + "</div>").join("") +
        '<div class="ws-end">' + (m.logo ? '<img src="' + esc(m.logo) + '" alt="">' : "") + "<p>" + esc(m.invite) + '</p><div class="wl-acts">' + act.replace(" wl-go", "") + "</div>" +
          (links ? '<p class="wl-links">' + links + "</p>" : "") + "</div></section>" : "");
    el.hidden = false; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
    el.scrollTop = 0;
    document.body.classList.add("worlded");
    visPaint();
    $$("[data-decode]", el).forEach(x => decode(x));
    document.title = m.label + " — Studio Visions";
    Sfx.arrive();
    galStart(el, slides.length, F ? 9000 : 6000);
    el.onscroll = F ? () => { if (!filmT) filmT = requestAnimationFrame(() => { filmT = 0; filmVoir(el); }); } : null;
    if (F) filmVoir(el);
    const b = $(".wl-go", el); if (b && !touch) b.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- PHOTOS D'UN UNIVERS
     La série défile seule (une photo toutes les 6 s). Dès que le visiteur choisit lui-même, elle l'attend 15 s.
     Numéros, flèches ‹ ›, touches ↑ ↓, glisser au doigt, ou un clic sur la photo. */
  /* PAGE FILM : seul le plan à l'écran joue ; le suivant se charge juste avant d'arriver. */
  let filmT = 0;
  const joue = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  function filmVoir(el) {
    if (!D.world || !$(".wl-hero", el)) return;
    const H = innerHeight, L = $$(".ws-s,.ws-end", el);
    $$(".ws-s", el).forEach((s, k) => {
      const v = $("video", s); if (!v) return;
      const r = s.getBoundingClientRect(), cache = L[k + 1] ? L[k + 1].getBoundingClientRect().top : H;     /* le plan suivant le recouvre */
      if (r.top < H * 2.2 && !v.poster) v.poster = v.dataset.poster;
      if (r.top < H * 1.6 && v.dataset.src) { v.preload = "auto"; v.src = v.dataset.src; v.removeAttribute("data-src"); }
      const vu = r.top < H * .92 && r.bottom > 0 && cache > H * .08;
      if (vu && v.paused && v.src) joue(v); else if (!vu && !v.paused) v.pause();
    });
    const h = $(".wl-s.on video", el), haut = el.scrollTop < H * .92;
    if (h) { if (haut && h.paused) joue(h); else if (!haut && !h.paused) h.pause(); }
  }
  const GAL = { n: 0, k: 0, el: null, iv: 0, hold: 0, ms: 6000 };
  function galLoad(k) {
    const s = GAL.el && $$(".wl-s", GAL.el)[k], im = s && $("img", s), vd = s && $("video", s);
    if (vd && vd.dataset.src) { vd.src = vd.dataset.src; vd.removeAttribute("data-src"); }
    if (!im) return;
    if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute("data-src"); }
    const fit = () => {                              /* affiche ou carré : l'image entière, posée sur son propre flou */
      if (!im.naturalWidth || (im.dataset.fit !== "contain" && im.naturalWidth / im.naturalHeight >= 1.25)) return;
      s.classList.add("tall"); $(".bg", s).style.backgroundImage = 'url("' + im.currentSrc.replace(/"/g, "%22") + '")';
    };
    if (im.complete) fit(); else im.addEventListener("load", fit, { once: true });
  }
  function galStart(el, n, ms) {
    galStop();
    GAL.el = el; GAL.n = n; GAL.k = 0; GAL.ms = ms || 6000; el.style.setProperty("--galms", GAL.ms + "ms");
    if (n < 1) return;
    galLoad(0); galLoad(1);
    if (n > 1 && !RM) { galProg(true); GAL.iv = setInterval(() => { if (Date.now() >= GAL.hold && !document.hidden && !(el.classList.contains("film") && el.scrollTop > innerHeight * .5)) galGo(GAL.k + 1); }, GAL.ms); }
  }
  function galProg(on) {
    const g = GAL.el && $("#wlGal", GAL.el); if (!g) return;
    g.classList.remove("auto"); if (on) { void g.offsetWidth; g.classList.add("auto"); }
  }
  function galGo(k, manual) {
    if (!GAL.el || GAL.n < 2) return;
    k = ((k % GAL.n) + GAL.n) % GAL.n;
    if (manual) { GAL.hold = Date.now() + 15000; Sfx.tick(); }
    galLoad(k); galLoad((k + 1) % GAL.n);
    $$(".wl-s", GAL.el).forEach((s, j) => {
      s.classList.toggle("on", j === k);
      const v = $("video", s); if (v) { if (j === k) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); }
    });
    $$("[data-pk]", GAL.el).forEach((b, j) => { if (j === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const c = $("#wlK", GAL.el); if (c) c.textContent = pad(k + 1);
    GAL.k = k;
    galProg(!manual && !RM);
  }
  function galStep(d, manual) { galGo(GAL.k + d, manual); }
  function galStop() { clearInterval(GAL.iv); GAL.iv = 0; GAL.n = 0; GAL.el = null; GAL.hold = 0; }
  function closeWorld(quiet) {
    if (!D.world) return;
    D.world = null;
    galStop();
    document.body.classList.remove("worlded");
    const el = $("#world"); if (el) { el.onscroll = null; el.hidden = true; el.innerHTML = ""; }   /* la vidéo de fond s'arrête avec la page */
    visPaint();
    if (!quiet) document.title = "Studio Visions";
  }

  /* ---------------------------------------------------------------- TRANSITIONS
     L'emplacement de chaque plan de passage. Sans vidéo : un cadre transparent marqué « TRANSITION »,
     pour voir où elle ira. Avec vidéo (S.transitions.Tn.src) : elle joue à la place du cadre. */
  let trSeq = 0, trT = 0, trEnd = null;
  function transition(id, done) {
    const C = S.transitions, t = C[id], el = $("#trans");
    if (!t || !el || RM || (!t.src && !C.show)) { if (done) done(); return; }
    if (trEnd) trEnd();                                  /* une transition déjà à l'écran se termine d'abord */
    const my = ++trSeq;
    const end = () => {
      if (trEnd !== end) return;
      trEnd = null; clearTimeout(trT);
      el.classList.remove("on"); el.onclick = null;
      setTimeout(() => { if (my === trSeq) { el.hidden = true; el.innerHTML = ""; } }, 240);
      if (done) done();
    };
    trEnd = end;
    const src = (innerHeight > innerWidth && t.srcTall) || t.src;
    el.hidden = false;
    if (src) {
      el.className = "trans vid";
      el.innerHTML = '<video src="' + esc(src) + '" muted playsinline></video>';
      const v = $("video", el); v.onended = end; v.onerror = end;
      v.muted = !(t.son && Sfx.on);                        /* le son suit le bouton du cockpit */
      const joue = () => v.play().catch(() => { if (v.muted) end(); else { v.muted = true; joue(); } });
      joue();
      setTimeout(() => { if (trEnd === end && v.currentTime === 0) end(); }, 3000);   /* réseau trop lent : on entre sans la vidéo */
      trT = setTimeout(end, 14000);
    } else {
      el.className = "trans";
      el.innerHTML = '<div class="tr-box"><i></i><i></i><i></i><i></i><p class="tr-k">' + esc(S.v2.transition) + '</p><p class="tr-id">' + esc(id) + '</p><p class="tr-n">' + esc(t.name) + " · " + esc(t.dur) + '</p><p class="tr-s">' + esc(S.v2.slot) + " · " + esc(S.v2.skip) + "</p></div>";
      trT = setTimeout(end, 1500);
    }
    el.onclick = end;
    void el.offsetWidth; el.classList.add("on");
  }

  /* ---------------------------------------------------------------- DOSSIER */
  let dS = null;
  function openDossier(k) {
    const L = S.operations.list, i = L.findIndex(p => p.k === k);
    if (i < 0) return;
    const p = L[i], nx = L[(i + 1) % L.length], d = $("#dossier");
    dS = { p, n: 0, busy: false };
    d.innerHTML =
      '<div class="dtop"><span><i class="dw">' + tr("DOSSIER") + '</i> <b>OP-' + pad(i + 1) + "</b> / " + pad(L.length) + '</span><span class="hide-s">' + tr("CLASSIFICATION : OUVERT") + '</span><span class="sp"></span>' +
        '<button class="btn" type="button" data-close>' + tr("Retour") + ' <kbd>' + tr("ÉCHAP") + '</kbd></button></div>' +
      '<div class="dstage"><div class="frame brk"><img id="dimg" alt=""></div>' +
        '<div class="dnav"><button type="button" data-prev>' + tr("PRÉCÉDENT") + '</button><span id="dcount" aria-live="polite"></span><button type="button" data-next>' + tr("SUIVANT") + '</button></div></div>' +
      '<div class="dinfo"><p class="code">' + tr("OPÉRATION") + " " + pad(i + 1) + (p.year ? " — " + esc(p.year) : "") + "</p>" +
        '<h2 data-decode>' + esc(p.lab) + "</h2>" +
        '<div class="tags">' + [p.role, p.year].filter(Boolean).map(x => "<span>" + esc(x) + "</span>").join("") + "</div>" +
        (p.txt ? '<div class="sect"><p>' + T(p.txt) + "</p></div>" : "") +
        '<div class="acts"><a class="btn solid" href="#op-' + nx.k + '">' + tr("Opération suivante") + " — " + esc(nx.lab) + "</a>" + oracleA() + "</div></div>";
    d.hidden = false;
    d.classList.remove("in"); void d.offsetWidth; d.classList.add("in");
    setImg(0, true);
    $("[data-close]", d).addEventListener("click", () => { Sfx.back(); location.hash = "#operations"; });
    $("[data-prev]", d).addEventListener("click", () => setImg(dS.n - 1));
    $("[data-next]", d).addEventListener("click", () => setImg(dS.n + 1));
    $("[data-close]", d).focus({ preventScroll: true });
    decode($("h2", d));
    Radar.focus(k);
    document.title = p.lab + " — " + tr("Opérations") + " — Studio Visions";
    D.going = false;
    if (!RM && D.warpT <= 0) D.warpT = .32;
    visPaint();
    Sfx.arrive();
  }
  function setImg(n, first) {
    if (!dS || dS.busy) return;
    const imgs = dS.p.imgs;
    n = (n + imgs.length) % imgs.length;
    const img = $("#dimg"), key = imgs[n];
    const apply = () => {
      img.src = pic(key);
      img.alt = S.operations.alts[key] || dS.p.lab;
      $("#dcount").textContent = pad(n + 1) + " / " + pad(imgs.length);
      dS.n = n;
    };
    if (first || RM) { apply(); return; }
    dS.busy = true; Sfx.move();
    img.classList.add("out");
    const tok = dS;
    setTimeout(() => {
      if (dS !== tok) return;                 /* dossier changé entre-temps */
      apply();
      img.classList.remove("out"); img.classList.add("pre"); void img.offsetWidth; img.classList.remove("pre");
      setTimeout(() => { if (dS) dS.busy = false; }, 380);
    }, 330);
  }
  function closeDossier(silent) {
    const d = $("#dossier");
    if (d.hidden) return;
    d.hidden = true; d.innerHTML = ""; dS = null; Radar.focus(null);
    visPaint();
    if (!silent) Sfx.back();
    const a = $(".op[data-k]"); if (current === "hq" && curMission === "operations" && a) { /* garder la place */ }
    if (curMission) document.title = S.missions.find(x => x.id === curMission).label + " — Studio Visions";
  }

  /* ---------------------------------------------------------------- TRANSMISSION */
  let txState = null;
  function openTx() {
    const X = S.transmission, tx = $("#tx");
    tx.innerHTML =
      '<div class="txl"><canvas aria-hidden="true"></canvas><small>' + X.jp + "<br>" + tr("CANAL") + " 07</small></div>" +
      '<div class="txr"><p class="txh"><span class="blink">' + esc(X.head) + '</span><span class="jp">' + X.jp + "</span></p>" +
      '<p class="txf">' + esc(X.from) + '</p><p class="txt" id="txt"></p>' +
      '<div class="txa"><button class="btn solid" type="button" data-txok>' + esc(X.ok) + " [" + tr("ENTRÉE") + "]</button></div></div>";
    tx.hidden = false; tx.classList.remove("in"); void tx.offsetWidth; tx.classList.add("in");
    Sfx.tx();
    const el = $("#txt"), full = X.text;
    txState = { i: 0, done: false, talk: true, stopWave: null, iv: 0 };
    const cv = $("canvas", tx);
    if (cv.offsetParent) txState.stopWave = FX.wave(cv, () => txState && txState.talk);
    const finish = () => { clearInterval(txState.iv); el.textContent = full; txState.done = true; txState.talk = false; };
    if (RM) finish();
    else txState.iv = setInterval(() => {
      txState.i += 2; el.textContent = full.slice(0, txState.i);
      if (txState.i % 6 === 0) Sfx.tick();
      if (txState.i >= full.length) finish();
    }, 28);
    txState.finish = finish;
    $("[data-txok]", tx).addEventListener("click", () => closeTx());
    $("[data-txok]", tx).focus({ preventScroll: true });
  }
  function closeTx(silent) {
    const tx = $("#tx");
    if (tx.hidden || !txState) return;
    if (!txState.done && !silent) { txState.finish(); return; }
    clearInterval(txState.iv); txState.stopWave && txState.stopWave(); txState = null;
    tx.hidden = true; tx.innerHTML = "";
    ss.set("sv7.tx", "1");
    if (!silent) { Sfx.select(); const a = $(".mi[aria-current]"); a && a.focus({ preventScroll: true }); }
  }

  /* ---------------------------------------------------------------- ORACLE / MODES */
  function setAlert(on) {
    if (current === "oracle") on = true;
    document.body.classList.toggle("alert", on);
    const st = $("#stTxt"), jp = $("#stJp"), or = $("#tOr");
    if (st) { st.textContent = on ? S.hud.alert : S.hud.status; jp.textContent = on ? S.hud.alertJp : S.hud.statusJp; }
    if (or) or.textContent = on ? "PRÊT" : "EN ATTENTE";
    Radar.color(on ? "234,242,255" : "255,255,255");
    Terrain.set({ rgb: VISION[vision].terr });
  }
  /* mission Questions : l'Oracle chiffré est en pause, c'est l'Œil qui répond */
  function oracleGo() {
    Sfx.select();
    const c = $("#curtain");
    if (RM) { location.href = eyeHref(); return; }
    c.classList.remove("go", "red"); void c.offsetWidth; c.classList.add("go");
    setTimeout(() => { location.href = eyeHref(); }, 380);
  }
  function goOracle() {
    clearTimers();
    show("oracle");
    document.title = "Oracle — Studio Visions";
    setAlert(true);
    window.Oracle.open();
  }
  window.Oracle.quit = () => { Sfx.back(); location.hash = backHash; };
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-oracle]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); oracleGo();
  });

  /* ---------------------------------------------------------------- VISIONS
     Claire (par défaut), nuit, thermique, rouge. Nuit et rouge teintent tout l'écran ;
     la thermique recolore le relief par altitude et les visuels par intensité. */
  const THERM = ["70,50,220", "150,40,190", "230,45,110", "255,150,40", "255,236,160"];
  const VISION = {
    std: { ink: "234,242,255", terr: "255,255,255", bg: "#000", pal: null, m5: null, holo: ["255,255,255", "169,212,255"] },
    thermal: { ink: "255,214,130", terr: "150,70,255", bg: "#06031a", m5: THERM, holo: ["255,236,160", "255,110,50"],
      pal: { c: [THERM[0], THERM[2], THERM[3], "255,248,215"], t: [.75, 1.6] } }
  };
  VISION.nv = VISION.red = VISION.std;
  const VORDER = ["std", "nv"];                                 /* deux visions : claire et nuit */
  let vision = "std";
  function setVision(v, quiet) {
    if (VORDER.indexOf(v) < 0) v = "std";
    vision = v;
    const b = document.body, V = VISION[v];
    VORDER.forEach(k => b.classList.toggle("vis-" + k, k === v));
    b.classList.toggle("nv", v === "nv");
    Terrain.set({ rgb: V.terr, pal: V.pal, bg: V.bg });
    if (window.Adn) window.Adn.ink(V.ink, V.m5);
    $$("#vis [data-v]").forEach(x => x.setAttribute("aria-checked", x.dataset.v === v));
    store.set("sv8.vision", v);
    if (!quiet) { Sfx.sw(); toast(S.deck.vision.toast[v]); }
    if (current === "hq") deckTick(0);
  }
  function cycleVision() { setVision(VORDER[(VORDER.indexOf(vision) + 1) % VORDER.length]); }
  /* le sélecteur reste au-dessus des teintes, donc ses pastilles gardent leur vraie couleur */
  function visPaint() {
    const el = $("#vis");
    if (el) el.hidden = !(current === "hq" && !D.world && $("#dossier").hidden && $("#cmd").hidden);
  }

  /* ---------------------------------------------------------------- INCLINAISON
     Sur téléphone : on penche l'appareil pour tourner, comme un manche. iOS demande
     l'accord du visiteur, et seulement à la suite d'un geste. */
  const TILT = { on: false, seen: false, roll: 0, pitch: 0, base: null };
  function tiltCan() { return touch && typeof window.DeviceOrientationEvent !== "undefined"; }
  function onTilt(e) {
    if (e.beta == null || e.gamma == null) return;
    const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    let roll, pitch;
    if (ang === 90) { roll = e.beta; pitch = -e.gamma; }                       /* paysage, haut du téléphone à gauche */
    else if (ang === -90 || ang === 270) { roll = -e.beta; pitch = e.gamma; }  /* paysage, haut du téléphone à droite */
    else { roll = e.gamma; pitch = e.beta; }                                   /* portrait */
    if (TILT.base === null || TILT.ang !== ang) { TILT.base = pitch; TILT.ang = ang; }   /* la tenue de départ sert de neutre */
    TILT.roll = Math.max(-36, Math.min(36, roll));
    TILT.pitch = Math.max(-25, Math.min(25, pitch - TILT.base));
    TILT.seen = true;
  }
  async function tiltOn(quiet) {
    if (!tiltCan()) return false;
    try {
      const DOE = window.DeviceOrientationEvent;
      if (typeof DOE.requestPermission === "function" && (await DOE.requestPermission()) !== "granted") throw new Error("refus");
    } catch (e) { if (!quiet) toast(S.deck.tilt.denied); return false; }
    if (!TILT.on) addEventListener("deviceorientation", onTilt);
    TILT.on = true; TILT.seen = false; TILT.base = null;
    store.set("sv8.tilt", "1");
    if (!quiet) toast(S.deck.tilt.on);
    return true;
  }
  function tiltOff() {
    removeEventListener("deviceorientation", onTilt);
    TILT.on = false; TILT.seen = false; D.free = false;
    store.set("sv8.tilt", "0");
    toast(S.deck.tilt.off);
  }


  /* ---------------------------------------------------------------- CLAVIER */
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kpos = 0;
  document.addEventListener("keydown", e => {
    Sfx.unlock(); Voice.arm();
    if (current === "hq") Sfx.hum(true);
    const k = e.key;
    kpos = (k.toLowerCase() === KONAMI[kpos].toLowerCase()) ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; setVision(vision === "nv" ? "std" : "nv", true); toast(tr("CODE ACCEPTÉ — VISION NOCTURNE")); return; }
    if (current === "oracle" && window.Oracle.key(e)) return;
    /* ⌘K ou Ctrl+K : le menu, depuis n'importe où dans le poste */
    if ((e.metaKey || e.ctrlKey) && (k === "k" || k === "K") && current === "hq") {
      e.preventDefault();
      if ($("#cmd").hidden) openCmd(); else closeCmd(true);
      return;
    }
    const tg = e.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
    if (typing) { if (k === "Escape") tg.blur(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!$("#cmd").hidden) { if (k === "Escape") { e.preventDefault(); closeCmd(true); } return; }
    if (k === "m" || k === "M") { toggleSound(); return; }
    if (k === "n" || k === "N") { cycleVision(); return; }
    if ((k === "r" || k === "R") && window.Radio && current === "hq") { window.Radio.step(1); return; }
    if ((k === "o" || k === "O") && S.eye.on && current !== "oracle" && current !== "boot") { e.preventDefault(); oracleGo(); return; }
    if ((k === "v" || k === "V") && (current === "hq" || current === "oracle")) { e.preventDefault(); if (Voice.listening) Voice.stop(); else talkStart(); return; }

    if (current === "boot") {
      if (k === "Enter" || k === " " || k === "Escape") { e.preventDefault(); bootKey(k); }
      return;
    }
    if (current === "title") {                              /* menu de jeu : flèches, Entrée, ou le numéro de la ligne */
      const n = tItems.length;
      if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); tSel = (tSel + (k === "ArrowDown" ? 1 : -1) + n) % n; tPaint(true); Sfx.move(); }
      else if (k === "Enter" || k === " ") { e.preventDefault(); tAct(); }
      else if (/^[1-9]$/.test(k) && +k <= n) { e.preventDefault(); tSel = +k - 1; tPaint(true); tAct(); }
      return;
    }
    if (current === "oath") {
      const ready = $("#oath .holdwrap.in");
      if (k === "Escape") { e.preventDefault(); store.set("sv7.seen", "1"); go("#vol"); return; }
      if (k === "Enter" || k === " ") {
        if (!ready && tg && tg.closest && tg.closest(".obtn")) return;      /* Entrée sur une réponse : le navigateur clique */
        e.preventDefault();
        if (e.repeat) return;
        if (ready && hold) hold.start(); else if (oathAll) oathAll();
      }
      return;
    }
    if (current === "hq") {
      if (!$("#dossier").hidden) {
        if (k === "Tab") {
          const f = $$("#dossier button, #dossier a[href]"), i = f.indexOf(document.activeElement);
          if (f.length) { e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
          return;
        }
        if (k === "Escape") { e.preventDefault(); Sfx.back(); location.hash = "#operations"; }
        else if (k === "ArrowLeft") { e.preventDefault(); setImg(dS.n - 1); }
        else if (k === "ArrowRight") { e.preventDefault(); setImg(dS.n + 1); }
        return;
      }
      if (!$("#trans").hidden) { if (k === "Escape" || k === "Enter" || k === " ") { e.preventDefault(); $("#trans").click(); } return; }
      if (k === "/") { e.preventDefault(); openCmd(); return; }
      if (D.open && /^[1-7]$/.test(k)) { e.preventDefault(); Sfx.select(); location.hash = "#" + S.missions[+k - 1].id; return; }
      if (!D.open && /^[1-6]$/.test(k)) {               /* 1 à 6 : droit sur un univers */
        e.preventDefault();
        const i = +k - 1; Sfx.select();
        if (D.world) location.hash = "#u-" + S.worlds[i].id; else { selectWp(i, true); engage(); }
        return;
      }
      const onCtl = tg && tg.closest && tg.closest("a,button,summary,[role=tab]");
      if (D.open) {
        if (k === "Escape") { e.preventDefault(); Sfx.back(); location.hash = "#vol"; }
        else if ((k === "ArrowLeft" || k === "ArrowRight") && !onCtl) { e.preventDefault(); stepMission(k === "ArrowRight" ? 1 : -1); }
        return;
      }
      if (D.world) {
        if (k === "Escape") { e.preventDefault(); backToDeck(); }
        else if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); Sfx.turn(); stepWp(k === "ArrowRight" ? 1 : -1); }
        else if ((k === "ArrowUp" || k === "ArrowDown") && GAL.n > 1 && !$("#world").classList.contains("film")) { e.preventDefault(); galStep(k === "ArrowDown" ? 1 : -1, true); }
        return;
      }
      if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); stepWp(-1); }
      else if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); stepWp(1); }
      else if (k === "Enter" && !onCtl) { e.preventDefault(); engage(); }
      else if (k === " " && !onCtl) { e.preventDefault(); if (!e.repeat) talkStart(); }
    }
  });
  document.addEventListener("keyup", e => {
    if (current === "oath" && (e.key === "Enter" || e.key === " ") && hold) hold.stop();
    if (current === "hq" && e.key === " ") Voice.stop();
  });
  /* pointerup et click : au doigt, c'est au relâchement que les navigateurs donnent l'accord pour le son */
  ["pointerdown", "pointerup", "click"].forEach(ev => document.addEventListener(ev, () => { Sfx.unlock(); Voice.arm(); if (current === "hq") Sfx.hum(true); }, { capture: true }));
  document.addEventListener("visibilitychange", () => { Sfx.hum(!document.hidden && current === "hq"); });

  $("#skip").addEventListener("click", () => {
    if (current === "boot") endBoot();
    else if (current === "oath") { store.set("sv7.seen", "1"); go("#vol"); }
  });
  $("#boot").addEventListener("click", () => { if (current === "boot" && (bootRun || blasonOn)) endBoot(); });   /* une fois lancée, un clic suffit pour passer */
  /* un clic ou un doigt dans le vide : l'essaim change de forme à partir de ce point */
  $("#title").addEventListener("click", e => {
    if (current !== "title" || e.target.closest("a,button")) return;
    const r = $("#adn").getBoundingClientRect(), k = window.Adn.next(e.clientX - r.left, e.clientY - r.top);
    if (k) { Sfx.select(); if (k === "galaxy") Sfx.cue("whale", { gain: .45 }); }
  });
  /* après un clic de souris sur un bouton du poste, le clavier reprend la main (Entrée engage, ← → tournent) */
  document.addEventListener("click", e => {
    if (!e.detail || current !== "hq" || D.open || !e.target.closest) return;
    const b = e.target.closest("#snd,.dk-arrow,.hud-btn,.wp,.dk-coach button");
    if (b && b === document.activeElement) b.blur();
  });
  $("#snd").addEventListener("click", toggleSound);
  Voice.mute(!Sfx.on);
  paintSound();
  $("#vis").innerHTML = '<span class="vl" aria-hidden="true">' + esc(S.deck.vision.label) + "</span>" + VORDER.map(v =>
    '<button type="button" role="radio" data-v="' + v + '" aria-checked="false" aria-label="' + esc(S.deck.vision.label + " " + S.deck.vision.modes[v]) + '" title="' + esc(S.deck.vision.modes[v]) + '"><i></i><span>' + esc(S.deck.vision.modes[v]) + "</span></button>").join("");
  $("#vis").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) { setVision(b.dataset.v); if (e.detail) b.blur(); } });
  setVision(store.get("sv8.vision") || "std", true);

  /* ---------------------------------------------------------------- ROUTEUR */
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    let [a, b] = h.split("/");
    if (/^op-/.test(a)) { b = a.slice(3); a = "operations"; }   /* #op-<clé> = dossier */
    if (!a) {
      if (current === "boot") return;
      backHash = "#";
      const noboot = ss.get("sv9.noboot") === "1"; if (noboot) ss.set("sv9.noboot", "0");
      if (!booted && !EMBED && !noboot) boot();
      else { booted = true; goTitle(); }
      return;
    }
    booted = true;
    if (a === "oracle" || a === "questions") {
      if (S.eye.on) { location.replace(eyeHref()); return; }
      a = "liaison"; b = undefined; history.replaceState(null, "", "#liaison");
    }
    backHash = location.hash;
    if (a === "serment") { goOath(); return; }
    if (a === "vol") { goHQ(null); return; }
    if (/^u-/.test(a) && S.worlds.some(w => w.id === a.slice(2))) { goHQ(null, null, a.slice(2)); return; }
    if (S.missions.some(m => m.id === a)) { goHQ(a, b); return; }
    history.replaceState(null, "", "#vol");
    goHQ(null);
  }
  addEventListener("hashchange", route);
  route();
  if (current !== "boot" && Sfx.on) sonPermis();
})();
