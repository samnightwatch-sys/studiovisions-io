/* =====================================================================
   STUDIO VISIONS v9 — LES SIX UNIVERS, LES TRANSITIONS, LES LANGUES
   Chargé juste après content.js. Tout ce qui est nouveau dans le cockpit v2 est ici.

   Pour changer un univers : son logo (logos/…), ses photos, son texte, ses liens.
   LE BOUTON D'ENTRÉE, au choix :
   - go   : une page du studio, dans le cockpit (ex. "#briefing")
   - page : une page de studiovisions.io (ex. "../bastard-club/") : même onglet, la langue suit
   - url  : un autre site, ou une adresse courte qui y mène (ex. "../pretoria-v/") : nouvel onglet
   - aucun des trois : le bouton affiche « bientôt »
   LES PHOTOS : photos = la liste, dans l'ordre. La première est celle de l'arrivée.
     Le visiteur les fait défiler avant d'entrer (numéros, flèches haut et bas, glisser au doigt).
     video : une vidéo en premier plan de la série (photo sert alors d'image d'attente).
   LES AUTRES LIENS : links = [{ label: "YouTube", url: "https://…" }] : petits liens sous le bouton.
   - motto : une devise sous le logo, en Helvetica ; foot : une signature en bas de page
   Balises [À VALIDER] : textes écrits par Claude, à relire par Sam (S.draft = true pour les revoir en jaune).
   ===================================================================== */
