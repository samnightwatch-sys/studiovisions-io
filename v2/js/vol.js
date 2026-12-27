/* =====================================================================
   VOL (v10.2.0) : on voyage dans l'espace, entre les logos.
   Arrivée : les six logos en escadrille, en perspective. Puis ils se séparent, et on vole de l'un à l'autre.
   WebGL 2, sans bibliothèque. Sans WebGL, app.js garde la rangée de logos à plat.
   Repère : x à droite, y en haut, z devant. Le vaisseau a une position et un cap (yaw).
   ===================================================================== */
(function () {
  "use strict";
  const D0 = 10;                                             /* distance d'arrêt devant un logo */
  const RM = window.FX.RM, NIV = 9;                          /* couches de métal par logo : l'épaisseur */
  let gl, cv, W = 0, H = 0, dpr = 1, ok = false, cb = {}, logos = [], V = { vx: 0, vy: 0, f: 1, hy: 0, hSel: 200 };
  let pr = {}, buf = {}, last = 0, tm = 0;
  const ship = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, bank: 0, boost: 0 };
  let vol = null, sel = 0, etat = "repos", attente = 0, loin = [], pres = [], ombre = 0, bruit = 0;

  const mod = (a, n) => ((a % n) + n) % n, mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, doux = k => k * k * (3 - 2 * k);
  const dY = (a, b) => mod(a - b + Math.PI, Math.PI * 2) - Math.PI;

  /* ---------- programmes ---------- */
  const VS_CIEL = "#version 300 es\nin vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}";
  /* la planète : une ligne d'horizon courbe, son atmosphère, et une surface qui défile dessous */
  const FS_CIEL = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform vec2 R,C;uniform float F,HY,ROL,YAW,T,B,CB;uniform vec3 POS,TEI;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
void main(){vec2 x=vec2((q.x*.5+.5)*R.x,(.5-q.y*.5)*R.y);vec2 d=x-C;float c=cos(ROL),s=sin(ROL);d=vec2(c*d.x+s*d.y,-s*d.x+c*d.y);
float y=(d.y-HY)/F,u=d.x/F;float e=y-CB*u*u;                       /* e<0 : le ciel ; e>0 : la planète */
vec3 col=vec3(.004,.008,.013);float jour=.55+.45*cos((u*1.1)-.12);
if(e<0.){float k=-e;col+=vec3(.05,.13,.2)*exp(-k*5.)*jour*.85+vec3(.22,.5,.72)*exp(-k*26.)*jour*.7+vec3(.75,.93,1.)*exp(-k*150.)*jour*1.15;
 float neb=fb(vec2(u*1.3+YAW*1.1,y*2.2)+3.);col+=vec3(.012,.03,.042)*smoothstep(.45,.85,neb);}
else{float z=.05/(e+.0035);vec2 g=vec2(u*z,z);float cy=cos(YAW),sy=sin(YAW);g=vec2(cy*g.x+sy*g.y,-sy*g.x+cy*g.y)+POS.xz*.012;
 float a=fb(g*2.1),b=fb(g*7.+a*2.);float nu=smoothstep(.46,.78,a*.65+b*.42);float br=exp(-e*17.);
 col=vec3(.006,.016,.024)+vec3(.1,.2,.27)*nu*(.1+.9*br)*jour*1.1;
 col+=vec3(.12,.34,.5)*exp(-e*20.)*jour*.75+vec3(.8,.95,1.)*exp(-e*110.)*jour*.95;
 float v=step(.965,h(floor(g*46.)))*smoothstep(.5,.75,fb(g*1.3+40.))*smoothstep(.012,.05,e)*(1.-smoothstep(.12,.42,e));col+=vec3(.75,.9,1.)*v*.42;}
col*=1.+B*.5;col=mix(col,TEI*dot(col,vec3(.3,.6,.3))*1.5,step(.01,TEI.x+TEI.y+TEI.z));
col+=(h(x+fract(T))-.5)*.012;o=vec4(col,1.);}`;
  const VS_PT = "#version 300 es\nin vec4 p;in float a;out float A;uniform vec2 R;void main(){A=a;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);gl_PointSize=p.z;}";
  const FS_PT = "#version 300 es\nprecision mediump float;in float A;out vec4 o;uniform float L;uniform vec3 K;void main(){float a=A;if(L<.5){float r=length(gl_PointCoord-.5)*2.;a*=smoothstep(1.,.15,r);}o=vec4(K*a,a);}";
  const VS_LG = "#version 300 es\nin vec4 p;in vec2 t;out vec2 u;uniform vec2 R;void main(){u=t;gl_Position=vec4((p.x/R.x*2.-1.)*p.w,(1.-p.y/R.y*2.)*p.w,0.,p.w);}";
  const FS_LG = `#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D S;uniform float A,K,SH,FL;uniform vec3 TEI;
void main(){if(FL>.5){float r=length((u-.5)*2.);float g=pow(max(0.,1.-r),2.2)*A;o=vec4(vec3(.2,.45,.62)*g,g*.0);return;}
vec4 c=texture(S,u);vec3 k=c.rgb*K;float b=u.x+u.y*.35;k+=c.a*vec3(1.)*smoothstep(.09,0.,abs(b-SH))*.55*step(.99,K);
k=mix(k,TEI*dot(k,vec3(.33)),step(.01,TEI.x+TEI.y+TEI.z));o=vec4(k,c.a)*A;}`;
  function prog(v, f) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    return { p, u, a: n => gl.getAttribLocation(p, n) };
  }

  function init(canvas, liste, rappels) {
    cv = canvas; cb = rappels || {};
    try {
      gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" });
      if (!gl) return false;
      pr.ciel = prog(VS_CIEL, FS_CIEL); pr.pt = prog(VS_PT, FS_PT); pr.lg = prog(VS_LG, FS_LG);
      buf.q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf.q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      buf.d = gl.createBuffer();
    } catch (e) { console.warn("vol", e); return false; }
    const an = gl.getExtension("EXT_texture_filter_anisotropic");
    logos = liste.map((m, i) => {
      const t = gl.createTexture(), o = { r: m.r, o: m.o, tex: t, pret: false, p: [0, 0, 60], de: null, vers: null, a: 1, yaw: 0, cache: 0, i };
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      const im = new Image(); im.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        o.pret = true;
      }; im.src = m.src; return o;
    });
    let g = 7; const rnd = () => (g = (g * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 520; i++) loin.push([rnd() * Math.PI * 2, rnd() * .9 - .12, .6 + rnd() * 1.5, .15 + Math.pow(rnd(), 3) * .85]);
    for (let i = 0; i < 900; i++) pres.push([rnd() * 160, rnd() * 80, rnd() * 160, .3 + rnd() * .7]);
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); ok = false; cb.perdu && cb.perdu(); });
    ok = true; return true;
  }

  /* cadre : l'endroit où l'on regarde (vx, vy), la focale, l'horizon, la hauteur voulue du logo visé */
  function taille(w, h, c) {
    if (!ok) return;
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 1.6, Math.max(1, Math.sqrt(7e6 / (w * h))));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    V = c; V.S = V.hSel * D0 / V.f;                          /* hauteur d'un logo dans le monde */
    if (etat !== "vol" && etat !== "arrivee") pose();
  }

  /* ---------- où sont les logos autour d'un point d'arrêt ---------- */
  function repere(P, x, y, z) { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); return [P.x + x * c + z * s, P.y + y, P.z - x * s + z * c]; }
  function place(P, o) {                                     /* o : rang par rapport au logo visé, de −2 à 3 */
    const z = [D0, 27, 47, 74][Math.abs(o)], b = W < 700 ? [0, .62, .8, .3] : [0, .56, .8, .24], e = W < 700 ? [0, .2, .36, .47] : [0, .1, .3, .5];
    const sx = Math.sign(o) * b[Math.abs(o)] * W / 2, sy = e[Math.abs(o)] * V.haut;
    return { p: repere(P, sx * z / V.f, sy * z / V.f, z), yaw: P.yaw - Math.sign(o) * [0, .42, .5, .2][Math.abs(o)] };
  }
  function escadrille(P, ordre) {
    const g = W < 1000 && H > W * .9, R = [], n = ordre.length, large = i => logos[i].r * logos[i].o * V.S * V.f;
    if (g) {                                                 /* téléphone : deux rangées de trois */
      const z = Math.max(...ordre.map(large)) / (W * .285), dy = V.haut * 1.02;
      ordre.forEach((i, q) => { const j = (q + n - 1) % n, l = j < 3 ? 0 : 1, c = j % 3 - 1, zz = z * (1 + Math.abs(c) * .1 + l * .06); R[i] = { p: repere(P, c * W * .315 * zz / V.f, (l ? -.235 : .255) * dy * zz / V.f, zz), yaw: P.yaw - c * .3 }; });
    } else {                                                 /* en V : le milieu devant, les bords plus loin */
      const pf = [1, .86, .7], k = q => pf[Math.min(2, Math.abs(q - 2))] || .6, kk = ordre.map((_, q) => q === 5 ? .6 : k(q)), gap = W * .034;
      const tot = ordre.reduce((a, i, q) => a + large(i) * kk[q], 0), z0 = Math.max(D0 * 1.12, D0 * tot / D0 / (W * .84 - gap * (n - 1)) * 1), px = ordre.map((i, q) => large(i) * kk[q] / z0);
      let x = -(px.reduce((a, b) => a + b, 0) + gap * (n - 1)) / 2;
      ordre.forEach((i, q) => { const zz = z0 / kk[q], sx = x + px[q] / 2; x += px[q] + gap; R[i] = { p: repere(P, sx * zz / V.f, (1 - kk[q]) * V.haut * .5 * zz / V.f, zz), yaw: P.yaw - sx / W * .95 }; });
    }
    return R;
  }
  const rang = (i, s) => { const n = logos.length, o = mod(i - s, n); return o > n / 2 ? o - n : o; };
  function pose() {                                          /* tout en place, sans mouvement */
    vol = null; const R = etat === "groupe" ? escadrille(ship, cb.ordre) : null;
    logos.forEach((l, i) => { const q = R ? R[i] : place(ship, rang(i, sel)); l.p = q.p.slice(); l.yaw = q.yaw; l.a = 1; l.de = l.vers = null; });
  }

  /* ---------- voler ---------- */
  function partir(B, dur, S, opt) {
    const P0 = { x: ship.x, y: ship.y, z: ship.z, yaw: ship.yaw }, d = Math.hypot(B.x - P0.x, B.z - P0.z), s = Math.sin(P0.yaw), c = Math.cos(P0.yaw), q = (opt && opt.elan !== undefined) ? opt.elan : .3;
    vol = { t: 0, dur, P0, B, C: { x: P0.x + s * d * q, y: mix(P0.y, B.y, .5), z: P0.z + c * d * q }, v0: [ship.vx, ship.vy, ship.vz], dyaw: dY(B.yaw, P0.yaw), fort: (opt && opt.fort) || 1, fin: opt && opt.fin };
    logos.forEach((l, i) => { l.de = { p: l.p.slice(), yaw: l.yaw, a: l.a }; l.vers = S[i]; const x = [l.p[0] - P0.x, l.p[2] - P0.z]; l.saute = opt && opt.saute === i; });
    etat = "vol";
  }
  function vers(i) {
    if (!ok) { sel = i; return; }
    const avant = sel; sel = i; attente = 0;
    if (RM) { etat = "repos"; pose(); return; }
    const l = logos[i], T = l.vers ? l.vers.p : l.p, yaw = Math.atan2(T[0] - ship.x, T[2] - ship.z);
    const B = { x: T[0] - Math.sin(yaw) * D0, y: T[1], z: T[2] - Math.cos(yaw) * D0, yaw }, S = logos.map((_, j) => place(B, rang(j, i)));
    if (etat === "groupe" || etat === "arrivee") { separe(); return; }
    S[i] = { p: T.slice(), yaw };
    const d = Math.hypot(B.x - ship.x, B.z - ship.z);
    partir(B, clamp(1.55 + d * .012, 1.6, 2.4), S, { saute: avant === i ? -1 : avant, fort: 1, elan: .22 });
    cb.vroum && cb.vroum(1.35);
  }
  /* fin de l'escadrille : on accélère, les logos s'écartent, celui qu'on vise reste devant */
  function separe() {
    const l = logos[sel], yaw = clamp(Math.atan2(l.p[0] - ship.x, l.p[2] - ship.z), -9, 9), a = 46;
    const B = { x: ship.x + Math.sin(yaw) * a, y: 0, z: ship.z + Math.cos(yaw) * a, yaw };
    partir(B, 2.5, logos.map((_, j) => place(B, rang(j, sel))), { fort: 1.15, elan: .3 });
    cb.vroum && cb.vroum(1.8);
  }
  function arrive(s) {                                       /* première entrée : on arrive de loin sur les six logos */
    sel = s; if (!ok) return;
    ship.x = ship.y = ship.z = ship.yaw = ship.vx = ship.vy = ship.vz = 0; etat = "groupe"; pose();
    if (RM) return;
    const R = logos.map(l => ({ p: l.p.slice(), yaw: l.yaw }));
    ship.z = -150; partir({ x: 0, y: 0, z: 0, yaw: 0 }, 3.1, R, { fort: 1, elan: .5, fin: "groupe" }); etat = "arrivee";
    cb.vroum && cb.vroum(2.2);
  }
  function retour(s) {                                       /* on revient d'une page : une courte approche */
    sel = s; if (!ok) return;
    etat = "repos"; ship.y = 0; ship.vx = ship.vy = ship.vz = 0; pose(); if (RM) return;
    const S = logos.map(l => ({ p: l.p.slice(), yaw: l.yaw })), B = { x: ship.x, y: 0, z: ship.z, yaw: ship.yaw };
    ship.x -= Math.sin(ship.yaw) * 9; ship.z -= Math.cos(ship.yaw) * 9; partir(B, 1.3, S, { fort: .35 });
  }

  function avance(dt) {
    const ox = ship.x, oy = ship.y, oz = ship.z; let bank = 0, boost = 0;
    if (vol) {
      vol.t += dt; const k = Math.min(1, vol.t / vol.dur), arr = etat === "arrivee", e = arr ? 1 - Math.pow(1 - k, 3) : io(k), i = 1 - e, a = Math.exp(-vol.t * 5) * vol.t * (1 - k), v = vol;
      ship.x = i * i * v.P0.x + 2 * i * e * v.C.x + e * e * v.B.x + v.v0[0] * a; ship.y = mix(v.P0.y, v.B.y, e) + v.v0[1] * a; ship.z = i * i * v.P0.z + 2 * i * e * v.C.z + e * e * v.B.z + v.v0[2] * a;
      ship.yaw = v.P0.yaw + v.dyaw * doux(Math.min(1, k * 1.12));
      const cl = arr ? Math.pow(1 - k, 1.4) : Math.sin(Math.PI * k); boost = cl * v.fort; bank = clamp(v.dyaw * 1.25, -.5, .5) * Math.sin(Math.PI * Math.min(1, k * 1.05));
      const m = doux(clamp((k - .1) / .8, 0, 1));
      logos.forEach(l => {
        if (!l.vers) return;
        if (l.saute && !arr) {                               /* le logo qu'on quitte passe au ras de la vitre, puis reparaît à sa place */
          if (k < .62) { l.p = l.de.p.slice(); l.yaw = l.de.yaw; l.a = l.de.a * (1 - clamp((k - .5) / .12, 0, 1)); } else { l.p = l.vers.p.slice(); l.yaw = l.vers.yaw; l.a = doux((k - .62) / .38); }
          return;
        }
        for (let q = 0; q < 3; q++) l.p[q] = mix(l.de.p[q], l.vers.p[q], m);
        l.yaw = l.de.yaw + dY(l.vers.yaw, l.de.yaw) * m; l.a = mix(l.de.a, 1, m);
      });
      if (k === 1) { const f = vol.fin; vol = null; logos.forEach(l => { l.p = l.vers.p.slice(); l.yaw = l.vers.yaw; l.vers = l.de = null; l.a = 1; l.saute = false; }); etat = f || "repos"; if (f === "groupe") attente = 3.2; cb.arrive && cb.arrive(etat); }
    } else if (etat === "groupe" && !RM) { attente -= dt; if (attente <= 0 && !cb.pause()) separe(); }
    if (dt > 0) { ship.vx = (ship.x - ox) / dt; ship.vy = (ship.y - oy) / dt; ship.vz = (ship.z - oz) / dt; }
    ship.bank += (bank - ship.bank) * Math.min(1, dt * 7); ship.boost += (boost - ship.boost) * Math.min(1, dt * 9);
  }

  /* ---------- dessin ---------- */
  function tampon(p, noms, data, pas) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf.d); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW); let o = 0;
    noms.forEach(([n, k]) => { const a = p.a(n); if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, pas * 4, o); } o += k * 4; });
  }
  /* o : { warp, pousse, mx, my, voile, logos, teinte } */
  function image(now, o) {
    if (!ok || !W) return null;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; tm += dt; avance(dt);
    const w = o.warp || 0, coup = Math.max(ship.boost, w, (o.pousse || 0) * .4), f = V.f * (1 - coup * .26), rol = -ship.bank - o.mx * .05;
    const vx = V.vx - o.mx * 16, vy = V.vy - o.my * 10, cr = Math.cos(rol), sr = Math.sin(rol), cy = Math.cos(ship.yaw), sy = Math.sin(ship.yaw);
    const av = w * w * (D0 - 1.1) + (o.pousse || 0) * 1.6, px = ship.x + sy * av, pz = ship.z + cy * av, py = ship.y + Math.sin(tm * .7) * .05 * (RM ? 0 : 1);
    const cam = p => { const a = p[0] - px, b = p[2] - pz; return [a * cy - b * sy, p[1] - py, a * sy + b * cy]; };
    const ecran = (x, y, z) => { const a = x / z * f, b = -y / z * f; return [vx + a * cr - b * sr, vy + a * sr + b * cr]; };
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const T3 = o.teinte || [0, 0, 0];
    { const p = pr.ciel; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, buf.q); const a = p.a("p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(p.u.R, W, H); gl.uniform2f(p.u.C, vx, vy); gl.uniform1f(p.u.F, f); gl.uniform1f(p.u.HY, V.hy - vy + o.my * -14); gl.uniform1f(p.u.ROL, rol); gl.uniform1f(p.u.YAW, ship.yaw); gl.uniform1f(p.u.T, RM ? 0 : tm); gl.uniform1f(p.u.B, coup); gl.uniform1f(p.u.CB, W < 700 ? .2 : .16); gl.uniform3f(p.u.POS, px, py, pz + (RM ? 0 : tm * 1.6)); gl.uniform3f(p.u.TEI, T3[0], T3[1], T3[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    /* étoiles : au loin elles tournent avec le cap ; tout près, elles filent */
    const A = [], B = [], lim = V.hy + 4;
    for (const s of loin) { const a = dY(s[0], ship.yaw); if (Math.abs(a) > 1.2) continue; const q = ecran(Math.tan(a), s[1], 1); if (q[1] > lim || q[1] < -4) continue; A.push(q[0], q[1], s[2] * dpr * 1.5, 1, s[3]); }
    const cx = (ship.vx * cy - ship.vz * sy), cz = (ship.vx * sy + ship.vz * cy) + coup * 55 + 1.6, tr = .035 + coup * .05;
    for (const s of pres) {
      const a = mod(s[0] - px, 160) - 80, y = s[1] - 40, b = mod(s[2] - pz - tm * (1.6), 160) - 80, x = a * cy - b * sy, z = a * sy + b * cy; if (z < 1.2) continue;
      const q = ecran(x, y, z), al = s[3] * Math.min(1, 14 / z) * (1 - Math.min(1, z / 80)); if (q[0] < -200 || q[0] > W + 200) continue;
      if (coup > .04) { const z2 = Math.max(.7, z + cz * tr), r = ecran(x + cx * tr, y, z2); const dx = r[0] - q[0], dy = r[1] - q[1], n = Math.hypot(dx, dy) || 1, e = clamp(13 / z, .5, 3.2) / n, nx = -dy * e, ny = dx * e, v = Math.min(1, al * (.6 + coup * 2.6)); B.push(q[0] + nx, q[1] + ny, 1, 1, v, q[0] - nx, q[1] - ny, 1, 1, v, r[0], r[1], 1, 1, 0); }
      else A.push(q[0], q[1], clamp(26 / z, 1, 3.2) * dpr, 1, al * .8);
    }
    { const p = pr.pt; gl.useProgram(p.p); gl.uniform2f(p.u.R, W, H); gl.uniform3f(p.u.K, .82, .93, 1); gl.uniform1f(p.u.L, 0); tampon(p, [["p", 4], ["a", 1]], new Float32Array(A), 5); gl.drawArrays(gl.POINTS, 0, A.length / 5);
      if (B.length) { gl.uniform1f(p.u.L, 1); tampon(p, [["p", 4], ["a", 1]], new Float32Array(B), 5); gl.drawArrays(gl.TRIANGLES, 0, B.length / 5); } }
    /* les logos, du plus loin au plus près */
    const res = [];
    if (o.logos) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const p = pr.lg; gl.useProgram(p.p); gl.uniform2f(p.u.R, W, H); gl.uniform1i(p.u.S, 0); gl.uniform3f(p.u.TEI, T3[0], T3[1], T3[2]);
      logos.map(l => ({ l, c: cam(l.p) })).sort((a, b) => b.c[2] - a.c[2]).forEach(({ l, c }) => {
        const i = l.i, near = clamp((c[2] - 1) / 2.4, 0, 1), loinA = clamp(1.25 - c[2] / 170, .12, 1); let al = l.a * near * loinA * (c[2] > 34 ? .82 : 1) * (1 - w * (i === sel ? .55 : .9));
        res[i] = null; if (c[2] < .8 || al < .01) return;
        const hh = V.S * l.o / 2, hw = hh * l.r, sw = RM ? 0 : Math.sin(tm * .55 + i * 1.7) * (i === sel ? .13 : .08), a = l.yaw + sw - ship.yaw, ca = Math.cos(a), sa = Math.sin(a), y0 = c[1] + (RM ? 0 : Math.sin(tm * .9 + i) * .012 * V.S), ep = V.S * .011;
        const coin = (x, y, e) => { const X = c[0] + x * ca + e * sa, Z = c[2] - x * sa + e * ca, q = ecran(X, y0 + y, Math.max(.35, Z)); return [q[0], q[1], 1, Math.max(.35, Z)]; };
        const quad = (kx, e) => { const q = [coin(-hw * kx, hh * kx, e), coin(hw * kx, hh * kx, e), coin(-hw * kx, -hh * kx, e), coin(hw * kx, -hh * kx, e)], t = [[0, 0], [1, 0], [0, 1], [1, 1]], d = []; for (let j = 0; j < 4; j++) d.push(q[j][0], q[j][1], 0, q[j][3], t[j][0], t[j][1]); tampon(p, [["p", 4], ["t", 2]], new Float32Array(d), 6); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, l.tex);
        if (i === sel && etat !== "groupe" && etat !== "arrivee") { gl.uniform1f(p.u.FL, 1); gl.uniform1f(p.u.A, .22 * al); quad(1.7, .2); }
        gl.uniform1f(p.u.FL, 0); gl.uniform1f(p.u.SH, -9);
        const n = c[2] > 40 ? 3 : NIV; gl.uniform1f(p.u.A, al);
        for (let j = n; j > 0; j--) { gl.uniform1f(p.u.K, .16 + .22 * (1 - j / n)); quad(1, j * ep * NIV / n); }
        gl.uniform1f(p.u.K, 1.12); gl.uniform1f(p.u.SH, i === sel ? mod(tm * .28, 2.4) - .4 : -9); quad(1, 0);
        const h = ecran(c[0], y0 + hh, c[2]), b = ecran(c[0], y0 - hh, c[2]);
        res[i] = { x: (h[0] + b[0]) / 2, y: (h[1] + b[1]) / 2, w: 2 * hw / c[2] * f * Math.abs(ca), h: 2 * hh / c[2] * f, z: c[2], a: al };
      });
    }
    return { logos: res, bank: ship.bank, boost: coup, etat, cap: ship.yaw };
  }
  window.Vol = { init, taille, image, vers, arrive, retour, get ok() { return ok; }, get etat() { return etat; }, get sel() { return sel; }, set sel(v) { sel = v; } };
})();
