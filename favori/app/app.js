/* Château Favori, app mobile : rendu, navigation, feuilles, stories, panier, musique */
(function(){
'use strict';
const F = window.FAV, {im, UI} = F;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LANGS = ['fr','en','es'];
let lang = (() => { try { return localStorage.getItem('favori-lang') || ((navigator.language || 'fr').slice(0,2)); } catch (e) { return 'fr'; } })();
if (!LANGS.includes(lang)) lang = 'fr';
const li = () => LANGS.indexOf(lang);
const t = (a) => Array.isArray(a) ? (a[li()] ?? a[0]) : a;
const u = (k) => t(UI[k]);
const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ic = (n, c = '') => `<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const euro = (n) => lang === 'en' ? '€' + n : n + ' €';
const PBY = Object.fromEntries(F.P.map((p) => [p.id, p]));
const vib = (n = 8) => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = 'contact@chateau-favori.fr';

/* ---------- composants ---------- */
const carousel = (items, opts = {}) => `<div class="car" style="--arr-top:${opts.top || '40%'}">
  <button class="arr l" data-dir="-1" aria-label="${u('prev')}">${ic('caret-left')}</button>
  <div class="track">${items}</div>
  <button class="arr r" data-dir="1" aria-label="${u('next')}">${ic('caret-right')}</button>
  ${opts.prog ? '<div class="prog"><i></i></div>' : ''}
  <p class="swipe"><i>←</i>${u('swipe')}<i>→</i></p></div>`;
const bottle = (p, sub) => `<button class="bt tap rv" data-prod="${p.id}"><div class="frame ${p.cover ? 'cover' : ''}"><img src="${p.img}" alt="${esc(t(p.name))}" loading="lazy" decoding="async"></div>
  <span class="k">${sub ? t(sub) : t(p.kind)}</span><span class="n">${t(p.name)}</span>${sub ? '' : `<span class="p">${euro(p.price)}</span>`}</button>`;
const hero = (img, cap, title, lead, ctas = '', cls = '', pos = '50% 50%') => `<header class="hero ${cls}" data-hero><div class="bg"><img class="para" src="${img}" alt="" style="object-position:${pos}" fetchpriority="high"></div>
  ${cap ? `<p class="cap">${cap}</p>` : ''}<h1 class="h1">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${ctas ? `<div class="ctas">${ctas}</div>` : ''}</header>`;
const head = (cap, title, lead = '', extra = '') => `<div class="hd rv">${cap ? `<p class="cap">${cap}</p>` : ''}<h2 class="h2">${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}${extra}</div>`;
const storiesRow = () => `<nav class="stories" aria-label="Stories">${F.S.map((s) => `<button class="story" data-story="${s.id}"><span class="ring"><img src="${s.cover}" alt="" loading="lazy"></span><span>${t(s.t)}</span></button>`).join('')}</nav>`;
const footer = () => `<footer class="foot">
  <img class="wm" src="${im('cb54a8da')}" alt="Favori"><p class="lead" style="color:#C9BDB3;margin-top:16px">${t(['Votre rosé bio de Provence, certifié biologique et HVE.','Your organic rosé from Provence, certified organic and HVE.','Su rosado ecológico de Provenza, certificado ecológico y HVE.'])}</p>
  <div class="rowl">
   <a href="https://www.google.com/maps/search/?api=1&query=Ch%C3%A2teau+Favori+414+Ancien+Chemin+de+Barjols+83149+Bras" target="_blank" rel="noopener">${ic('map-pin')}<span>414 Ancien Chemin de Barjols<br>83149 Bras, Provence Verte</span></a>
   <a href="tel:+33494591385">${ic('phone')}04 94 59 13 85</a>
   <a href="mailto:${EMAIL}">${ic('envelope-simple')}${EMAIL}</a>
   <a href="https://www.instagram.com/vignoblechateaufavori/" target="_blank" rel="noopener">${ic('instagram-logo')}@vignoblechateaufavori</a>
   <a href="../index.html" data-desk>${ic('arrow-up-right')}${u('desktop')}</a>
   <a href="#" data-install>${ic('device-mobile')}${u('install')}</a>
  </div>
  <p class="small">${u('warn')}<br>© Château Favori</p></footer>`;

/* ---------- vues ---------- */
function vHome(){
  const col = ['cf','cfm','med','medb','fav','can'].map((id) => bottle(PBY[id])).join('');
  const nums = [[45,'ha',['hectares de vignes','hectares of vines','hectáreas de viñas']],[200,'m',['mètres d\'altitude','metres above sea level','metros de altitud']],[600,'m²',['de panneaux solaires','of solar panels','de paneles solares']],[2000,'',['ans de culture de la vigne','years of vine growing','años de cultivo de la viña']]];
  return hero(im('6cdc8934'), '', `<img class="wm" src="${im('cb54a8da')}" alt="Favori">`,
    t(['Votre rosé bio de Provence, né dans un amphithéâtre de vignes.','Your organic rosé from Provence, born in an amphitheatre of vines.','Su rosado ecológico de Provenza, nacido en un anfiteatro de viñas.']),
    `<a class="btn glass" href="#vins">${t(['Découvrir nos vins','Discover our wines','Descubrir nuestros vinos'])}</a><a class="btn glass" href="#receptions" style="background:transparent">${t(['Recevoir au domaine','Host your event','Celebrar en la finca'])}</a>`, '', '50% 70%')
  .replace('<header class="hero ', `<header class="hero `).replace('data-hero>', `data-hero><img class="medal" src="${im('865a1d30')}" alt="Château Favori Provence">`)
  + storiesRow()
  + `<section class="sec tight">${head(t(['Château Favori','Château Favori','Château Favori']), `<span class="it">${t(['Le nom « Favori » figure déjà sur les cartes de l\'époque napoléonienne.','The name “Favori” already appears on Napoleonic-era maps.','El nombre «Favori» ya aparece en los mapas de la época napoleónica.'])}</span>`, t(['Nous en écrivons aujourd\'hui le chapitre le plus responsable.','Today we are writing its most responsible chapter.','Hoy escribimos su capítulo más responsable.']), `<button class="link" data-hist="0">${u('ourStory')} ${ic('arrow-right')}</button>`)}</section>`
  + `<section class="band peche">${head(t(['La collection','The collection','La colección']), t(['Quatre façons de goûter la Provence','Four ways to taste Provence','Cuatro maneras de saborear la Provenza']))}<div style="margin:0 calc(var(--pad)*-1)">${carousel(col)}</div><p style="margin-top:22px;text-align:center"><a class="btn dark" href="#vins">${u('allCollection')}</a></p></section>`
  + `<section class="sec">${head(t(['Le vignoble','The vineyard','El viñedo']), t(['Un amphithéâtre naturel, autonome en eau et en énergie','A natural amphitheatre, self-sufficient in water and energy','Un anfiteatro natural, autónomo en agua y energía']))}
     <img class="rv" src="${im('a82f81ec')}" alt="" loading="lazy" style="width:calc(100% + var(--pad)*2);margin:0 calc(var(--pad)*-1) 28px;aspect-ratio:4/3;object-fit:cover">
     <div class="nums">${nums.map((n, i) => `<div class="num rv" style="--i:${i}"><b><span class="cnt" data-n="${n[0]}">0</span>${n[1] ? `<small>${n[1]}</small>` : ''}</b><span>${t(n[2])}</span></div>`).join('')}</div>
     <p style="margin-top:20px"><a class="link" href="#domaine">${u('enterEstate')} ${ic('arrow-right')}</a></p></section>`
  + `<section class="band nuit" style="text-align:center">${head(t(['Genius loci','Genius loci','Genius loci']), t(['La gardienne de la vigne','The guardian of the vine','La guardiana de la viña']), t(['Un visage antique né du vignoble : des sarments pour chevelure, des feuilles pour peau, des grappes pour couronne. Elle veille sur le domaine depuis que les Romains y ont planté les premiers ceps.','An ancient face born of the vineyard: vine shoots for hair, leaves for skin, grapes for a crown. She has watched over the estate since the Romans planted the first vines.','Un rostro antiguo nacido del viñedo: sarmientos por cabello, hojas por piel, racimos por corona. Vela por la finca desde que los romanos plantaron las primeras cepas.']))}
     <div class="gard rv"><img src="${im('30987b55')}" alt="${esc(t(['La gardienne de la vigne','The guardian of the vine','La guardiana de la viña']))}" loading="lazy"></div>
     <p class="cap" style="margin-top:18px;letter-spacing:.4em">CVSTOS VINEAE</p><p class="lead" style="font-size:13px;margin-top:8px">${u('lightHint')}</p></section>`
  + `<section class="sec">${head(t(['Au rythme des vignes','To the rhythm of the vines','Al ritmo de las viñas']), t(['Une année à Favori','A year at Favori','Un año en Favori']), t(['De la taille d\'hiver aux vendanges, comme sur notre Instagram.','From winter pruning to harvest, just like on our Instagram.','De la poda de invierno a la vendimia, como en nuestro Instagram.']))}
     <div style="margin:0 calc(var(--pad)*-1)">${carousel(F.YEAR.map((y) => `<article class="pc rv"><div class="ph"><img src="${y[0]}" alt="" loading="lazy"></div><p class="cap">${t(y[1])}</p><p class="t">${t(y[2])}</p></article>`).join(''), {top:'36%'})}</div></section>`
  + `<section class="band creme">${head(t(['L\'Aventure rosé','L\'Aventure rosé','L\'Aventure rosado']), t(['L\'Aventure, le rosé qui voyage.','L\'Aventure, the rosé that travels.','L\'Aventure, el rosado que viaja.']), t(['Notre rosé bio en canette de 187 ml : la Provence à emporter. Victor vous raconte pourquoi nous l\'avons lancé.','Our organic rosé in a 187 ml can: Provence to go. Victor tells you why we launched it.','Nuestro rosado ecológico en lata de 187 ml: la Provenza para llevar. Victor le cuenta por qué la lanzamos.']))}
     <div class="duo rv"><img src="${im('6475e576')}" alt="" loading="lazy"><img src="${im('be703b2e')}" alt="" loading="lazy"></div>
     <p style="margin-top:22px"><button class="link" data-story="aventure">${u('discoverAv')} ${ic('arrow-right')}</button></p></section>`
  + `<section class="sec"><a class="feat rv" href="#receptions"><img src="${im('7bdec24c')}" alt="" loading="lazy"><div class="tx"><p class="cap">${t(['Réceptions et mariages','Weddings and events','Bodas y eventos'])}</p><h2 class="h2">${t(['Votre plus belle table, au milieu des vignes.','Your finest table, among the vines.','Su mesa más bella, entre las viñas.'])}</h2><p class="lead">${t(['La bastide, sa piscine, ses terrasses et ses salons en pierre accueillent mariages, dîners et événements privés.','The bastide, its pool, terraces and stone lounges host weddings, dinners and private events.','La bastida, su piscina, terrazas y salones de piedra acogen bodas, cenas y eventos privados.'])}</p></div></a>
     <button class="btn terra full" style="margin-top:14px" data-wish>${u('share')}</button></section>`
  + `<section class="sec">${head('@vignoblechateaufavori', t(['La vie du domaine','Life at the estate','La vida en la finca']))}
     <div class="grid3 rv" style="margin:0 calc(var(--pad)*-1)">${F.POSTS.slice(0,6).map((p, i) => `<button data-post="${i}"><img src="${im(p[0])}" alt="" loading="lazy"></button>`).join('')}</div>
     <p style="margin-top:16px"><a class="link" href="#journal">${u('allJournal')} ${ic('arrow-right')}</a></p></section>`
  + `<section class="sec"><p class="cap rv" style="text-align:center;margin-bottom:22px">${t(['Distinctions et labels','Awards and labels','Distinciones y sellos'])}</p><div class="marq"><div class="mt">${[...F.AWARDS, ...F.AWARDS].map((a) => `<img src="${a[0]}" alt="${esc(t(a[1]))}" loading="lazy">`).join('')}</div></div></section>`
  + footer();
}

function vWines(){
  return hero(im('8a7495d8'), t(['Nos vins','Our wines','Nuestros vinos']), t(['La collection Favori','The Favori collection','La colección Favori']), t(['Des rosés bio de Provence, du magnum à la canette.','Organic rosés from Provence, from magnum to can.','Rosados ecológicos de Provenza, del mágnum a la lata.']), '', 'short')
  + `<section class="sec tight"><div class="chips" role="tablist">${F.CATS.map((c, i) => `<button class="chip" data-cat="${c[0]}" aria-pressed="${i ? 'false' : 'true'}">${t(c[1])}</button>`).join('')}</div>
     <div class="wgrid" style="margin-top:22px">${F.P.map((p) => `<div class="wcard rv" data-c="${p.cat.join(' ')}"><button class="tap" data-prod="${p.id}" style="display:flex;flex-direction:column;gap:8px;text-align:left"><div class="frame ${p.cover ? 'cover' : ''}"><img src="${p.img}" alt="${esc(t(p.name))}" loading="lazy"></div><span class="k">${t(p.kind)}</span><span class="n">${t(p.name)}</span></button><div class="row"><span class="p">${euro(p.price)} <span class="muted" style="font-size:12px">· ${t(p.fmt)}</span></span><button class="add" data-add="${p.id}" aria-label="${u('add')}">${ic('plus')}</button></div></div>`).join('')}</div>
     <p class="todo" style="margin-top:20px">${u('orderNote')}</p></section>`
  + `<section class="band nuit" style="padding-left:0;padding-right:0"><div style="padding:0 var(--pad)">${head(t(['La gamme en mouvement','The range in motion','La gama en movimiento']), t(['Toutes nos bouteilles, une à une','All our bottles, one by one','Todas nuestras botellas, una a una']))}</div>
     <video src="img/gamme.mp4" muted playsinline loop preload="none" data-auto style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#000"></video></section>`
  + `<section class="sec">${head(t(['L\'Aventure','L\'Aventure','L\'Aventure']), t(['Le rosé bio en canette.','Organic rosé in a can.','Rosado ecológico en lata.']), t(['187 ml de Provence à glisser dans un sac. L\'Aventure existe aussi en rouge, en édition limitée. L\'étiquette est signée par l\'illustrateur Spooker.','187 ml of Provence to slip into a bag. L\'Aventure also comes in red, as a limited edition. The label is by the illustrator Spooker.','187 ml de Provenza para llevar en el bolso. L\'Aventure también existe en tinto, en edición limitada. La etiqueta es del ilustrador Spooker.']))}
     <div class="duo rv"><img src="${im('65c5d071')}" alt="" loading="lazy"><img src="${im('5059a764')}" alt="" loading="lazy"></div>
     <div class="nums" style="margin-top:28px"><div class="num rv"><b><span class="cnt" data-n="187">0</span><small>ml</small></b><span>${t(['par canette','per can','por lata'])}</span></div><div class="num rv" style="--i:1"><b><span class="cnt" data-n="100">0</span><small>%</small></b><span>${t(['bio','organic','ecológico'])}</span></div></div></section>`
  + `<section class="sec">${head(t(['L\'art de vivre Favori','The Favori way of life','El arte de vivir Favori']), t(['Un rosé pour chaque instant','A rosé for every moment','Un rosado para cada momento']))}
     <div style="margin:0 calc(var(--pad)*-1)">${carousel([['c45bb99e',['Au bord de la piscine','By the pool','Junto a la piscina']],['11e46c60',['Une pause dégustation','A tasting break','Una pausa de cata']],['e93b3f48',['Le goût du fruit','The taste of fruit','El sabor de la fruta']],['e78b2f71',['Les longues tablées','Long tables','Largas mesas']],['fa39aec0',['Trinquer','Cheers','Brindar']],['8a7495d8',['Né dans ces vignes','Born in these vines','Nacido en estas viñas']]].map((x) => `<article class="pc rv"><div class="ph"><img src="${im(x[0])}" alt="" loading="lazy"></div><p class="t">${t(x[1])}</p></article>`).join(''), {top:'38%'})}</div></section>`
  + `<section class="sec">${head(t(['Distinctions','Awards','Distinciones']), t(['Salués par la critique','Praised by the critics','Elogiados por la crítica']))}
     <div class="wgrid">${F.AWARDS.slice(0,5).map((a, i) => `<div class="rv" style="--i:${i};display:flex;flex-direction:column;gap:8px"><div class="frame" style="background:var(--blanc)"><img src="${a[0]}" alt="" loading="lazy" style="padding:18%;filter:none"></div><b style="font-family:var(--serif);font-weight:400;font-size:20px;line-height:1.1">${t(a[1])}</b><span class="muted" style="font-size:13px;line-height:1.4">${t(a[2])}</span></div>`).join('')}</div>
     <p class="todo" style="margin-top:14px">${t(['[Cuvée et millésime de chaque distinction à confirmer]','[Wine and vintage for each award to be confirmed]','[Vino y añada de cada distinción por confirmar]'])}</p></section>`
  + `<section class="band creme">${head(t(['Où nous trouver','Where to find us','Dónde encontrarnos']), t(['De Bruxelles aux festivals d\'été','From Brussels to summer festivals','De Bruselas a los festivales de verano']))}
     <ul class="ul">${[['Bruxelles','Vertigo · Jalousy · Bleu Brussels'],['Knokke','River Woods'],[t(['Festivals','Festivals','Festivales']),'Paradise City · Esperanzah · We Love Green'],[t(['Allemagne','Germany','Alemania']),t(['Club Lavender · 3 ans dans son top rosé','Club Lavender · 3 years in its top rosés','Club Lavender · 3 años en su top de rosados'])]].map((r) => `<li>${ic('map-pin')}<span><b style="font-weight:400">${r[0]}</b><br><span class="muted">${r[1]}</span></span></li>`).join('')}</ul>
     <div style="margin-top:22px;padding:20px;border-radius:var(--r);background:var(--blanc)"><p class="cap">${t(['Aussi en ligne','Also online','También en línea'])}</p><p style="font-family:var(--serif);font-size:24px;margin-top:6px">${t(['Sur Vivino','On Vivino','En Vivino'])}</p><p class="muted" style="font-size:14px;margin-top:4px">${t(['−10 % sur votre première commande avec le code du domaine.','10% off your first order with the estate\'s code.','−10 % en su primer pedido con el código de la finca.'])}</p><a class="btn line sm" style="margin-top:14px" href="https://www.vivino.com/search/wines?q=chateau%20favori" target="_blank" rel="noopener">${t(['Voir sur Vivino','View on Vivino','Ver en Vivino'])} ${ic('arrow-up-right','s')}</a></div></section>`
  + footer();
}

function vEstate(){
  const m0 = new Date().getMonth();
  return hero(im('31545881'), t(['Le domaine','The estate','La finca']), t(['L\'endroit favori de la vigne','The vine\'s favourite place','El lugar favorito de la viña']), t(['Château Favori, au cœur de la Provence Verte.','Château Favori, in the heart of Provence Verte.','Château Favori, en el corazón de la Provence Verte.']), '', 'short')
  + `<section class="sec">${head(t(['Histoire et terroir','History and terroir','Historia y terruño']), t(['Un nom sur les cartes de Napoléon','A name on Napoleon\'s maps','Un nombre en los mapas de Napoleón']))}
     <div class="tl">${[[['Deux millénaires','Two millennia','Dos milenios'],['Les terres de Favori sont cultivées depuis près de deux mille ans, dans un amphithéâtre naturel bordé de restanques en pierre calcaire.','Favori\'s land has been farmed for nearly two thousand years, in a natural amphitheatre lined with limestone terraces.','Las tierras de Favori se cultivan desde hace casi dos mil años, en un anfiteatro natural bordeado de bancales de piedra caliza.']],
       [['Il y a 200 ans','200 years ago','Hace 200 años'],['Le domaine figure déjà sur les cartes de l\'époque napoléonienne. Selon la légende locale, c\'était « l\'endroit favori » pour planter la vigne.','The estate already appears on Napoleonic maps. Local legend says it was the “favourite place” to plant vines.','La finca ya figura en los mapas napoleónicos. Según la leyenda local, era «el lugar favorito» para plantar viñas.']],
       [['2017','2017','2017'],['Thierry, ingénieur et petit-fils d\'agriculteurs ardennais, reprend le domaine familial. Avec Sarah, il en fait un exemple de viticulture responsable.','Thierry, an engineer and grandson of Ardennes farmers, takes over the family estate. With Sarah, he makes it a model of responsible winegrowing.','Thierry, ingeniero y nieto de agricultores de las Ardenas, retoma la finca familiar. Con Sarah, la convierte en un ejemplo de viticultura responsable.']]].map((s) => `<div class="st rv"><span class="when">${t(s[0])}</span><p>${t(s[1])}</p></div>`).join('')}</div>
     <button class="btn dark full" style="margin-top:28px" data-hist="0">${ic('scroll')} ${u('history')}</button></section>`
  + `<section class="sec">${head(t(['Les fondateurs','The founders','Los fundadores']), t(['Un duo familial à la tête du domaine','A family duo at the head of the estate','Un dúo familiar al frente de la finca']))}
     <img class="rv" src="${im('d6d3bbb6')}" alt="Thierry Pierson et Sarah Gertz" loading="lazy" style="width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 25%;border-radius:var(--r)">
     <blockquote class="rv" style="margin:24px 0 0;font-family:var(--serif);font-style:italic;font-size:26px;line-height:1.25">« ${t(['Je veux que le domaine soit un exemple de viticulture responsable.','I want the estate to be a model of responsible winegrowing.','Quiero que la finca sea un ejemplo de viticultura responsable.'])} »<footer style="font-style:normal;font-family:var(--sans);font-size:13px;color:var(--gris);margin-top:10px">Thierry Pierson</footer></blockquote>
     <p class="lead rv" style="margin-top:16px">${t(['Thierry Pierson pilote la vigne et le vin, et raconte le domaine dans ses vidéos. Sarah Gertz, passionnée de décoration intérieure, aménage chaque espace du château, a lancé les retraites de yoga et tient les stories du compte.','Thierry Pierson runs the vines and the wine, and tells the estate\'s story in his videos. Sarah Gertz, passionate about interiors, designs every space in the château, launched the yoga retreats and runs the account\'s stories.','Thierry Pierson dirige la viña y el vino, y cuenta la finca en sus vídeos. Sarah Gertz, apasionada de la decoración, diseña cada espacio del château, lanzó los retiros de yoga y lleva las stories.'])}</p></section>`
  + `<section class="sec">${head(t(['L\'équipe','The team','El equipo']), t(['Celles et ceux qui font Favori','The people who make Favori','Quienes hacen Favori']), t(['Touchez une carte pour la retourner.','Tap a card to flip it.','Toque una tarjeta para darle la vuelta.']))}
     <div style="margin:0 calc(var(--pad)*-1)">${carousel(F.TEAM.map((m) => `<button class="flip rv" aria-label="${esc(m[1])}"><span class="in2"><span class="fa ${m[5] ? 'emb' : ''}"><img src="${m[0]}" alt="" loading="lazy"><span class="tx"><b>${m[1]}</b><span>${t(m[2])}</span></span></span><span class="fb"><b>${m[1]}</b><p>${t(m[3])}</p><span class="cap">${t(m[4])}</span></span></span></button>`).join(''), {top:'44%'})}</div></section>`
  + `<section class="sec">${head(t(['Le vignoble','The vineyard','El viñedo']), t(['Le calendrier de la vigne','The vine calendar','El calendario de la viña']))}
     <div style="margin:0 calc(var(--pad)*-1)">${carousel(F.MONTHS.map((m, i) => `<article class="month" data-m="${i}"><div class="ph"><img src="${m[3]}" alt="" loading="lazy"><span class="rn">${['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i]}</span></div><p class="cap" style="margin-top:14px">${t(m[0])}</p><p class="t">${t(m[1])}</p><p class="d">${t(m[2])}</p></article>`).join(''), {top:'34%', prog:1}).replace('class="car"', `class="car" data-start="${m0}"`)}</div>
     <p class="todo" style="margin-top:8px">${t(['Mois indicatifs, à caler avec le domaine.','Months are indicative, to be confirmed with the estate.','Meses orientativos, por confirmar con la finca.'])}</p></section>`
  + `<section class="band creme">${head(t(['Engagement','Commitment','Compromiso']), t(['Un domaine autonome, en eau comme en énergie','A self-sufficient estate, in water and energy','Una finca autónoma, en agua y en energía']))}
     <div class="nums">${[[600,'m²',['de panneaux solaires','of solar panels','de paneles solares']],[800,'kWh',['par jour au maximum, l\'équivalent d\'environ 100 personnes','per day at peak, roughly what 100 people use','al día como máximo, el consumo de unas 100 personas']],[400,'m³',['d\'eau de pluie stockés en citernes souples','of rainwater stored in flexible tanks','de agua de lluvia en depósitos flexibles']],[5,'ha',['de fleurs mellifères pour les pollinisateurs','of nectar flowers for pollinators','de flores melíferas para los polinizadores']],[20,'%',['de verre en moins sur nos bouteilles allégées','less glass in our lighter bottles','menos vidrio en nuestras botellas aligeradas']]].map((n, i) => `<div class="num rv" style="--i:${i}${i === 4 ? ';grid-column:1/-1' : ''}"><b><span class="cnt" data-n="${n[0]}">0</span><small>${n[1]}</small></b><span>${t(n[2])}</span></div>`).join('')}</div>
     ${[['lightning',['L\'énergie','Energy','La energía'],['Objectif zéro carburant fossile','Aiming for zero fossil fuel','Objetivo: cero combustibles fósiles'],[['Le solaire alimente la maison, les outils et les voitures électriques','Solar powers the house, the tools and the electric cars','La solar alimenta la casa, las herramientas y los coches eléctricos'],['Le surplus est réinjecté dans le réseau','Surplus goes back into the grid','El excedente se inyecta en la red'],['Buggy électrique et essai d\'un tracteur électrique autonome en 2024','Electric buggy and a self-driving electric tractor trial in 2024','Buggy eléctrico y prueba de un tractor eléctrico autónomo en 2024']]],
        ['drop',['L\'eau','Water','El agua'],['Des vignes qui vivent de la pluie','Vines that live on rain','Viñas que viven de la lluvia'],[['Les vignes adultes ne sont pas irriguées','Mature vines are not irrigated','Las viñas adultas no se riegan'],['L\'eau de pluie est récupérée autour des panneaux solaires','Rainwater is collected around the solar panels','El agua de lluvia se recoge alrededor de los paneles'],['Elle sert aux jeunes vignes et à certains travaux','It waters young vines and some tasks','Sirve para las viñas jóvenes y algunas tareas']]],
        ['leaf',['Bio et biodiversité','Organic and biodiversity','Ecológico y biodiversidad'],['Certifié bio et HVE','Certified organic and HVE','Certificado ecológico y HVE'],[['Traitements de nuit, quand les pollinisateurs dorment','Treatments at night, while pollinators sleep','Tratamientos de noche, cuando los polinizadores duermen'],['Rangs enherbés contre l\'érosion, désherbage mécanique','Grassed rows against erosion, mechanical weeding','Hileras con hierba contra la erosión, deshierbe mecánico'],['Cépages résistants à l\'essai, dont le Floréal','Trialling disease-resistant grapes, including Floréal','Variedades resistentes en prueba, entre ellas Floréal']]]].map((g) => `<div class="rv" style="margin-top:34px"><p class="cap" style="display:flex;align-items:center;gap:8px">${ic(g[0],'s')}${t(g[1])}</p><h3 class="h3" style="margin:8px 0 6px">${t(g[2])}</h3><ul class="ul">${g[3].map((x) => `<li>${ic('check')}<span>${t(x)}</span></li>`).join('')}</ul></div>`).join('')}
     <div style="display:flex;gap:18px;justify-content:center;align-items:center;margin-top:30px">${F.AWARDS.slice(5).map((a) => `<img src="${a[0]}" alt="${esc(t(a[1]))}" loading="lazy" style="height:64px;width:auto">`).join('')}</div></section>`
  + `<section class="sec">${head(t(['Comment venir','Getting here','Cómo llegar']), t(['Un domaine qui se mérite','An estate worth the journey','Una finca que se merece']), t(['On nous dit souvent que Favori est difficile à trouver. Suivez l\'Ancien Chemin de Barjols au-dessus du village de Bras, jusqu\'à la grille « Château Favori ».','People often tell us Favori is hard to find. Follow the Ancien Chemin de Barjols above the village of Bras, up to the “Château Favori” gate.','A menudo nos dicen que Favori es difícil de encontrar. Siga el Ancien Chemin de Barjols por encima del pueblo de Bras hasta la verja «Château Favori».']))}
     <img class="rv" src="${im('a82f81ec')}" alt="" loading="lazy" style="width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:var(--r)">
     <p class="rv" style="margin-top:18px;font-family:var(--serif);font-size:22px;line-height:1.3">414 Ancien Chemin de Barjols<br>83149 Bras, Var</p>
     <div class="rv" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">
      <a class="btn dark" href="https://www.google.com/maps/search/?api=1&query=Ch%C3%A2teau+Favori+414+Ancien+Chemin+de+Barjols+83149+Bras" target="_blank" rel="noopener">${ic('map-pin','s')} Maps</a>
      <a class="btn line" href="https://waze.com/ul?q=414%20Ancien%20Chemin%20de%20Barjols%2083149%20Bras" target="_blank" rel="noopener">${ic('navigation-arrow','s')} Waze</a>
      <a class="btn line" href="tel:+33494591385" style="grid-column:1/-1">${ic('phone','s')} ${u('call')} · 04 94 59 13 85</a></div>
     <p class="todo" style="margin-top:12px">${t(['Point GPS exact de la grille à relever sur place.','Exact GPS point of the gate to be taken on site.','Punto GPS exacto de la verja por tomar in situ.'])}</p></section>`
  + footer();
}

function vEvents(){
  return hero(im('3ba9cce3'), t(['Mariages et événements','Weddings and events','Bodas y eventos']), t(['Dites oui à Favori','Say yes to Favori','Diga sí a Favori']), t(['Un domaine privatisé, des vignes à perte de vue, quelques fêtes par saison. Les demandes pour 2028 sont ouvertes.','An exclusive estate, vines as far as the eye can see, a few parties per season. Requests for 2028 are open.','Una finca en exclusiva, viñas hasta el horizonte, pocas fiestas por temporada. Abiertas las solicitudes para 2028.']), `<button class="btn terra" data-wish>${u('share')}</button>`, '', '50% 55%')
  + `<section class="sec">${head(t(['Privatisation totale','Exclusive use','Exclusividad total']), t(['Tout le domaine, rien que pour vous','The whole estate, just for you','Toda la finca, solo para ustedes']), t(['Une seule fête à la fois. Les vignes, la forêt, la maison et la piscine vous appartiennent le temps d\'un week-end.','One party at a time. The vines, the forest, the house and the pool are yours for a weekend.','Una sola fiesta a la vez. Las viñas, el bosque, la casa y la piscina son suyos durante un fin de semana.']))}
     <div class="nums"><div class="num rv"><b><span class="cnt" data-n="45">0</span><small>ha</small></b><span>${t(['rien que pour vous','just for you','solo para ustedes'])}</span></div><div class="num rv" style="--i:1"><b><span class="cnt" data-n="150">0</span></b><span>${t(['invités [à confirmer]','guests [to be confirmed]','invitados [por confirmar]'])}</span></div></div></section>`
  + `<section class="sec">${head(t(['Le lieu','The venue','El lugar']), t(['Une maison de vigneron ouverte à vos fêtes','A winegrower\'s house open to your celebrations','Una casa de viticultor abierta a sus fiestas']))}
     <div style="margin:0 calc(var(--pad)*-1)">${carousel(F.PLACES.map((p) => `<article class="pc rv"><div class="ph"><img src="${p[0]}" alt="" loading="lazy"></div><p class="t">${t(p[1])}</p></article>`).join(''), {top:'40%'})}</div></section>`
  + `<section class="sec">${head(t(['Vos événements','Your events','Sus eventos']), t(['Ce que nous accueillons','What we host','Lo que acogemos']))}
     <div class="opt rv">${F.EVTYPES.map((e) => `<span class="chip">${t(e)}</span>`).join('')}</div></section>`
  + `<section class="band creme">${head(t(['Le jour J','The big day','El gran día']), t(['Une journée de mariage à Favori','A wedding day at Favori','Un día de boda en Favori']))}
     <div class="tl">${F.DAY.map((d) => `<div class="st rv"><span class="when">${t(d[1])}</span><img src="${d[0]}" alt="" loading="lazy"><h3 class="h3">${t(d[2])}</h3><p class="muted" style="font-size:15px">${t(d[3])}</p></div>`).join('')}</div></section>`
  + `<section class="band blanc" style="margin-top:0">${head(t(['La cave du domaine','The estate cellar','La bodega de la finca']), t(['Les vins de votre fête','The wines for your celebration','Los vinos de su fiesta']), t(['Ici, le vin pousse sous les yeux de vos invités. Un vin pour chaque moment de la journée.','Here the wine grows before your guests\' eyes. A wine for every moment of the day.','Aquí el vino crece ante los ojos de sus invitados. Un vino para cada momento del día.']))}
     <div style="margin:0 calc(var(--pad)*-1)">${carousel(F.PARTY.map((x) => bottle(PBY[x[0]], x[1])).join(''))}</div>
     <p class="todo" style="margin-top:12px">${t(['Bar à rosé, étiquette personnalisée à vos prénoms, champagne rosé, cadeaux invités. [Formules et prix à confirmer]','Rosé bar, personalised labels with your names, rosé champagne, guest gifts. [Packages and prices to be confirmed]','Bar de rosado, etiqueta personalizada con sus nombres, champán rosado, regalos para invitados. [Fórmulas y precios por confirmar]'])}</p></section>`
  + `<section class="sec">${head(t(['Hébergement','Accommodation','Alojamiento']), t(['Dormir au domaine','Sleeping at the estate','Dormir en la finca']))}
     <div style="margin:0 calc(var(--pad)*-1)">${carousel([[im('fa2c8e89'),['Le village de tentes','The tent village','El pueblo de tiendas'],['Des tentes cloches tout équipées en bordure de vignes, avec Les Tentes du Bonheur. [Nombre à confirmer]','Fully equipped bell tents beside the vines, with Les Tentes du Bonheur. [Number to be confirmed]','Tiendas campana equipadas junto a las viñas, con Les Tentes du Bonheur. [Número por confirmar]']],[im('29e46f9b'),['Les chambres de la maison','The rooms in the house','Las habitaciones de la casa'],['Rénovée en 2024, la maison accueille les mariés et leurs proches. [Nombre de chambres à confirmer]','Renovated in 2024, the house welcomes the couple and their family. [Number of rooms to be confirmed]','Renovada en 2024, la casa acoge a los novios y sus allegados. [Número de habitaciones por confirmar]']],[im('11e46c60'),['Dégustation dans les vignes','Tasting in the vines','Cata entre las viñas'],['Les cuvées du domaine servies au milieu des rangs. [À confirmer]','The estate\'s wines served among the rows. [To be confirmed]','Los vinos de la finca servidos entre las hileras. [Por confirmar]']],[im('799b96be'),['Balade au vignoble','Vineyard ride','Paseo por el viñedo'],['À travers les 45 hectares, en véhicule électrique. [À confirmer]','Across the 45 hectares by electric vehicle. [To be confirmed]','Por las 45 hectáreas en vehículo eléctrico. [Por confirmar]']]].map((x) => `<article class="pc rv"><div class="ph"><img src="${x[0]}" alt="" loading="lazy"></div><p class="t">${t(x[1])}</p><p class="d">${t(x[2])}</p></article>`).join(''), {top:'36%'})}</div></section>`
  + `<section class="sec">${head('@chateaufavoriweddings', t(['Des artisans qui connaissent le lieu par cœur','Craftspeople who know the place by heart','Artesanos que conocen el lugar de memoria']))}
     <ul class="ul">${[['Atelier Larguier',['Scénographie, lustres','Set design, chandeliers','Escenografía, lámparas']],['Annaëlle Peyre · Patrycia Lukas',['Photographie','Photography','Fotografía']],['Fleurs et moi',['Fleurs','Flowers','Flores']],['Les Tentes du Bonheur',['Tentes','Tents','Tiendas']]].map((x) => `<li>${ic('check')}<span><b style="font-weight:400">${x[0]}</b><br><span class="muted">${t(x[1])}</span></span></li>`).join('')}</ul></section>`
  + `<section class="sec">${head(t(['Questions fréquentes','Frequently asked questions','Preguntas frecuentes']), t(['Bon à savoir','Good to know','Conviene saber']))}
     <div class="faq">${F.FAQ.map((q) => `<details><summary>${t(q[0])}${ic('plus')}</summary><p>${t(q[1])}</p></details>`).join('')}</div></section>`
  + `<section class="band nuit" style="text-align:center"><p class="cap">${t(['Vos envies','Your wishes','Sus deseos'])}</p><h2 class="h2" style="margin:12px 0 22px">${u('wishesTitle')}</h2><button class="btn terra full" data-wish>${u('share')}</button></section>`
  + footer();
}

function vJournal(){
  return `<section style="padding:calc(var(--top-h) + 18px) var(--pad) 0">
     <div style="display:flex;align-items:center;gap:20px"><span class="story" style="width:auto"><span class="ring" style="width:86px;height:86px"><img src="${im('be685fc8')}" alt="" style="object-fit:contain;padding:8px"></span></span>
       <div style="display:flex;gap:22px;text-align:center"><div><b style="font-family:var(--serif);font-weight:400;font-size:26px;display:block;line-height:1">414</b><span class="muted" style="font-size:12.5px">${u('posts')}</span></div><div><b style="font-family:var(--serif);font-weight:400;font-size:26px;display:block;line-height:1">4 426</b><span class="muted" style="font-size:12.5px">${u('followers')}</span></div></div></div>
     <h1 style="font-family:var(--serif);font-size:26px;font-weight:400;margin-top:14px">Château Favori</h1>
     <p class="muted" style="font-size:14px">@vignoblechateaufavori · ${t(['Vignoble bio · Provence Verte','Organic vineyard · Provence Verte','Viñedo ecológico · Provence Verte'])}</p>
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px"><a class="btn dark sm" href="https://www.instagram.com/vignoblechateaufavori/" target="_blank" rel="noopener">${ic('instagram-logo','s')} ${u('follow')}</a><button class="btn line sm" data-share>${ic('share-network','s')} ${t(['Partager','Share','Compartir'])}</button></div></section>`
  + storiesRow()
  + `<section class="sec tight"><div class="chips">${F.PCATS.map((c, i) => `<button class="chip" data-pcat="${c[0]}" aria-pressed="${i ? 'false' : 'true'}">${t(c[1])}</button>`).join('')}</div></section>
     <div class="grid3" id="pgrid" style="margin-top:16px">${F.POSTS.map((p, i) => `<button data-post="${i}" data-pc="${p[1]}"><img src="${im(p[0])}" alt="${esc(t(p[2]))}" loading="lazy"></button>`).join('')}</div>`
  + `<section class="sec"><div class="rv" style="padding:24px;border-radius:var(--r);background:var(--peche)"><p class="cap">${t(['Le quiz du domaine','The estate quiz','El quiz de la finca'])}</p><h3 class="h3" style="margin:10px 0 16px">${t(['À quelle température servir un rosé ?','At what temperature should rosé be served?','¿A qué temperatura se sirve un rosado?'])}</h3>
     <div style="display:flex;flex-direction:column;gap:8px" id="quiz">${['4 à 6 °C','8 à 10 °C','14 à 16 °C'].map((x, i) => `<button class="btn line" data-q="${i}" style="justify-content:flex-start;text-transform:none;letter-spacing:0;font-size:15px">${lang === 'en' ? x.replace(' à ', ' to ') : lang === 'es' ? x.replace(' à ', ' a ') : x}</button>`).join('')}</div><p id="quizr" class="muted" style="margin-top:12px;font-size:14px"></p></div></section>`
  + footer();
}

const VIEWS = {accueil:vHome, vins:vWines, domaine:vEstate, receptions:vEvents, journal:vJournal};
const ORDER = ['accueil','vins','domaine','receptions','journal'];
const NAMES = {accueil:'home', vins:'wines', domaine:'estate', receptions:'events', journal:'journal'};
const TABI = {accueil:'house', vins:'wine', domaine:'plant', receptions:'champagne', journal:'instagram-logo'};

/* ---------- état ---------- */
let cur = null; const scrollMem = {}; const rendered = {};
let cart = {}; try { cart = JSON.parse(localStorage.getItem('favori-cart') || '{}'); } catch (e) {}
const saveCart = () => { try { localStorage.setItem('favori-cart', JSON.stringify(cart)); } catch (e) {} updateCart(); };

function renderTabs(){
  $('.tabs').innerHTML = '<span class="pill"></span>' + ORDER.map((k) => `<a class="tab" href="#${k}" data-tab="${k}" ${k === cur ? 'aria-current="page"' : ''}>${ic(TABI[k])}<span>${u(NAMES[k])}</span></a>`).join('');
  $('.tabs').style.setProperty('--ti', ORDER.indexOf(cur));
}
function renderView(k){
  const el = $(`.view[data-v="${k}"]`); el.innerHTML = VIEWS[k](); rendered[k] = lang; wire(el);
}
function show(k, push){
  if (!VIEWS[k]) k = 'accueil';
  if (cur === k) { window.scrollTo({top:0, behavior: RM ? 'auto' : 'smooth'}); return; }
  if (cur) scrollMem[cur] = window.scrollY;
  const prev = cur; cur = k;
  if (rendered[k] !== lang) renderView(k);
  $$('.view').forEach((v) => v.classList.toggle('on', v.dataset.v === k));
  const el = $(`.view[data-v="${k}"]`);
  if (prev && !RM) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
  window.scrollTo(0, scrollMem[k] || 0);
  $$('.tab').forEach((a) => a.dataset.tab === k ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  $('.tabs').style.setProperty('--ti', ORDER.indexOf(k));
  document.title = (k === 'accueil' ? 'Château Favori' : u(NAMES[k]) + ' · Château Favori');
  observeHero(el); playVideos();
  posCars(el);
  $('.cartbar').classList.toggle('here', k === 'vins');
}
function posCars(el){
  $$('.car[data-start]:not([data-done])', el).forEach((c) => { const tr = $('.track', c), it = tr.children[+c.dataset.start]; if (!it) return; tr.scrollLeft = it.offsetLeft - parseFloat(getComputedStyle(tr).paddingLeft); c.dataset.done = 1; c._upd && c._upd(); });
}
function route(){ const k = (location.hash.match(/^#\/?(\w+)/) || [])[1] || 'accueil'; closeAll(true); show(k); }

/* barre du haut : transparente sur le héros, givrée ensuite */
let heroObs;
function observeHero(el){
  heroObs && heroObs.disconnect();
  const h = $('[data-hero]', el);
  if (!h) { document.documentElement.classList.add('solid'); return; }
  heroObs = new IntersectionObserver(([e]) => document.documentElement.classList.toggle('solid', !e.isIntersecting), {rootMargin:'-64px 0px 0px 0px', threshold:0});
  // sentinelle : le bas du héros
  let s = $('.hs', h); if (!s) { s = document.createElement('i'); s.className = 'hs'; s.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:1px'; h.appendChild(s); }
  heroObs.observe(s);
}

/* révélations + compteurs */
const rvObs = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('in'); rvObs.unobserve(e.target); }), {rootMargin:'0px 0px -8% 0px'});
const cntObs = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; cntObs.unobserve(e.target); count(e.target); }), {threshold:.6});
function count(el){
  const n = +el.dataset.n, fmt = (v) => v.toLocaleString(lang === 'en' ? 'en-GB' : lang === 'es' ? 'es-ES' : 'fr-FR');
  if (RM) { el.textContent = fmt(n); return; }
  const t0 = performance.now(), d = 1400;
  const step = (now) => { const p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(Math.round(n * e)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* carrousels */
function wireCar(c){
  const tr = $('.track', c), l = $('.arr.l', c), r = $('.arr.r', c), pg = $('.prog i', c);
  const items = [...tr.children];
  const stepW = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : tr.clientWidth * .8);
  const upd = () => { const max = tr.scrollWidth - tr.clientWidth - 4; l.disabled = tr.scrollLeft < 4; r.disabled = tr.scrollLeft > max; if (pg) pg.style.setProperty('--p', Math.max(.08, (tr.scrollLeft + tr.clientWidth) / tr.scrollWidth)); };
  l.onclick = () => tr.scrollBy({left:-stepW(), behavior:'smooth'});
  r.onclick = () => tr.scrollBy({left:stepW(), behavior:'smooth'});
  tr.addEventListener('scroll', upd, {passive:true});
  c._upd = upd;
  upd();
}

/* la gardienne : la lumière suit le doigt, et tourne seule au repos */
function wireGard(g){
  let touched = 0, vis = false, a = 0;
  const set = (x, y) => { g.style.setProperty('--x', x + '%'); g.style.setProperty('--y', y + '%'); };
  g.addEventListener('pointermove', (e) => { const b = g.getBoundingClientRect(); touched = performance.now(); set(((e.clientX - b.left) / b.width * 100).toFixed(1), ((e.clientY - b.top) / b.height * 100).toFixed(1)); });
  g.addEventListener('pointerdown', (e) => { touched = performance.now(); });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) loop(); }).observe(g);
  function loop(){ if (!vis || RM) return; if (performance.now() - touched > 2500) { a += .012; set(50 + Math.cos(a) * 28, 36 + Math.sin(a * 1.3) * 22); } requestAnimationFrame(loop); }
}

/* vidéos : lecture quand visibles */
const vidObs = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), {threshold:.3});
function playVideos(){}