(function () {
  "use strict";
  const S = window.SV;

  /* ---------- RÉGLAGES DU PARCOURS ---------- */
  S.version = "v9.4.0";
  S.draft = false;                        /* true : les balises jaunes [À VALIDER] reviennent à l'écran */
  /* L'Œil : sorti du site pour l'instant (décision du 22.12). Son adresse à mettre sur Instagram : studiovisions.io/eye/
     on: true le remet partout (bouton flottant, entrées « Questions »). */
  S.eye = { on: false, url: "../" };
  S.eyeUrl = S.eye.url;
  S.home = null;                          /* l'ancien « site perso » (Framer) devient le site de Pretoria V : plus d'entrée « Player 1 » à l'accueil */
  /* le blason Studio Visions arrive en générique, après « Night Watch Forces présente » et avant le menu. on: false le retire. */
  S.intro = { on: true, logo: "logos/stv-blason.webp", ms: 5600 };
  S.seat = { img: null };                 /* image maître du fauteuil (PNG détouré) : "img/fauteuil.png" */

  /* ---------- LES ADRESSES : studiovisions.io/quelque-chose ----------
     Tout ce qui sort du cockpit passe par ici. Une adresse change : on la change ici, une seule fois. */
  const SITE = {
    nwf: "../night-watch-forces/",        /* le seuil Night Watch Forces : film, serment, fiche d'enrôlement */
    bastard: "../bastard-club/",          /* la page Bastard Club : Drop 01, ambassadeurs, liste d'attente */
    ntr: "../new-toys-robotics/",         /* la page d'attente New Toys Robotics (à venir : levée de fonds, explication) */
    pretoria: "https://www.youtube.com/watch?v=sPeE2HsF3kU",   /* le teaser sur la chaîne YouTube Nightwatch Forces (25.12) ; le site Framer n'est plus lié */
    bastardInsta: "https://www.instagram.com/bastardclub_studio/"
  };
  const U = "img/u/";                     /* les photos des univers : img/u/<univers>/02.jpg, 03.jpg… */
  const serie = (id, from, to) => { const a = []; for (let i = from; i <= to; i++) a.push(U + id + "/" + String(i).padStart(2, "0") + ".jpg"); return a; };

  S.worlds = [
    { id: "studio-visions", code: "STV", label: "STUDIO VISIONS", logo: "logos/stv.webp", say: "Studio Visions",
      tag: "Le studio créatif",
      title: "Créer le futur. Résoudre le présent.",
      text: "[À VALIDER] Identité, design, sites, films, campagnes, automatisation. Tu arrives avec une idée, tu repars avec quelque chose qui existe.",
      invite: "Let's create everything you need in this world.",
      cta: "Entrer dans le studio", go: "#briefing",
      foot: ".future.now",
      photos: [S.media + "phase-1.jpg", { src: U + "studio-visions/02.jpg", fit: "contain" }].concat(serie("studio-visions", 3, 8)) },   /* 02 : une affiche, montrée entière */
    { id: "night-watch-forces", code: "NWF", label: "NIGHT WATCH FORCES", logo: "logos/nwf.webp", say: "Night Watch Forces",
      tag: "Recherche et développement",
      title: "Night Watch Forces",
      text: "[À VALIDER] Le laboratoire. On teste, on cherche, on creuse ce qui arrive. Ce qui tient la route passe ensuite chez Studio Visions.",
      invite: "Join the Guard.",
      cta: "En savoir plus sur la Garde", page: SITE.nwf,
      photos: [S.img + "veilleur.jpg"].concat(serie("night-watch-forces", 2, 4)) },
    { id: "bastard-club", code: "BC", label: "BASTARD CLUB", logo: "logos/bastard.webp", wide: true, say: "le Bastard Club",
      tag: "Vêtements et club privé",
      title: "Bastard Club",
      text: "[À VALIDER] Une marque de vêtements et un club privé. Pour le fun, et pour les soirées.",
      invite: "Join the Club.",
      motto: "The Bastards Never Die",
      cta: "Entrer au Club", page: SITE.bastard,
      links: [{ label: "Instagram", url: SITE.bastardInsta }],
      photos: ["img/bastard.jpg"].concat(serie("bastard-club", 2, 8)) },
    { id: "pretoria-v", code: "PV", label: "PRETORIA V", logo: "logos/pretoria.webp", say: "Pretoria V",
      tag: "NWF Originals · Open soon",
      title: "Pretoria V",
      text: "[À VALIDER] Dans 40 000 ans, nous sommes des reliques. Ils nous parlent, à nous, dans le passé. Il y a des choses qu'on ne comprend pas, et c'est voulu.",
      invite: "They are not like you. We are them.",
      cta: "Voir le teaser sur YouTube", url: SITE.pretoria,
      links: [{ label: "Ça t'intéresse ? Contact", go: "#liaison" }],
      /* v10.4.0 : la page Pretoria V est un film. hero = la grande image derrière, trois vues à faire glisser ;
         suite = les grands plans plein écran quand on descend. Chaque nom est un trio dans media/pretoria/ :
         nom.mp4 (ordinateur), nom-m.mp4 (téléphone), nom.jpg (image d'attente). Changer un plan = changer son nom ici.
         Tant que « film » est là, le dossier « 2 Univers / Pretoria V » du Mac ne change plus cette page. */
      film: {
        dir: "media/pretoria/",
        hero: ["approche", "monture", "gardien"],
        phrase: { fr: "40 000 ans se sont écoulés.", en: "40,000 years have passed.", nl: "40.000 jaar zijn voorbijgegaan.", es: "Han pasado 40 000 años.", ja: "四万年が過ぎた。" },
        suite: ["vide", "regard", "plage", "hublot", "robot", "scarabee", "geant"],
        cadre: { approche: 4, monture: 30, gardien: 10, vide: 62, regard: 22, plage: 6, hublot: 30, robot: 28, scarabee: 66, geant: 48 },   /* écran très large : hauteur à garder, 0 = haut de l'image, 100 = bas */
        bas: { fr: "Descendre", en: "Scroll down", nl: "Naar beneden", es: "Bajar", ja: "下へ" }
      } },
    { id: "new-toys-robotics", code: "NTR", label: "NEW TOYS ROBOTICS", logo: "logos/ntr.webp", wide: true, say: "New Toys Robotics",
      tag: "Things that shouldn't exist yet",
      title: "New Toys Robotics",
      text: "[À VALIDER] Des interfaces nouvelle génération pour créatifs. Et un compagnon, en accès privé pour l'instant.",
      invite: "Things that shouldn't exist yet.",
      cta: "Voir les interfaces", page: SITE.ntr,
      links: [],                                                       /* à brancher : { label: "Levée de fonds", page: "../new-toys-robotics/…" } */
      photos: ["img/ntr.jpg"].concat(serie("new-toys-robotics", 2, 4)) },
    { id: "black-tintin-world", code: "BTW", label: "BLACKTINTIN WORLD", logo: "logos/btw.webp", say: "le Bureau des Archives",
      tag: "Bureau des Archives",
      title: "Blacktintin World",
      text: "[À VALIDER] Blacktintin World, c'est Sam. Des années de créations restées dans les tiroirs. Les archives s'ouvriront bientôt.",
      invite: "Bureau des Archives.",
      cta: "Opening soon", soonOnly: true,                             /* fermé le 25.12 : plus de lien vers Framer. Pour rouvrir : url: "…" et une vraie phrase de bouton */
      video: "media/btw.mp4", photo: "media/btw.jpg", tr: "T7" }       /* une vidéo à la place de la photo ; photo = image d'attente */
  ];

  /* ---------- TRANSITIONS ----------
     src vide = cadre transparent « TRANSITION » (emplacement). Dès qu'une vidéo est prête :
     src: "tr/T5.mp4" (16:9) et srcTall: "tr/T5-9x16.mp4" (téléphone). Elle joue à la place du cadre. */
  S.transitions = {
    show: /[?&]tr=1\b/.test(location.search),                    /* cadres vides masqués pour le public ; ?tr=1 dans l'adresse les montre */
    T3: { name: "Œil → Studio Visions", dur: "5 s", src: null, srcTall: null },
    T4: { name: "Le fauteuil", dur: "4 s", src: null, srcTall: null },
    T5: { name: "Logo → Univers", dur: "3 s", src: null, srcTall: null },
    T6: { name: "Retour au cockpit", dur: "2 à 3 s", src: null, srcTall: null },
    T7: { name: "Bureau des Archives", dur: "4 s", src: null, srcTall: null }
  };

  /* v10.6 : au clic sur un logo, ses éclats s'assemblent (media/transitions/<univers>.mp4) puis la page s'ouvre. */
  S.worlds.forEach(w => {
    w.tr = "U-" + w.id;
    S.transitions[w.tr] = { name: w.label, dur: "2,5 s", src: "media/transitions/" + w.id + ".mp4?v=1", son: true };
  });

  S.v2 = {
    questions: "Questions",
    eyeTip: "Une question ? Demande à l'Œil.",
    back: "RETOUR AU COCKPIT",
    prev: "Univers précédent", next: "Univers suivant",
    worlds: "Univers",
    soon: "BIENTÔT EN LIGNE", soonTag: "bientôt",
    photoTodo: "PHOTO À FOURNIR",
    logoTodo: "LOGO À FOURNIR",
    transition: "TRANSITION", slot: "EMPLACEMENT VIDÉO", skip: "TOUCHE POUR PASSER",
    site: "Le site Studio Visions",
    contact: "Contact", contactTip: "Écris-nous. On répond.",
    photos: "Photos", photoPrev: "Photo précédente", photoNext: "Photo suivante",
    lang: "Langue"
  };
  S.langs = [["fr", "Français"], ["nl", "Nederlands"], ["en", "English"], ["es", "Español"], ["ja", "日本語"]];
  S.title.game.contact = ["CONTACT", "Écris-nous. On répond."];

  /* ---- textes du poste revus pour les six univers (français) ---- */
  S.deck.keys = "← → OU MOLETTE : PILOTER · ENTRÉE : OUVRIR · / : MENU · N : VISION · M : SON";
  S.deck.coach.touch[2] = ["Ouvre", "touche le logo"];
  S.deck.menu.caps = "Pages du studio";
  S.footer.sign = ".future.now";          /* signature du pied de page Studio Visions */
  S.deck.vision.modes = { std: "Claire", nv: "Nuit" };
  S.deck.vision.toast = { std: "VISION CLAIRE", nv: "VISION NOCTURNE" };

  /* ---- sans l'Œil : les textes du studio qui le citaient passent par le contact (Liaison) ---- */
  if (!S.eye.on) {
    S.boot = S.boot.filter(l => l[0] !== "L'ŒIL");
    S.hud.keys = S.hud.keys.filter(k => k[0] !== "O");
    S.transmission.text = "Ici le commandement. Tu es au poste de pilotage. Devant toi, six univers. Vise un logo, puis entre. Bonne veille.";
    const li = S.missions.find(m => m.id === "liaison");
    if (li) li.desc = "Le formulaire, le téléphone ou le mail.";
    S.protocole.steps[0] = { n: "01", name: "Tu nous dis ce que tu veux", t: "Tu écris ou tu appelles. On te dit ce qu'on fait, ce qu'on peut faire et ce qu'on ne fait pas. Tu sais vers quoi aller." };
    for (const k in S) { const o = S[k]; if (o && Array.isArray(o.faq)) o.faq = o.faq.filter(q => !/L'Œil/.test(q[1])); }
    S.liaison.sub = "Le formulaire, le téléphone ou le mail. On répond.";   /* les trois textes de ce bloc sont écrits par Claude : à relire par Sam */
  }

  /* =====================================================================
     LANGUES — français (base), anglais, néerlandais, espagnol.
     Traduit : l'accueil, le poste de pilotage, les six univers.
     Pas encore traduit : les sept pages du studio (Briefing, Arsenal, …).
     ===================================================================== */
  S.i18n = {
    en: {
      title: {
        kicker: "Ad agency · print · web · campaigns · AI",
        line: "Create the future. Solve the present.",
        game: {
          label: "Main menu",
          start: ["NEW GAME", "Enter the cockpit"],
          cont: ["CONTINUE", "Resume the flight"],
          oracle: ["QUESTIONS", "Ask the Eye. It answers, and it knows how to say no."],
          contact: ["CONTACT", "Write to us. We answer."],
          site: ["PLAYER 1 ↗", "To me: Sam Ahodikpe, my personal site"],
          oath: ["CINEMATIC", "The Nightwatch oath"],
          soundOn: "On · press to mute", soundOff: "Muted · press to turn on",
          hint: "↑ ↓ CHOOSE · ENTER CONFIRM · CLICK THE VOID: DNA ↔ GALAXY",
          hintTouch: "TAP A LINE TO ENTER · TAP THE VOID: DNA ↔ GALAXY"
        }
      },
      gate: { quiet: "Start without sound", hint: "WITH SOUND · ENTER OR CLICK", hintTouch: "WITH SOUND · TAP TO START" },
      sound: { off: ["Mute ", "sound"], on: ["Turn on ", "sound"], offTip: "Mute all sounds and the copilot voice", onTip: "Turn on sounds and the copilot voice", toastOff: "SOUND AND VOICE MUTED", toastOn: "SOUND ON" },
      hud: { status: "WATCH ACTIVE", oracle: "Questions" },
      deck: {
        engage: "ENTER", back: "BACK TO COCKPIT", talk: "TALK", command: "MENU", prompt: "ENTER TO OPEN",
        keys: "← → OR WHEEL: FLY · ENTER: OPEN · / : MENU · N : VISION · M : SOUND",
        hello: "Cockpit online. Six worlds ahead. Aim at a logo, then enter.",
        toward: "Heading for", inFlight: "We're already flying. Aim at a logo.",
        cmdPlaceholder: "Where to? Type a world, “question”, “contact”…",
        cmdHint: "↑ ↓ CHOOSE · ENTER CONFIRM · ESC CLOSE",
        menu: { caps: "Studio pages", actions: "Actions", back: "Back to cockpit", soundOff: "Mute sound and voice", soundOn: "Turn sound on", vision: "Vision", oath: "The oath", title: "Home screen" },
        coach: { keys: [["Turn", "← → or the wheel"], ["Open", "Enter"], ["Menu", "/"]], touch: [["Turn", "swipe, or tilt the phone"], ["Boost", "keep your finger down"], ["Open", "tap the logo"]], ok: "Got it" },
        vision: { label: "Vision", modes: { std: "Clear", nv: "Night" }, toast: { std: "CLEAR VISION", nv: "NIGHT VISION" }, current: "active" },
        tilt: { cta: "Fly by tilting", on: "TILT THE PHONE TO TURN", off: "TILT STEERING OFF", denied: "MOTION SENSOR REFUSED OR UNAVAILABLE", menuOn: "Fly by tilting the phone", menuOff: "Turn tilt steering off" },
        close: "Close",
        meteor: { intro: "Visuals incoming. Click one to open its file.", hint: "OPEN THE FILE", none: "No visual in sight right now." }
      },
      v2: {
        questions: "Questions", eyeTip: "A question? Ask the Eye.", back: "BACK TO COCKPIT",
        prev: "Previous world", next: "Next world", worlds: "Worlds",
        soon: "ONLINE SOON", soonTag: "soon", contact: "Contact", contactTip: "Write to us. We answer.", photos: "Photos", photoPrev: "Previous photo", photoNext: "Next photo", lang: "Language", photoTodo: "PHOTO TO COME", logoTodo: "LOGO TO COME",
        skip: "TAP TO SKIP", site: "The Studio Visions site"
      },
      worlds: [
        { tag: "The creative studio", title: "Create the future. Solve the present.", text: "[À VALIDER] Identity, design, sites, films, campaigns, automation. You come in with an idea, you leave with something that exists.", cta: "Enter the studio", say: "Studio Visions" },
        { tag: "Research and development", text: "[À VALIDER] The lab. We test, we search, we dig into what's coming. What holds up moves on to Studio Visions.", cta: "More about the Guard", say: "Night Watch Forces" },
        { tag: "Clothing and private club", text: "[À VALIDER] A clothing brand and a private club. For fun, and for the nights out.", cta: "Enter the Club", say: "the Bastard Club" },
        { tag: "NWF Originals · Open soon", links: [{ label: "Interested? Contact" }], text: "[À VALIDER] In 40,000 years, we are relics. They speak to us, here, in the past. Some things can't be understood, and that's on purpose.", cta: "Watch the teaser on YouTube", say: "Pretoria V" },
        { tag: "Things that shouldn't exist yet", text: "[À VALIDER] Next-generation interfaces for creatives. And a companion, private access for now.", cta: "See the interfaces", say: "New Toys Robotics" },
        { tag: "Archives Bureau", text: "[À VALIDER] Blacktintin World is Sam. Years of work kept in drawers. The archives open soon.", invite: "Archives Bureau.", cta: "Opening soon", say: "the Archives Bureau" }
      ]
    },
    nl: {
      title: {
        kicker: "Reclamebureau · print · web · campagnes · AI",
        line: "De toekomst maken. Het heden oplossen.",
        game: {
          label: "Hoofdmenu",
          start: ["NEW GAME", "Stap in de cockpit"],
          cont: ["CONTINUE", "Hervat de vlucht"],
          oracle: ["VRAGEN", "Vraag het aan het Oog. Het antwoordt, en het kan nee zeggen."],
          contact: ["CONTACT", "Schrijf ons. We antwoorden."],
          site: ["PLAYER 1 ↗", "Naar mij: Sam Ahodikpe, mijn persoonlijke site"],
          oath: ["CINEMATIC", "De eed van de Nightwatch"],
          soundOn: "Aan · druk om te dempen", soundOff: "Gedempt · druk om aan te zetten",
          hint: "↑ ↓ KIEZEN · ENTER BEVESTIGEN · KLIK IN DE LEEGTE: DNA ↔ MELKWEG",
          hintTouch: "TIK OP EEN REGEL · TIK IN DE LEEGTE: DNA ↔ MELKWEG"
        }
      },
      gate: { quiet: "Starten zonder geluid", hint: "MET GELUID · ENTER OF KLIK", hintTouch: "MET GELUID · TIK OM TE STARTEN" },
      sound: { off: ["Demp het ", "geluid"], on: ["Zet het ", "geluid aan"], offTip: "Alle geluiden en de stem van de copiloot dempen", onTip: "Geluiden en de stem van de copiloot aanzetten", toastOff: "GELUID EN STEM GEDEMPT", toastOn: "GELUID AAN" },
      hud: { status: "WACHT ACTIEF", oracle: "Vragen" },
      deck: {
        engage: "BINNENGAAN", back: "TERUG NAAR DE COCKPIT", talk: "PRATEN", command: "MENU", prompt: "ENTER OM TE OPENEN",
        keys: "← → OF SCROLLWIEL: VLIEGEN · ENTER: OPENEN · / : MENU · N : ZICHT · M : GELUID",
        hello: "Cockpit online. Zes werelden voor je. Richt op een logo en ga binnen.",
        toward: "Koers naar", inFlight: "We vliegen al. Richt op een logo.",
        cmdPlaceholder: "Waarheen? Typ een wereld, “vraag”, “contact”…",
        cmdHint: "↑ ↓ KIEZEN · ENTER BEVESTIGEN · ESC SLUITEN",
        menu: { caps: "Pagina's van de studio", actions: "Acties", back: "Terug naar de cockpit", soundOff: "Geluid en stem dempen", soundOn: "Geluid aanzetten", vision: "Zicht", oath: "De eed", title: "Startscherm" },
        coach: { keys: [["Draai", "← → of het scrollwiel"], ["Open", "Enter"], ["Menu", "/"]], touch: [["Draai", "veeg, of kantel de telefoon"], ["Versnel", "hou je vinger erop"], ["Open", "tik op het logo"]], ok: "Begrepen" },
        vision: { label: "Zicht", modes: { std: "Helder", nv: "Nacht" }, toast: { std: "HELDER ZICHT", nv: "NACHTZICHT" }, current: "actief" },
        tilt: { cta: "Vliegen door te kantelen", on: "KANTEL DE TELEFOON OM TE DRAAIEN", off: "STUREN DOOR KANTELEN UIT", denied: "BEWEGINGSSENSOR GEWEIGERD OF NIET BESCHIKBAAR", menuOn: "Vliegen door de telefoon te kantelen", menuOff: "Sturen door kantelen uitzetten" },
        close: "Sluiten",
        meteor: { intro: "Beelden in aantocht. Klik op één ervan om het dossier te openen.", hint: "OPEN HET DOSSIER", none: "Geen beeld in zicht op dit moment." }
      },
      v2: {
        questions: "Vragen", eyeTip: "Een vraag? Vraag het aan het Oog.", back: "TERUG NAAR DE COCKPIT",
        prev: "Vorige wereld", next: "Volgende wereld", worlds: "Werelden",
        soon: "BINNENKORT ONLINE", soonTag: "binnenkort", contact: "Contact", contactTip: "Schrijf ons. We antwoorden.", photos: "Foto's", photoPrev: "Vorige foto", photoNext: "Volgende foto", lang: "Taal", photoTodo: "FOTO VOLGT", logoTodo: "LOGO VOLGT",
        skip: "TIK OM OVER TE SLAAN", site: "De site van Studio Visions"
      },
      worlds: [
        { tag: "De creatieve studio", title: "De toekomst maken. Het heden oplossen.", text: "[À VALIDER] Identiteit, design, sites, films, campagnes, automatisering. Je komt met een idee, je vertrekt met iets dat bestaat.", cta: "Stap de studio binnen", say: "Studio Visions" },
        { tag: "Onderzoek en ontwikkeling", text: "[À VALIDER] Het lab. We testen, we zoeken, we graven in wat eraan komt. Wat standhoudt, gaat daarna naar Studio Visions.", cta: "Meer over de Garde", say: "Night Watch Forces" },
        { tag: "Kleding en privéclub", text: "[À VALIDER] Een kledingmerk en een privéclub. Voor de fun, en voor de avonden.", cta: "Stap de Club binnen", say: "de Bastard Club" },
        { tag: "NWF Originals · Binnenkort open", links: [{ label: "Interesse? Contact" }], text: "[À VALIDER] Over 40.000 jaar zijn wij relikwieën. Ze spreken tot ons, hier, in het verleden. Sommige dingen begrijp je niet, en dat is de bedoeling.", cta: "Bekijk de teaser op YouTube", say: "Pretoria V" },
        { tag: "Things that shouldn't exist yet", text: "[À VALIDER] Interfaces van de nieuwe generatie voor creatieven. En een compagnon, voorlopig met privétoegang.", cta: "Bekijk de interfaces", say: "New Toys Robotics" },
        { tag: "Bureau van de Archieven", text: "[À VALIDER] Blacktintin World, dat is Sam. Jaren aan werk dat in de lade bleef. De archieven gaan binnenkort open.", invite: "Bureau van de Archieven.", cta: "Binnenkort open", say: "het Bureau van de Archieven" }
      ]
    },
    es: {
      title: {
        kicker: "Agencia de publicidad · print · web · campañas · IA",
        line: "Crear el futuro. Resolver el presente.",
        game: {
          label: "Menú principal",
          start: ["NEW GAME", "Entrar en la cabina"],
          cont: ["CONTINUE", "Retomar el vuelo"],
          oracle: ["PREGUNTAS", "Pregunta al Ojo. Responde, y sabe decir que no."],
          contact: ["CONTACTO", "Escríbenos. Respondemos."],
          site: ["PLAYER 1 ↗", "Hacia mí: Sam Ahodikpe, mi sitio personal"],
          oath: ["CINEMATIC", "El juramento de la Nightwatch"],
          soundOn: "Activado · pulsa para silenciar", soundOff: "Silenciado · pulsa para activar",
          hint: "↑ ↓ ELEGIR · ENTER VALIDAR · CLIC EN EL VACÍO: ADN ↔ GALAXIA",
          hintTouch: "TOCA UNA LÍNEA PARA ENTRAR · TOCA EL VACÍO: ADN ↔ GALAXIA"
        }
      },
      gate: { quiet: "Empezar sin sonido", hint: "CON SONIDO · ENTER O CLIC", hintTouch: "CON SONIDO · TOCA PARA EMPEZAR" },
      sound: { off: ["Silenciar el ", "sonido"], on: ["Activar el ", "sonido"], offTip: "Silenciar todos los sonidos y la voz del copiloto", onTip: "Activar los sonidos y la voz del copiloto", toastOff: "SONIDO Y VOZ SILENCIADOS", toastOn: "SONIDO ACTIVADO" },
      hud: { status: "GUARDIA ACTIVA", oracle: "Preguntas" },
      deck: {
        engage: "ENTRAR", back: "VOLVER A LA CABINA", talk: "HABLAR", command: "MENÚ", prompt: "ENTER PARA ABRIR",
        keys: "← → O RUEDA: PILOTAR · ENTER: ABRIR · / : MENÚ · N : VISIÓN · M : SONIDO",
        hello: "Cabina en línea. Seis universos delante de ti. Apunta a un logo y entra.",
        toward: "Rumbo a", inFlight: "Ya estamos en vuelo. Apunta a un logo.",
        cmdPlaceholder: "¿Adónde quieres ir? Escribe un universo, «pregunta», «contacto»…",
        cmdHint: "↑ ↓ ELEGIR · ENTER VALIDAR · ESC CERRAR",
        menu: { caps: "Páginas del estudio", actions: "Acciones", back: "Volver a la cabina", soundOff: "Silenciar el sonido y la voz", soundOn: "Activar el sonido", vision: "Visión", oath: "El juramento", title: "Pantalla de inicio" },
        coach: { keys: [["Gira", "← → o la rueda"], ["Abre", "Enter"], ["Menú", "/"]], touch: [["Gira", "desliza, o inclina el teléfono"], ["Acelera", "mantén el dedo apoyado"], ["Abre", "toca el logo"]], ok: "Entendido" },
        vision: { label: "Visión", modes: { std: "Clara", nv: "Noche" }, toast: { std: "VISIÓN CLARA", nv: "VISIÓN NOCTURNA" }, current: "activa" },
        tilt: { cta: "Pilotar inclinando", on: "INCLINA EL TELÉFONO PARA GIRAR", off: "PILOTAJE POR INCLINACIÓN DESACTIVADO", denied: "SENSOR DE MOVIMIENTO RECHAZADO O NO DISPONIBLE", menuOn: "Pilotar inclinando el teléfono", menuOff: "Desactivar el pilotaje por inclinación" },
        close: "Cerrar",
        meteor: { intro: "Imágenes acercándose. Haz clic en una para abrir su expediente.", hint: "ABRIR EL EXPEDIENTE", none: "Ninguna imagen a la vista por ahora." }
      },
      v2: {
        questions: "Preguntas", eyeTip: "¿Una pregunta? Pregunta al Ojo.", back: "VOLVER A LA CABINA",
        prev: "Universo anterior", next: "Universo siguiente", worlds: "Universos",
        soon: "PRONTO EN LÍNEA", soonTag: "pronto", contact: "Contacto", contactTip: "Escríbenos. Respondemos.", photos: "Fotos", photoPrev: "Foto anterior", photoNext: "Foto siguiente", lang: "Idioma", photoTodo: "FOTO PENDIENTE", logoTodo: "LOGO PENDIENTE",
        skip: "TOCA PARA SALTAR", site: "El sitio de Studio Visions"
      },
      worlds: [
        { tag: "El estudio creativo", title: "Crear el futuro. Resolver el presente.", text: "[À VALIDER] Identidad, diseño, sitios, películas, campañas, automatización. Llegas con una idea, te vas con algo que existe.", cta: "Entrar en el estudio", say: "Studio Visions" },
        { tag: "Investigación y desarrollo", text: "[À VALIDER] El laboratorio. Probamos, buscamos, profundizamos en lo que viene. Lo que aguanta pasa después a Studio Visions.", cta: "Saber más sobre la Guardia", say: "Night Watch Forces" },
        { tag: "Ropa y club privado", text: "[À VALIDER] Una marca de ropa y un club privado. Por diversión, y por las noches.", cta: "Entrar en el Club", say: "el Bastard Club" },
        { tag: "NWF Originals · Abre pronto", links: [{ label: "¿Te interesa? Contacto" }], text: "[À VALIDER] Dentro de 40 000 años, somos reliquias. Nos hablan a nosotros, aquí, en el pasado. Hay cosas que no se entienden, y es a propósito.", cta: "Ver el teaser en YouTube", say: "Pretoria V" },
        { tag: "Things that shouldn't exist yet", text: "[À VALIDER] Interfaces de nueva generación para creativos. Y un compañero, de momento con acceso privado.", cta: "Ver las interfaces", say: "New Toys Robotics" },
        { tag: "Oficina de Archivos", text: "[À VALIDER] Blacktintin World es Sam. Años de creaciones guardadas en cajones. Los archivos se abren pronto.", invite: "Oficina de Archivos.", cta: "Abre pronto", say: "la Oficina de Archivos" }
      ]
    },
    ja: {
      title: {
        kicker: "広告スタジオ · 印刷 · ウェブ · キャンペーン · AI",
        line: "未来を創り、現在を解決する。",
        game: {
          label: "メインメニュー",
          start: ["NEW GAME", "私たちの世界へ"],
          cont: ["CONTINUE", "飛行を続ける"],
          oracle: ["質問", "「目」に聞いてください。答えます。断ることもできます。"],
          contact: ["お問い合わせ", "ご連絡ください。必ずお返事します。"],
          site: ["PLAYER 1 ↗", "Sam Ahodikpeの個人サイトへ"],
          oath: ["CINEMATIC", "Nightwatchの誓い"],
          soundOn: "オン · 押すと消音", soundOff: "消音中 · 押すとオン",
          hint: "↑ ↓ 選択 · ENTER 決定 · 何もない所をクリック：DNA ↔ 銀河",
          hintTouch: "行をタップして入る · 何もない所をタップ：DNA ↔ 銀河"
        }
      },
      gate: { quiet: "音なしで始める", hint: "音あり · ENTERまたはクリック", hintTouch: "音あり · タップで開始" },
      sound: { off: ["を消す", "音"], on: ["を出す", "音"], offTip: "すべての音と副操縦士の声を消す", onTip: "音と副操縦士の声を出す", toastOff: "音声オフ", toastOn: "音声オン" },
      hud: { status: "夜警中", oracle: "質問" },
      deck: {
        engage: "入る", back: "コックピットに戻る", talk: "話す", command: "メニュー", prompt: "ENTERで開く",
        keys: "← → またはホイール：操縦 · ENTER：開く · /：メニュー · N：視界 · M：音",
        hello: "コックピット、オンライン。前方に六つの世界。ロゴを狙って、中へ。",
        toward: "目的地：", inFlight: "すでに飛行中です。ロゴを狙ってください。",
        cmdPlaceholder: "どこへ行きますか？ 世界の名前、「質問」「お問い合わせ」など",
        cmdHint: "↑ ↓ 選択 · ENTER 決定 · ESC 閉じる",
        menu: { caps: "スタジオのページ", actions: "操作", back: "コックピットに戻る", soundOff: "音と声を消す", soundOn: "音を出す", vision: "視界", oath: "誓い", title: "最初の画面" },
        coach: { keys: [["操縦", "← → またはホイール"], ["開く", "Enter"], ["メニュー", "/"]], touch: [["操縦", "スワイプ、または本体を傾ける"], ["加速", "指を押したまま"], ["開く", "ロゴをタップ"]], ok: "了解" },
        vision: { label: "視界", modes: { std: "通常", nv: "暗視" }, toast: { std: "通常視界", nv: "暗視" }, current: "使用中" },
        tilt: { cta: "傾けて操縦", on: "本体を傾けると曲がります", off: "傾き操縦オフ", denied: "モーションセンサーが使えません", menuOn: "本体を傾けて操縦する", menuOff: "傾き操縦をやめる" },
        close: "閉じる",
        meteor: { intro: "映像が接近中。クリックすると資料が開きます。", hint: "資料を開く", none: "今は近くに映像がありません。" }
      },
      v2: {
        questions: "質問", eyeTip: "質問は「目」にどうぞ。", back: "コックピットに戻る",
        prev: "前の世界", next: "次の世界", worlds: "世界",
        soon: "近日公開", soonTag: "近日", contact: "お問い合わせ", contactTip: "ご連絡ください。必ずお返事します。", photos: "写真", photoPrev: "前の写真", photoNext: "次の写真", lang: "言語", photoTodo: "写真準備中", logoTodo: "ロゴ準備中",
        skip: "タップでスキップ", site: "Studio Visionsのサイト"
      },
      worlds: [
        { tag: "クリエイティブスタジオ", title: "未来を創る。現在を解決する。", text: "[À VALIDER] ブランド、デザイン、サイト、映像、キャンペーン、自動化。アイデアを持って来れば、形になったものを持って帰れます。", cta: "スタジオに入る", say: "Studio Visions" },
        { tag: "研究と開発", text: "[À VALIDER] 研究所です。試し、探し、これから来るものを掘り下げます。使えると確かめたものが、Studio Visionsへ進みます。", cta: "夜警についてもっと知る", say: "Night Watch Forces" },
        { tag: "ファッションと会員制クラブ", text: "[À VALIDER] 服のブランドであり、会員制クラブ。楽しむために、そして夜のために。", cta: "クラブに入る", say: "Bastard Club" },
        { tag: "NWF Originals · 近日公開", links: [{ label: "興味がありますか？ お問い合わせ" }], text: "[À VALIDER] 四万年後、私たちは遺物です。彼らは過去にいる私たちに語りかけます。理解できないこともあります。それは、わざとです。", cta: "YouTubeでティザーを見る", say: "Pretoria V" },
        { tag: "Things that shouldn't exist yet", text: "[À VALIDER] クリエイターのための次世代インターフェース。そして、今は限られた人だけが会える相棒。", cta: "インターフェースを見る", say: "New Toys Robotics" },
        { tag: "記録保管局", text: "[À VALIDER] Blacktintin World、それはSamです。引き出しに眠っていた長年の作品たち。記録はまもなく公開されます。", invite: "記録保管局。", cta: "近日公開", say: "記録保管局" }
      ]
    }
  };

  /* la langue vient de l'Œil (adresse ?lang=, ou choix mémorisé sur cet appareil) */
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  function merge(dst, src) {
    for (const k in src) {
      const a = dst[k], b = src[k];
      if (isObj(a) && isObj(b)) merge(a, b);
      else if (Array.isArray(a) && Array.isArray(b) && b.length && isObj(b[0])) b.forEach((x, i) => { if (isObj(a[i])) merge(a[i], x); });
      else dst[k] = b;
    }
  }
  let lang = "fr";
  try { lang = (new URLSearchParams(location.search).get("lang") || localStorage.getItem("sv_lang") || "fr").slice(0, 2).toLowerCase(); } catch (e) {}
  if (lang !== "fr" && !S.i18n[lang]) lang = "fr";
  S.lang = lang;
  try { localStorage.setItem("sv_lang", lang); } catch (e) {}
  document.documentElement.lang = lang === "fr" ? "fr-BE" : lang;
  if (lang !== "fr") merge(S, S.i18n[lang]);
})();
