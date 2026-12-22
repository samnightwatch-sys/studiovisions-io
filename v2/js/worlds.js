/* =====================================================================
   STUDIO VISIONS v9 — LES SIX UNIVERS, LES TRANSITIONS, LES LANGUES
   Chargé juste après content.js. Tout ce qui est nouveau dans le cockpit v2 est ici.

   Pour changer un univers : son logo (logos/…), sa photo, son texte, son lien.
   - go  : une page de ce site (ex. "#briefing")
   - url : un autre site (s'ouvre dans un nouvel onglet)
   - ni l'un ni l'autre : le bouton affiche « lien à brancher »
   - video : une vidéo en fond à la place de la photo (photo sert alors d'image d'attente)
   - motto : une devise sous le logo, en Helvetica ; foot : une signature en bas de page
   Balises [À VALIDER] : textes écrits par Claude, à relire par Sam.
   ===================================================================== */
(function () {
  "use strict";
  const S = window.SV;

  S.eyeUrl = "../oeil-v12/";              /* l'Œil : la mission Questions */
  const FRAMER = S.home.url;              /* le site Framer (Night Watch Forces, Pretoria V) : le lien « site perso » déjà en place */
  S.seat = { img: null };                 /* image maître du fauteuil (PNG détouré) : "img/fauteuil.png" */

  S.worlds = [
    { id: "studio-visions", code: "STV", label: "STUDIO VISIONS", logo: "logos/stv.webp", say: "Studio Visions",
      tag: "Le studio créatif",
      title: "Créer le futur. Résoudre le présent.",
      text: "[À VALIDER] Identité, design, sites, films, campagnes, automatisation. Tu arrives avec une idée, tu repars avec quelque chose qui existe.",
      invite: "Let's create everything you need in this world.",
      cta: "Entrer dans le studio", go: "#briefing",
      foot: ".future.now",
      photo: S.media + "phase-1.jpg" },
    { id: "night-watch-forces", code: "NWF", label: "NIGHT WATCH FORCES", logo: "logos/nwf.webp", say: "Night Watch Forces",
      tag: "Recherche et développement",
      title: "Night Watch Forces",
      text: "[À VALIDER] Le laboratoire. On teste, on cherche, on creuse ce qui arrive. Ce qui tient la route passe ensuite chez Studio Visions.",
      invite: "Join the Guard.",
      cta: "En savoir plus sur la Garde", url: FRAMER,
      photo: S.img + "veilleur.jpg" },
    { id: "bastard-club", code: "BC", label: "BASTARD CLUB", logo: "logos/bastard.webp", wide: true, say: "le Bastard Club",
      tag: "Vêtements et club privé",
      title: "Bastard Club",
      text: "[À VALIDER] Une marque de vêtements et un club privé. Pour le fun, et pour les soirées.",
      invite: "Join the Club.",
      motto: "The Bastards Never Die",
      cta: "Entrer au Club", url: null,
      photo: "img/bastard.jpg" },
    { id: "pretoria-v", code: "PV", label: "PRETORIA V", logo: "logos/pretoria.webp", say: "Pretoria V",
      tag: "NWF Originals",
      title: "Pretoria V",
      text: "[À VALIDER] Dans 40 000 ans, nous sommes des reliques. Ils nous parlent, à nous, dans le passé. Il y a des choses qu'on ne comprend pas, et c'est voulu.",
      invite: "They are not like you. We are them.",
      cta: "Entrer dans Pretoria V", url: FRAMER,
      photo: S.img + "univers.jpg" },
    { id: "new-toys-robotics", code: "NTR", label: "NEW TOYS ROBOTICS", logo: "logos/ntr.webp", wide: true, say: "New Toys Robotics",
      tag: "Things that shouldn't exist yet",
      title: "New Toys Robotics",
      text: "[À VALIDER] Des interfaces nouvelle génération pour créatifs. Et un compagnon, en accès privé pour l'instant.",
      invite: "Things that shouldn't exist yet.",
      cta: "Voir les interfaces", url: null,
      photo: "img/ntr.jpg" },
    { id: "black-tintin-world", code: "BTW", label: "BLACK TINTIN WORLD", logo: "logos/btw.webp", say: "le Bureau des Archives",
      tag: "Bureau des Archives",
      title: "Black Tintin World",
      text: "[À VALIDER] Black Tintin World, c'est Sam. Des années de créations restées dans les tiroirs. Les archives s'ouvrent.",
      invite: "Bureau des Archives.",
      cta: "Ouvrir le dossier", url: null,
      video: "media/btw.mp4", photo: "media/btw.jpg", tr: "T7" }       /* une vidéo à la place de la photo ; photo = image d'attente */
  ];

  /* ---------- TRANSITIONS ----------
     src vide = cadre transparent « TRANSITION » (emplacement). Dès qu'une vidéo est prête :
     src: "tr/T5.mp4" (16:9) et srcTall: "tr/T5-9x16.mp4" (téléphone). Elle joue à la place du cadre. */
  S.transitions = {
    show: true,                                                   /* false : aucun cadre, passages directs */
    T3: { name: "Œil → Cockpit", dur: "5 s", src: null, srcTall: null },
    T4: { name: "Le fauteuil", dur: "4 s", src: null, srcTall: null },
    T5: { name: "Logo → Univers", dur: "3 s", src: null, srcTall: null },
    T6: { name: "Retour au cockpit", dur: "2 à 3 s", src: null, srcTall: null },
    T7: { name: "Bureau des Archives", dur: "4 s", src: null, srcTall: null }
  };

  S.v2 = {
    questions: "Questions",
    eyeTip: "Une question ? Demande à l'Œil.",
    back: "RETOUR AU COCKPIT",
    prev: "Univers précédent", next: "Univers suivant",
    worlds: "Univers",
    soon: "LIEN À BRANCHER — BIENTÔT EN LIGNE",
    photoTodo: "PHOTO À FOURNIR",
    logoTodo: "LOGO À FOURNIR",
    transition: "TRANSITION", slot: "EMPLACEMENT VIDÉO", skip: "TOUCHE POUR PASSER",
    site: "Le site Studio Visions",
    frOnly: "Cette partie du site est encore en français."
  };

  /* ---- textes du poste revus pour les six univers (français) ---- */
  S.deck.keys = "← → OU MOLETTE : PILOTER · ENTRÉE : OUVRIR · / : MENU · N : VISION · M : SON";
  S.deck.coach.touch[2] = ["Ouvre", "touche le logo"];
  S.deck.menu.caps = "Pages du studio";
  S.footer.sign = ".future.now";          /* signature du pied de page Studio Visions */
  S.deck.vision.modes = { std: "Claire", nv: "Nuit" };
  S.deck.vision.toast = { std: "VISION CLAIRE", nv: "VISION NOCTURNE" };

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
        soon: "LINK TO CONNECT — ONLINE SOON", photoTodo: "PHOTO TO COME", logoTodo: "LOGO TO COME",
        skip: "TAP TO SKIP", site: "The Studio Visions site", frOnly: "This part of the site is still in French."
      },
      worlds: [
        { tag: "The creative studio", title: "Create the future. Solve the present.", text: "[À VALIDER] Identity, design, sites, films, campaigns, automation. You come in with an idea, you leave with something that exists.", cta: "Enter the studio", say: "Studio Visions" },
        { tag: "Research and development", text: "[À VALIDER] The lab. We test, we search, we dig into what's coming. What holds up moves on to Studio Visions.", cta: "More about the Guard", say: "Night Watch Forces" },
        { tag: "Clothing and private club", text: "[À VALIDER] A clothing brand and a private club. For fun, and for the nights out.", cta: "Enter the Club", say: "the Bastard Club" },
        { tag: "NWF Originals", text: "[À VALIDER] In 40,000 years, we are relics. They speak to us, here, in the past. Some things can't be understood, and that's on purpose.", cta: "Enter Pretoria V", say: "Pretoria V" },
        { tag: "Things that shouldn't exist yet", text: "[À VALIDER] Next-generation interfaces for creatives. And a companion, private access for now.", cta: "See the interfaces", say: "New Toys Robotics" },
        { tag: "Archives Bureau", text: "[À VALIDER] Black Tintin World is Sam. Years of work kept in drawers. The archives are opening.", invite: "Archives Bureau.", cta: "Open the file", say: "the Archives Bureau" }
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
        soon: "LINK NOG TE KOPPELEN — BINNENKORT ONLINE", photoTodo: "FOTO VOLGT", logoTodo: "LOGO VOLGT",
        skip: "TIK OM OVER TE SLAAN", site: "De site van Studio Visions", frOnly: "Dit deel van de site is nog in het Frans."
      },
      worlds: [
        { tag: "De creatieve studio", title: "De toekomst maken. Het heden oplossen.", text: "[À VALIDER] Identiteit, design, sites, films, campagnes, automatisering. Je komt met een idee, je vertrekt met iets dat bestaat.", cta: "Stap de studio binnen", say: "Studio Visions" },
        { tag: "Onderzoek en ontwikkeling", text: "[À VALIDER] Het lab. We testen, we zoeken, we graven in wat eraan komt. Wat standhoudt, gaat daarna naar Studio Visions.", cta: "Meer over de Garde", say: "Night Watch Forces" },
        { tag: "Kleding en privéclub", text: "[À VALIDER] Een kledingmerk en een privéclub. Voor de fun, en voor de avonden.", cta: "Stap de Club binnen", say: "de Bastard Club" },
        { tag: "NWF Originals", text: "[À VALIDER] Over 40.000 jaar zijn wij relikwieën. Ze spreken tot ons, hier, in het verleden. Sommige dingen begrijp je niet, en dat is de bedoeling.", cta: "Stap Pretoria V binnen", say: "Pretoria V" },
        { tag: "Things that shouldn't exist yet", text: "[À VALIDER] Interfaces van de nieuwe generatie voor creatieven. En een compagnon, voorlopig met privétoegang.", cta: "Bekijk de interfaces", say: "New Toys Robotics" },
        { tag: "Bureau van de Archieven", text: "[À VALIDER] Black Tintin World, dat is Sam. Jaren aan werk dat in de lade bleef. De archieven gaan open.", invite: "Bureau van de Archieven.", cta: "Open het dossier", say: "het Bureau van de Archieven" }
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
        soon: "ENLACE POR CONECTAR — PRONTO EN LÍNEA", photoTodo: "FOTO PENDIENTE", logoTodo: "LOGO PENDIENTE",
        skip: "TOCA PARA SALTAR", site: "El sitio de Studio Visions", frOnly: "Esta parte del sitio sigue en francés."
      },
      worlds: [
        { tag: "El estudio creativo", title: "Crear el futuro. Resolver el presente.", text: "[À VALIDER] Identidad, diseño, sitios, películas, campañas, automatización. Llegas con una idea, te vas con algo que existe.", cta: "Entrar en el estudio", say: "Studio Visions" },
        { tag: "Investigación y desarrollo", text: "[À VALIDER] El laboratorio. Probamos, buscamos, profundizamos en lo que viene. Lo que aguanta pasa después a Studio Visions.", cta: "Saber más sobre la Guardia", say: "Night Watch Forces" },
        { tag: "Ropa y club privado", text: "[À VALIDER] Una marca de ropa y un club privado. Por diversión, y por las noches.", cta: "Entrar en el Club", say: "el Bastard Club" },
        { tag: "NWF Originals", text: "[À VALIDER] Dentro de 40 000 años, somos reliquias. Nos hablan a nosotros, aquí, en el pasado. Hay cosas que no se entienden, y es a propósito.", cta: "Entrar en Pretoria V", say: "Pretoria V" },
        { tag: "Things that shouldn't exist yet", text: "[À VALIDER] Interfaces de nueva generación para creativos. Y un compañero, de momento con acceso privado.", cta: "Ver las interfaces", say: "New Toys Robotics" },
        { tag: "Oficina de Archivos", text: "[À VALIDER] Black Tintin World es Sam. Años de creaciones guardadas en cajones. Los archivos se abren.", invite: "Oficina de Archivos.", cta: "Abrir el expediente", say: "la Oficina de Archivos" }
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