function wire(el){
  $$('.rv', el).forEach((x) => rvObs.observe(x));
  $$('.cnt', el).forEach((x) => cntObs.observe(x));
  $$('.car', el).forEach(wireCar);
  $$('.gard', el).forEach(wireGard);
  $$('video[data-auto]', el).forEach((v) => vidObs.observe(v));
}

/* ---------- feuilles ---------- */
const scrim = () => $('.scrim');
let openSheet = null;
function sheet(html, foot = '', label = ''){
  closeSheet(true);
  const s = document.createElement('div'); s.className = 'sheet'; s.setAttribute('role','dialog'); s.setAttribute('aria-modal','true'); if (label) s.setAttribute('aria-label', label);
  s.innerHTML = `<div class="handle"><i></i></div><button class="x" aria-label="${u('close')}">${ic('x')}</button><div class="sc">${html}</div>${foot ? `<div class="foot2">${foot}</div>` : ''}`;
  document.body.appendChild(s); openSheet = s;
  document.documentElement.classList.add('sheet-open');
  requestAnimationFrame(() => { scrim().classList.add('on'); s.classList.add('on'); });
  $('.x', s).onclick = () => back();
  dragDismiss(s, $('.handle', s), $('.sc', s));
  pushOverlay();
  return s;
}
function closeSheet(instant){
  const s = openSheet; if (!s) return; openSheet = null;
  s.classList.remove('on'); s.style.removeProperty('--dy');
  if (!$('.viewer.on')) scrim().classList.remove('on');
  document.documentElement.classList.remove('sheet-open');
  setTimeout(() => s.remove(), instant ? 0 : 360);
}
function dragDismiss(s, handle, sc){
  let y0 = null, dy = 0, t0 = 0;
  const down = (e) => { if (e.target.closest('button,a,input,select,textarea,label')) return; if (sc && e.currentTarget === sc && sc.scrollTop > 0) return; y0 = e.clientY; t0 = performance.now(); dy = 0; };
  const move = (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); if (dy > 4) { s.classList.add('drag'); s.style.setProperty('--dy', dy + 'px'); } };
  const up = () => { if (y0 === null) return; s.classList.remove('drag'); const v = dy / (performance.now() - t0); if (dy > 120 || v > .6) back(); else s.style.setProperty('--dy','0px'); y0 = null; };
  handle.addEventListener('pointerdown', down); sc && sc.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move, {passive:true}); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
/* bouton retour d'Android / geste retour iOS : ferme la feuille ouverte */
function pushOverlay(){ history.pushState({ov:1}, ''); }
function back(){ if (history.state && history.state.ov) history.back(); else closeAll(); }
function closeAll(instant){ closeSheet(instant); closeViewer(); }
window.addEventListener('popstate', () => { if (openSheet || $('.viewer.on')) closeAll(); });
window.addEventListener('hashchange', route);

/* fiche produit */
function prodSheet(id){
  const p = PBY[id]; let q = 1;
  const s = sheet(`<div class="big ${p.cover ? 'cover' : ''}"><img src="${p.img}" alt="${esc(t(p.name))}"></div>
    <p class="cap">${t(p.kind)}</p><h2 class="h2" style="margin-top:8px">${t(p.name)}</h2><p class="lead" style="margin-top:12px">${t(p.text)}</p>
    <div class="specs">${p.specs.map((x) => `<div><span>${u(x[0])}</span><b>${t(x[1])}</b></div>`).join('')}</div>
    <p class="muted" style="font-size:13px">${t(p.fmt)} · ${euro(p.price)}</p>`,
   `<div class="buyrow"><div class="step"><button data-s="-1" aria-label="−">${ic('minus','s')}</button><output>1</output><button data-s="1" aria-label="+">${ic('plus','s')}</button></div><button class="btn dark" data-buy>${u('add')} · <span data-pr>${euro(p.price)}</span></button></div>`, t(p.name));
  const out = $('output', s), pr = $('[data-pr]', s);
  $$('[data-s]', s).forEach((b) => b.onclick = () => { q = Math.max(1, q + +b.dataset.s); out.textContent = q; pr.textContent = euro(q * p.price); vib(5); });
  $('[data-buy]', s).onclick = () => { addCart(id, q); back(); };
}
function addCart(id, q = 1){ cart[id] = (cart[id] || 0) + q; saveCart(); vib(10); toast(`${ic('check')} ${u('added')}`); }
function updateCart(){
  const n = Object.values(cart).reduce((a, b) => a + b, 0), sum = Object.entries(cart).reduce((a, [k, v]) => a + (PBY[k] ? PBY[k].price * v : 0), 0);
  const b = $('.badge'); b.textContent = n; b.classList.toggle('on', n > 0);
  const cb = $('.cartbar'); cb.classList.toggle('on', n > 0); cb.innerHTML = `<span>${u('cart')} · <b>${n}</b> · ${euro(sum)}</span><span class="go">${u('see')} ${ic('arrow-right','s')}</span>`;
  if (openSheet && openSheet.dataset.cart) fillCart(openSheet);
}
function cartSheet(){
  const s = sheet('<div data-lines></div>', `<button class="btn dark full" data-send>${ic('envelope-simple','s')} ${u('send')}</button>`, u('cart')); s.dataset.cart = 1; fillCart(s);
  $('[data-send]', s).onclick = () => {
    const mail = ($('#cm', s) || {}).value || '', how = $('.seg [aria-pressed=true]', s);
    const lines = Object.entries(cart).filter(([, v]) => v > 0).map(([k, v]) => `${v} × ${t(PBY[k].name)} (${t(PBY[k].fmt)}) · ${euro(v * PBY[k].price)}`);
    if (!lines.length) return;
    const total = Object.entries(cart).reduce((a, [k, v]) => a + PBY[k].price * v, 0);
    const body = `${lines.join('\n')}\n\n${u('total')} : ${euro(total)}\n${u('delivery')} : ${how ? how.textContent : ''}\n${u('email')} : ${mail}\n\n(Bon de commande envoyé depuis l'app Château Favori)`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Commande · Château Favori')}&body=${encodeURIComponent(body)}`;
  };
}
function fillCart(s){
  const ent = Object.entries(cart).filter(([k, v]) => v > 0 && PBY[k]);
  const sum = ent.reduce((a, [k, v]) => a + PBY[k].price * v, 0), n = ent.reduce((a, [, v]) => a + v, 0);
  const box = $('[data-lines]', s);
  if (!ent.length) { box.innerHTML = `<h2 class="h2">${u('cart')}</h2><div class="empty">${ic('tote')}<p>${u('emptyCart')}</p><a class="btn line sm" style="margin-top:16px" href="#vins">${u('allCollection')}</a></div>`; $('[data-send]', s).disabled = true; $('[data-send]', s).style.opacity = .4; return; }
  $('[data-send]', s).disabled = false; $('[data-send]', s).style.opacity = 1;
  const keep = box.querySelector('#cm') ? box.querySelector('#cm').value : '';
  const pick = box.querySelector('.seg [aria-pressed=true]') ? box.querySelector('.seg [aria-pressed=true]').dataset.h : 'd';
  box.innerHTML = `<h2 class="h2">${u('cart')}</h2>${ent.map(([k, v]) => `<div class="line"><div class="th ${PBY[k].cover ? 'cover' : ''}"><img src="${PBY[k].img}" alt=""></div><div class="nm"><b>${t(PBY[k].name)}</b><span>${t(PBY[k].fmt)} · ${euro(PBY[k].price * v)}</span></div><div class="step"><button data-c="${k}" data-d="-1" aria-label="−">${ic('minus','s')}</button><output>${v}</output><button data-c="${k}" data-d="1" aria-label="+">${ic('plus','s')}</button></div></div>`).join('')}
    <div class="tot"><span>${u('total')} · ${n}</span><b>${euro(sum)}</b></div><p class="muted" style="font-size:13px">${u('freeShip')}</p>
    <div class="field" style="margin-top:20px"><label for="cm">${u('email')}</label><input id="cm" type="email" inputmode="email" autocomplete="email" autocapitalize="none" enterkeyhint="done" value="${esc(keep)}"></div>
    <div class="field"><label>${u('delivery')}</label><div class="seg" style="align-self:flex-start"><button data-h="d" aria-pressed="${pick === 'd'}">${u('home2')}</button><button data-h="p" aria-pressed="${pick === 'p'}">${u('pickup')}</button></div></div>
    <p class="todo">${u('orderNote')}</p><p class="muted" style="font-size:13px;margin-top:8px">${EMAIL} · 04 94 59 13 85</p>`;
  $$('[data-c]', box).forEach((b) => b.onclick = () => { cart[b.dataset.c] = Math.max(0, (cart[b.dataset.c] || 0) + +b.dataset.d); if (!cart[b.dataset.c]) delete cart[b.dataset.c]; vib(5); saveCart(); });
  $$('.seg button', box).forEach((b) => b.onclick = () => $$('.seg button', box).forEach((x) => x.setAttribute('aria-pressed', x === b)));
}

/* envies (réceptions) */
function wishSheet(){
  const yrs = ['2027','2028','2029'];
  const s = sheet(`<p class="cap">${t(['Vos envies','Your wishes','Sus deseos'])}</p><h2 class="h2" style="margin:8px 0 22px">${u('wishesTitle')}</h2>
    <div class="field"><label for="wn">${u('name')}</label><input id="wn" autocomplete="name" enterkeyhint="next"></div>
    <div class="field"><label for="we">E-mail</label><input id="we" type="email" inputmode="email" autocomplete="email" autocapitalize="none" enterkeyhint="next"></div>
    <div class="field"><label for="wp">${u('phone')}</label><input id="wp" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next"></div>
    <div class="field"><label for="wt">${u('evType')}</label><select id="wt">${[['Mariage','Wedding','Boda'],['Cérémonie laïque ou renouvellement de vœux','Ceremony or vow renewal','Ceremonia o renovación de votos'],['Fiançailles','Engagement','Pedida de mano'],['Anniversaire ou fête de famille','Birthday or family party','Cumpleaños o fiesta familiar'],['Séminaire ou événement d\'entreprise','Seminar or corporate event','Seminario o evento de empresa'],['Retraite ou séjour','Retreat or stay','Retiro o estancia'],['Shooting ou tournage','Photo or film shoot','Sesión de fotos o rodaje'],['Dégustation privée','Private tasting','Cata privada']].map((x) => `<option>${t(x)}</option>`).join('')}</select></div>
    <div class="field"><label>${u('year')}</label><div class="opt" id="wy">${yrs.map((y, i) => `<button class="chip" aria-pressed="${i === 1}">${y}</button>`).join('')}</div></div>
    <div class="field"><label for="wg">${u('guests')}</label><input id="wg" type="number" inputmode="numeric" min="1" enterkeyhint="next"></div>
    <div class="field"><label for="wd">${u('when')}</label><input id="wd" enterkeyhint="next"></div>
    <div class="field"><label for="ws">${u('stay')}</label><select id="ws">${[['Oui, maison et tentes','Yes, house and tents','Sí, casa y tiendas'],['Oui, maison seulement','Yes, house only','Sí, solo la casa'],['Non','No','No']].map((x) => `<option>${t(x)}</option>`).join('')}</select></div>
    <div class="field"><label for="wb">${u('budget')}</label><select id="wb">${[['À définir','To be defined','Por definir'],['Moins de 30 000 €','Under €30,000','Menos de 30 000 €'],['30 000 à 60 000 €','€30,000 to €60,000','30 000 a 60 000 €'],['Plus de 60 000 €','Over €60,000','Más de 60 000 €']].map((x) => `<option>${t(x)}</option>`).join('')}</select></div>
    <div class="field"><label for="wx">${u('project')}</label><textarea id="wx"></textarea></div><p class="muted" style="font-size:13px">${EMAIL} · 04 94 59 13 85</p>`,
   `<button class="btn terra full" data-go>${u('shareBtn')}</button>`, u('wishesTitle'));
  $$('#wy .chip', s).forEach((b) => b.onclick = () => $$('#wy .chip', s).forEach((x) => x.setAttribute('aria-pressed', x === b)));
  $('[data-go]', s).onclick = () => {
    const v = (id) => ($('#' + id, s).value || '').trim();
    const yr = ($('#wy [aria-pressed=true]', s) || {}).textContent || '';
    const body = [[u('name'), v('wn')], ['E-mail', v('we')], [u('phone'), v('wp')], [u('evType'), v('wt')], [u('year'), yr], [u('guests'), v('wg')], [u('when'), v('wd')], [u('stay'), v('ws')], [u('budget'), v('wb')], [u('project'), v('wx')]].map((x) => `${x[0]} : ${x[1]}`).join('\n');
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Vos envies · ' + v('wt') + ' ' + yr)}&body=${encodeURIComponent(body)}`;
    setTimeout(() => { toast(`${ic('check')} ${u('thanks')}`); }, 600);
  };
}

/* ---------- visionneuse plein écran : stories, photos, histoire ---------- */
let V = null;
function viewer(frames, opts = {}){
  closeViewer(true);
  const el = $('.viewer'); el.className = 'viewer' + (opts.hist ? ' hist' : '');
  V = {frames, i: opts.start || 0, auto: !!opts.auto, timer: null, opts};
  el.innerHTML = `<div class="stage"></div><div class="bars">${frames.map(() => '<i><b></b></i>').join('')}</div>
    <div class="vh"><img src="${opts.avatar || im('be685fc8')}" alt=""><b>${opts.title || ''}</b><button class="ib" data-vx aria-label="${u('close')}">${ic('x')}</button></div>
    <button class="zone p" aria-label="${u('prev')}"></button><button class="zone n" aria-label="${u('next')}"></button><div class="vc"></div>${opts.hint ? `<p class="hint">${opts.hint}</p>` : ''}`;
  el.style.setProperty('--dur', (opts.dur || 5000) + 'ms');
  scrim().classList.add('on');
  requestAnimationFrame(() => el.classList.add('on'));
  $('[data-vx]', el).onclick = () => back();
  $('.zone.p', el).onclick = () => go(-1); $('.zone.n', el).onclick = () => go(1);
  /* maintenir = pause ; glisser vers le bas = fermer ; glisser de côté = changer */
  let x0 = null, y0 = 0, dy = 0, hold;
  el.onpointerdown = (e) => { if (e.target.closest('[data-vx],.vc .btn')) return; x0 = e.clientX; y0 = e.clientY; dy = 0; hold = setTimeout(() => { el.classList.add('paused'); clearTimeout(V && V.timer); }, 220); };
  el.onpointermove = (e) => { if (x0 === null) return; dy = e.clientY - y0; if (dy > 6) { el.classList.add('drag'); el.style.setProperty('--dy', dy + 'px'); el.style.setProperty('--sc', Math.max(.88, 1 - dy / 1600)); } };
  el.onpointerup = el.onpointercancel = (e) => { if (x0 === null) return; clearTimeout(hold); const dx = e.clientX - x0; el.classList.remove('drag'); x0 = null;
    if (dy > 110) { back(); return; } el.style.setProperty('--dy','0px'); el.style.setProperty('--sc','1');
    if (el.classList.contains('paused')) { el.classList.remove('paused'); if (V && V.auto) arm(true); e.preventDefault(); return; }
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { go(dx < 0 ? 1 : -1); } };
  $$('.zone', el).forEach((z) => z.addEventListener('click', (e) => { if (el.classList.contains('drag')) e.stopImmediatePropagation(); }, true));
  pushOverlay(); paint();
}
function paint(){
  const el = $('.viewer'), f = V.frames[V.i];
  $('.stage', el).innerHTML = `<img src="${f.img}" alt="" class="${f.contain ? 'contain' : ''}" style="${f.sep !== undefined ? `--sep:${f.sep}` : ''}">`;
  $('.vc', el).innerHTML = f.html || '';
  $$('.bars i', el).forEach((b, k) => { b.className = k < V.i ? 'done' : ''; });
  const cb = $$('.bars i', el)[V.i]; void cb.offsetWidth; cb.className = V.auto ? 'run' : 'done';
  $$('[data-hgo]', el).forEach((b) => b.onclick = () => { const to = b.dataset.hgo; back(); setTimeout(() => { location.hash = '#' + to; }, 60); });
  arm();
  const nx = V.frames[V.i + 1]; if (nx) { const p = new Image(); p.src = nx.img; }
}
function arm(resume){ clearTimeout(V.timer); if (!V.auto) return; V.timer = setTimeout(() => go(1), resume ? 2500 : (V.opts.dur || 5000)); }
function go(d){ if (!V) return; const n = V.i + d; if (n < 0) { V.i = 0; paint(); return; } if (n >= V.frames.length) { back(); return; } V.i = n; vib(4); paint(); }
function closeViewer(instant){
  const el = $('.viewer'); if (!el || !el.classList.contains('on')) { V = null; return; }
  clearTimeout(V && V.timer); V = null; el.classList.remove('on','paused'); el.style.removeProperty('--dy'); el.style.removeProperty('--sc');
  if (!openSheet) scrim().classList.remove('on');
}
function openStory(id){
  const s = F.S.find((x) => x.id === id); if (!s) return;
  if (s.hist) return openHist(0);
  viewer(s.f.map((f) => ({img:f[0], html:`<p class="cap">${t(s.t)}</p><h2 class="h2">${t(f[1])}</h2>`})), {auto:true, title:t(s.t), avatar:s.cover});
}
function openHist(i){
  viewer(F.H.map((h) => ({img:h[4], sep:h[5], html:`<span class="rn">${h[0]}</span><p class="cap">${t(h[1])}</p><h2 class="h2">${t(h[2])}</h2><p>${t(h[3])}</p>${h[0] === 'VII' ? `<button class="btn glass sm" data-hgo="domaine">${u('enterEstate')}</button>` : ''}`})), {hist:true, start:i, title:t(['Histoire · Genius loci','History · Genius loci','Historia · Genius loci']), avatar:im('cd681d17'), hint:u('tapNext')});
}
function openPost(i, list){
  const posts = list || F.POSTS;
  viewer(posts.map((p) => ({img:im(p[0]), html:`<p>${t(p[2])}</p>`})), {start:i, title:'vignoblechateaufavori', avatar:im('be685fc8')});
}

/* ---------- toast ---------- */
let tt; function toast(h){ const el = $('.toast'); el.innerHTML = h; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2200); }

/* ---------- musique : playlist Favori (Spotify) sur le site en ligne ---------- */
const PL = '7rV52T0NCU4HMchu7rsVQp'; let sp = null, spWant = false, spLoading = false, spPlaying = false;
function music(on){
  spWant = on; try { localStorage.setItem('favori-music', on ? '1' : '0'); } catch (e) {}
  document.documentElement.classList.toggle('playing', on);
  if (sp) { on ? sp.resume() : sp.pause(); return; }
  if (!on || spLoading) return;
  spLoading = true;
  window.onSpotifyIframeApiReady = (API) => {
    const box = $('#sp'); const el = document.createElement('div'); box.appendChild(el);
    API.createController(el, {uri:'spotify:playlist:' + PL, width:'100%', height:80, theme:'0'}, (c) => { sp = c;
      c.addListener('ready', () => { box.classList.add('on'); if (spWant) c.play(); setTimeout(() => box.classList.remove('on'), 5000); });
      c.addListener('playback_update', (e) => { spPlaying = !e.data.isPaused; document.documentElement.classList.toggle('playing', spPlaying); });
    });
  };
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
  s.onerror = () => { spLoading = false; document.documentElement.classList.remove('playing'); toast(`${ic('music-notes')} ${u('musicOff')}`); };
  document.head.appendChild(s);
  setTimeout(() => { if (!sp) { spLoading = false; } }, 8000);
  toast(`${ic('music-notes')} ${u('musicOn')}`);
}

/* ---------- langue ---------- */
function setLang(l){
  lang = l; try { localStorage.setItem('favori-lang', l); } catch (e) {}
  document.documentElement.lang = l;
  $('.lang').textContent = l.toUpperCase();
  renderGate(); renderTabs();
  const k = cur; Object.keys(rendered).forEach((x) => delete rendered[x]); if (k) { renderView(k); const el = $(`.view[data-v="${k}"]`); observeHero(el); posCars(el); }
  updateCart();
}

/* ---------- écran d'entrée ---------- */
function renderGate(){
  const g = $('#gate'); if (!g) return;
  g.innerHTML = `<div class="med"><img src="${im('865a1d30')}" alt="Château Favori Provence"></div><img class="wm" src="${im('cb54a8da')}" alt="Favori">
   <div class="seg" role="group" aria-label="Langue">${LANGS.map((l) => `<button data-l="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join('')}</div>
   <p class="q">${u('ageQ')}</p><div class="btns"><button class="btn dark" data-in="m">${ic('music-notes','s')} ${u('enterMusic')}</button><button class="btn line" data-in="s">${u('enterQuiet')}</button></div><p class="warn">${u('warn')}</p>${STANDALONE ? '' : `<button class="inst" data-install>${ic('device-mobile')}${u('instGate')}</button>`}`;
  $$('[data-l]', g).forEach((b) => b.onclick = () => setLang(b.dataset.l));
  $$('[data-in]', g).forEach((b) => b.onclick = () => enter(b.dataset.in === 'm'));
}
function enter(withMusic){
  try { sessionStorage.setItem('favori-in','1'); } catch (e) {}
  if (withMusic) music(true);
  const c = $('#curtain'); $('.nm', c).textContent = u('home');
  if (RM) { $('#gate').classList.add('off'); return; }
  c.classList.add('on');
  setTimeout(() => { $('#gate').classList.add('off'); const v = $('.view.on'); v && (v.classList.remove('enter'), void v.offsetWidth, v.classList.add('enter')); c.classList.remove('on'); }, 700);
}

/* ---------- installation (PWA) ---------- */
let deferred = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
function install(){
  if (deferred && !IOS) { deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; }); return; }
  installSheet();
}
function installSheet(){
  const ios = [t(['Ouvrez ce lien dans <b>Safari</b>.','Open this link in <b>Safari</b>.','Abra este enlace en <b>Safari</b>.']),
    t(['Touchez <b>Partager</b> en bas de l\'écran.','Tap <b>Share</b> at the bottom of the screen.','Toque <b>Compartir</b> en la parte inferior.']),
    t(['Choisissez <b>Sur l\'écran d\'accueil</b>, puis <b>Ajouter</b>.','Choose <b>Add to Home Screen</b>, then <b>Add</b>.','Elija <b>Añadir a pantalla de inicio</b> y luego <b>Añadir</b>.'])];
  const and = [t(['Ouvrez ce lien dans <b>Chrome</b>.','Open this link in <b>Chrome</b>.','Abra este enlace en <b>Chrome</b>.']),
    t(['Touchez le menu <b>⋮</b> en haut à droite.','Tap the <b>⋮</b> menu at the top right.','Toque el menú <b>⋮</b> arriba a la derecha.']),
    t(['Choisissez <b>Installer l\'application</b> ou <b>Ajouter à l\'écran d\'accueil</b>.','Choose <b>Install app</b> or <b>Add to Home screen</b>.','Elija <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.'])];
  const steps = (a) => a.map((s, i) => `<div class="istep"><b>${['I','II','III'][i]}</b><p>${s}</p></div>`).join('');
  document.body.classList.toggle('gating', !$('#gate').classList.contains('off'));
  const s = sheet(`<div class="ihead"><img src="icon-192.png" alt=""><div><h2 class="h2" style="margin:0">${u('instTitle')}</h2><p class="muted" style="margin:4px 0 0;font-size:14px">${u('instSub')}</p></div></div>
    <div class="seg itabs" role="group" aria-label="Téléphone"><button data-os="i" aria-pressed="${IOS}">iPhone</button><button data-os="a" aria-pressed="${!IOS}">Android</button></div>
    <div data-steps>${steps(IOS ? ios : and)}</div><p class="muted" style="font-size:14px;line-height:1.5;margin-top:10px">${u('instDone')}</p>`,
    deferred ? `<button class="btn terra full" data-now>${u('instNow')}</button>` : '', u('instTitle'));
  $$('[data-os]', s).forEach((b) => b.onclick = () => { $$('[data-os]', s).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('[data-steps]', s).innerHTML = steps(b.dataset.os === 'i' ? ios : and); });
  const n = $('[data-now]', s); if (n) n.onclick = () => { if (deferred) deferred.prompt(); };
}

/* ---------- délégation des gestes ---------- */
document.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s);
  let el;
  if ((el = q('[data-add]'))) { e.preventDefault(); addCart(el.dataset.add); el.classList.add('ok'); el.innerHTML = ic('check'); setTimeout(() => { el.classList.remove('ok'); el.innerHTML = ic('plus'); }, 1200); return; }
  if ((el = q('[data-prod]'))) { if (el.closest('.track') && Date.now() - lastSwipe < 300) return; prodSheet(el.dataset.prod); return; }
  if ((el = q('[data-story]'))) { openStory(el.dataset.story); return; }
  if ((el = q('[data-hist]'))) { openHist(+el.dataset.hist); return; }
  if ((el = q('[data-post]'))) { const vis = $$('#pgrid [data-post]').filter((b) => b.style.display !== 'none'); if (el.closest('#pgrid')) { const list = vis.map((b) => F.POSTS[+b.dataset.post]); openPost(vis.indexOf(el), list); } else openPost(+el.dataset.post); return; }
  if ((el = q('[data-wish]'))) { wishSheet(); return; }
  if ((el = q('.flip'))) { el.classList.toggle('on'); vib(5); return; }
  if ((el = q('[data-cat]'))) { const c = el.dataset.cat; $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', b === el)); $$('.wcard').forEach((w) => { w.style.display = c === 'all' || w.dataset.c.split(' ').includes(c) ? '' : 'none'; }); return; }
  if ((el = q('[data-pcat]'))) { const c = el.dataset.pcat; $$('[data-pcat]').forEach((b) => b.setAttribute('aria-pressed', b === el)); $$('#pgrid [data-post]').forEach((b) => { b.style.display = c === 'all' || b.dataset.pc === c ? '' : 'none'; }); return; }
  if ((el = q('[data-q]'))) { const ok = el.dataset.q === '1'; $$('#quiz [data-q]').forEach((b) => { b.style.borderColor = b.dataset.q === '1' ? 'var(--terra)' : ''; b.style.color = b.dataset.q === '1' ? 'var(--terra)' : ''; }); $('#quizr').textContent = ok ? u('quizA') : u('quizNo'); vib(ok ? 12 : [6,40,6]); return; }
  if ((el = q('[data-share]'))) { const d = {title:'Château Favori', text:'@vignoblechateaufavori', url:location.href.split('#')[0]}; if (navigator.share) navigator.share(d).catch(() => {}); else { navigator.clipboard && navigator.clipboard.writeText(d.url); toast(`${ic('check')} ${d.url}`); } return; }
  if ((el = q('[data-install]'))) { e.preventDefault(); install(); return; }
  if ((el = q('.cartbar')) || (el = q('[data-cartbtn]'))) { cartSheet(); return; }
  if ((el = q('.lang'))) { setLang(LANGS[(li() + 1) % 3]); toast(`${ic('globe-simple')} ${u('langToast')}`); return; }
  if ((el = q('[data-music]'))) { music(!document.documentElement.classList.contains('playing')); return; }
  if ((el = q('.tab'))) { vib(4); }
});
let lastSwipe = 0; document.addEventListener('scroll', (e) => { if (e.target.classList && e.target.classList.contains('track')) lastSwipe = Date.now(); }, {capture:true, passive:true});

/* ---------- démarrage ---------- */
document.documentElement.lang = lang;
$('.lang').textContent = lang.toUpperCase();
let inside = false; try { inside = sessionStorage.getItem('favori-in') === '1'; } catch (e) {}
if (inside) $('#gate').classList.add('off'); else renderGate();
try { if (inside && localStorage.getItem('favori-music') === '1') { const go = () => { window.removeEventListener('pointerdown', go, true); music(true); }; window.addEventListener('pointerdown', go, true); } } catch (e) {}
const k0 = (location.hash.match(/^#\/?(\w+)/) || [])[1] || 'accueil';
cur = null; show(k0); renderTabs(); updateCart();
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claudeusercontent|claude\.ai/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
