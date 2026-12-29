# Cockpit Studio Visions v2 (copie de test, /v2/)

## Garde des images v1.0.0 — 29.12.2026
- Tout le site : clic droit, glisser et appui long bloqués sur les images ; rideau noir quand on lance une capture (js/garde.js). Demande de Sam, d'après l'écran noir de Netflix.

## v10.6.0 — 29.12.2026
- Au clic sur un logo, une transition vidéo (2,5 s) : les éclats s'assemblent, puis la page de l'univers s'ouvre. Un clic pendant la vidéo la passe.

## v10.5.1 — 27.12.2026
- Arsenal en japonais : les mots longs restent dans leur case.

## v10.5.0 — 27.12.2026
Une seule langue du début à la fin, et le japonais (demande de Sam).
- La langue choisie à l'entrée tient sur toutes les pages : projets, cockpit (les sept pages du studio étaient restées en français), Night Watch Forces, Bastard Club, New Toys Robotics, Pretoria V, archives, jeu de Noël.
- Cinq langues partout : français, néerlandais, anglais, espagnol, japonais.
- Les traductions du cockpit sont dans v2/outils/langues.txt (une ligne par phrase), puis « python3 v2/outils/langues.py ». Celles du jeu : christmas-game/textes.txt et langues.py.
- js/langue.js (à la racine) : la langue suit le visiteur d'une page à l'autre. La voix et les ordres parlés suivent aussi.
- En japonais : polices de l'appareil, retours à la ligne entre les groupes de mots, petits mots du décor en anglais. Jeu : textes japonais et ñ dessinés pendant les combats.
- Corrigé au passage : le bouton du son recouvrait « Contact », « Menu » et, au téléphone, les flèches des pages d'univers.

## v10.4.0 — 27.12.2026
- Pretoria V : les sept images étirées sont remplacées par les plans choisis par Sam, repris dans les originaux 1080p. Une grande image derrière, sur trois vues à faire glisser ; puis, en descendant, sept plans plein écran qui se recouvrent, la phrase « 40 000 ans se sont écoulés. » et un rappel du teaser à la fin.
- Dix boucles dans media/pretoria/ (ordinateur, téléphone, image d'attente). Seul le plan à l'écran joue ; le suivant se charge juste avant.
- La page se règle dans js/worlds.js (film : hero, suite). Le dossier « 2 Univers / Pretoria V » du Mac ne la change plus.
- Écrans 21:9 et 32:9 : les plans gardent leur hauteur, les bords se fondent dans le noir.
- Logos des six pages d'univers plus grands, sur ordinateur et téléphone.

## v10.3.1 — 27.12.2026
- Écrans très larges (32:9, comme celui de Sam) : cockpit à ses proportions au milieu, vitre plus haute, logos plus grands ; pages agrandies.
- Les visuels des opérations se chargent pendant le vol.

## v10.3.0 — 27.12.2026
L'interface de Tactical OS (v7) revient sur les pages du cockpit, avec les textes d'aujourd'hui (demande de Sam).
- Trois colonnes : missions à gauche avec le japonais, contenu, radar et télémétrie à droite ; bandeau et touches en bas.
- Radar : un point par opération ; au survol d'une opération, son nom s'allume sur le radar.
- Typographie : SV Display (titres étroits, capitales) et JetBrains Mono (données). Instrument Sans reste pour le texte courant et le nom.
- Équerres, barres de liaison, voyants ; l'orange signal remplace le fluo et le blanc froid.
- Menu du cockpit : mêmes typos, japonais sous chaque entrée, survol en blanc plein.
- Le décor, le vol et les textes ne changent pas. Tout est dans css/os7.css.

## v10.2.1 — 26.12.2026
- Sans 3D : la rangée de logos reste au-dessus des boutons de vol.
- L’aide ne couvre plus ni le logo, ni les boutons de vol ; ENTRER reste visible au téléphone.
- Bandeau du haut : plus de voile gris sur certains appareils.

## v10.2.0 — 26.12.2026
- On vole de nouveau, en vraie 3D (js/vol.js, WebGL 2). Arrivée de loin sur les six logos en escadrille, puis ils se séparent ; gauche et droite font virer, accélérer et passer au ras du logo quitté ; « Entrer » fonce dedans.
- Le décor est le cockpit de Sam (sa vidéo Midjourney : bruit enlevé, agrandi quatre fois, vitre découpée). Menu dans les écrans du tableau, cible et bouton « Entrer » dans l'écran du milieu.
- Deux boutons de vol toujours visibles, avec le nom de la destination.
- Planète, atmosphère et étoiles calculées ; plus de terrain en points dans le cockpit.
- Sans WebGL : la rangée de logos à plat. Mouvement réduit : pas de vol, on passe d'un logo à l'autre.

## v10.1.1 — 25.12.2026
- Couper le son ou la radio vaut pour la visite en cours. À la visite suivante, le son repart à l'arrivée.

## v10.1.0 — 25.12.2026
- Les six logos chromés sont tous affichés dès l'arrivée, plus grands, en une rangée centrée (deux rangées de trois sur téléphone). Celui qu'on vise grandit sur place.
- Les flèches encadrent le bouton « Entrer ». L'horizon descend, vitesse et altitude ne sont plus coupées.
- Son : il part à l'arrivée quand le navigateur l'accepte (visiteur qui vient d'une autre page du site) ; sinon, au premier geste. Pareil sur /night-watch-forces/.

## v10.0.0 — 25.12.2026
- Les mots « Poste de pilotage » retirés de l'écran, des titres et des messages.
- Serment : une conversation avec la Nightwatch, en quatre langues, avec une musique qui monte. Le nom se signe, le sceau se tient.
- 夜警 un peu plus gros au démarrage et dans le serment.
- Tableau de bord rendu en 3D (outils/tableau-de-bord.py), menu revenu dessus. Le fauteuil dessiné est retiré.
- Page Studio Visions : une phrase par ligne, signature « Further. Future. Now. ».
- Opérations : tout vient de perso/, fabriqué depuis les dossiers de Sam (outils/site.py). Un dossier par client.
- Terrain : carte à déplacer et à zoomer, sept zones, quarante missions.
- Protocole : quatre étapes, huit métiers, ce qui est déjà fait. Plus de comparaison.
- Renseignement devient Métier : le graphisme d'abord, l'IA en dernier.
- Liaison : deuxième ligne, comptabilité et management ; onde fluo à la place de l'ancienne animation.
- Radio Nightwatch Forces : quatre morceaux originaux (outils/radio-composition.py). Touche R : morceau suivant.
- Sons variés (media/sfx2.mp3), ronronnement du vaisseau baissé.

## v9.4.0 — 25.12.2026
- Briefing, références (demande de Sam) : Raskin, DIM Toiture et Ponomarov retirés ; Wood-up House gardé ; Land Rover, Fuse, Sushi World, Dealer d'Iode et Rêve Bivouac ajoutés.
- Briefing, texte : « Plus de vingt ans de création » à la place de « Quarante ans » ; New Toys Robotics et Bastard Club ajoutés aux unités.
- Opérations : trois dossiers ajoutés (Sushi World, Dealer d'Iode, Rêve Bivouac), images prises dans les archives de Sam. Ils passent aussi dans les visuels qui traversent le pare-brise.
- Pretoria V : pas encore ouvert. Le bouton mène au teaser YouTube (chaîne Nightwatch Forces), un petit lien mène au contact. Plus de lien vers Framer.
- Blacktintin World : fermé, « Opening soon ». /archives/ devient une page d'attente.
- Visuels en vol : ordre tiré au sort à chaque visite. Les anciennes images restent en attendant.

## v9.3.2 — 22.12.2026
- Les textes du studio ne parlent plus de restaurant, ils parlent de print pour tout le monde (demande de Sam). Renseignement : l'article « Le menu est ta première publicité » devient « Le print est ta première publicité », réécrit ; titre du cinégraphisme, exemples des deux autres articles et de la FAQ. Arsenal (Design & print), Terrains (zone E), comparatif du Protocole.
- Renseignement : plus de tiret orphelin après la catégorie quand la date n'est pas encore remplie.
- Non touché : la grille chiffrée de l'Oracle (catalogue.js, en pause, invisible) garde ses deux briques « menu ».

## v9.3.1 — 22.12.2026
- L'Œil ouvre maintenant la page Studio Visions (flèche posée par Sam sur le plan du site, confirmée le 22.12). Le cockpit reste à un clic : « Retour au cockpit ».
- L'aide en trois gestes et le mot d'accueil du copilote se montrent à la première vue du poste, même quand on y arrive depuis une page.
- Plan de passage T3 renommé « Œil → Studio Visions » : il se place à l'arrivée sur la page (cadre visible avec ?tr=1).

## v9.3.0 — 22.12.2026
- Nouvel ordre d'ouverture, posé par Sam sur le plan du site : 1 la porte, 2 l'accueil, 3 le démarrage, 4 le générique, 5 le cockpit.
- La porte (« Press start ») règle le son et ouvre l'accueil, où l'on choisit la langue. Le démarrage Night Watch Forces et le blason jouent ensuite, une fois par visite, quand on lance la partie ; puis le cockpit. Passer le démarrage ou le générique mène droit au cockpit.

## v9.2.3 — 22.12.2026
- Le nom s'écrit Blacktintin, en un mot : BLACKTINTIN WORLD dans le cockpit, sur la page de l'univers et dans les quatre langues (correction posée par Sam sur le plan du site).

## v9.2.2 — 22.12.2026
- Accueil : le choix de la langue devient un menu déroulant, en plus grand. Le bouton montre la langue en cours ; la liste donne les quatre langues en toutes lettres. Souris, doigt et clavier (flèches, Entrée, Échap).

## v9.2.1 — 22.12.2026
- Le cockpit est maintenant sur le parcours public : studiovisions.io ouvre l'Œil, qui ouvre le cockpit dans la langue choisie.
- Cadres « TRANSITION » vides masqués pour le public (T3 à T7). Pour les revoir : ajouter ?tr=1 à l'adresse.
- Titre de l'onglet sans la mention « test » ; numéro de version affiché : v9.2.1.
- Adresse de l'Œil dans les réglages : la racine du site (S.eye.url).

## v9.2.0 — 22.12.2026
- Liens branchés. Chaque univers mène à une adresse studiovisions.io/quelque-chose :
  Night Watch Forces → /night-watch-forces/ (le seuil : film, serment, fiche d'enrôlement), Bastard Club → /bastard-club/, New Toys Robotics → /new-toys-robotics/ (page d'attente), Pretoria V → /pretoria-v/ (adresse courte vers le site Framer, page Pretoria), Black Tintin World → /archives/ (adresse courte vers les archives, sur Framer pour l'instant). Studio Visions ouvre toujours les pages du studio.
- Les pages installées renvoient au cockpit (lien de retour) et se relient entre elles (les productions de la page Night Watch Forces). La langue choisie suit le visiteur (?lang=).
- Plusieurs photos par univers : la série défile seule, le visiteur la parcourt avec les numéros, les flèches haut et bas, un clic sur la photo ou en glissant au doigt. Une affiche ou une image carrée est montrée entière.
- Autres liens sous le bouton d'entrée (Instagram pour Bastard Club ; emplacements prêts pour YouTube et la levée de fonds).
- Générique : le blason Studio Visions arrive de très près et recule dans les étoiles, après « Night Watch Forces présente » et avant le menu. Un clic ou Échap : on passe.
- L'Œil sort du site (réglage S.eye.on dans js/worlds.js pour le remettre). Son adresse pour Instagram : /eye/. Les entrées « Questions » deviennent « Contact » (page Liaison) ; trois textes du studio qui citaient l'Œil sont réécrits.
- L'entrée « Player 1 / site perso » quitte le menu : le site Framer devient celui de Pretoria V.
- Choix de la langue à l'accueil (FR, NL, EN, ES) et dans le menu.
- Les balises jaunes [À VALIDER] ne s'affichent plus (S.draft = true dans js/worlds.js pour les revoir). Bouton sans destination : marqué « bientôt ».

## v9.1.0 — 22.12.2026
- New Toys Robotics : logo NTR métal en place (cockpit et page de l'univers), photo du robot en fond.
- Bastard Club : photo en fond ; devise corrigée « The Bastards Never Die », écrite en texte Helvetica sous le logo.
- Black Tintin World : vidéo en fond de page (22 s, muette, en boucle, 1280 px, 2 Mo), image d'attente pendant le chargement ; image fixe si l'appareil demande moins d'animations.
- Night Watch Forces et Pretoria V : le bouton d'entrée ouvre le site Framer (le lien « site perso » déjà en place), dans un nouvel onglet.
- Studio Visions : signature « .future.now » en 38 px, au pied de la page de l'univers et dans le pied de page des sept pages du studio.
- Pages d'univers sur ordinateur : l'image occupe la droite et se fond dans le noir côté texte.
- Téléphone : logos larges (Bastard Club, NTR) réduits pour laisser les boutons à l'écran.
- Transitions : cadres « TRANSITION » inchangés, en attente des vidéos.

## v9.0.0 — 22.12.2026
- Le cockpit navigue entre six univers, chacun porté par son logo métal : Studio Visions, Night Watch Forces, Bastard Club, Pretoria V, New Toys Robotics (logo à fournir), Black Tintin World (Bureau des Archives).
- Retirés du cockpit : le bandeau du bas (Nav - Caps, Cap sélectionné, Copilote - Oracle), les sept entrées Briefing à Liaison, les visions Thermique et Rouge. Restent Claire et Nuit.
- Les sept pages (Briefing, Arsenal, Opérations, Terrains, Protocole, Renseignement, Liaison) deviennent le site Studio Visions, ouvert depuis l'univers Studio Visions.
- Chaque logo ouvre une page de présentation : grande photo, texte, invitation, bouton d'entrée. Photos provisoires ou emplacements « photo à fournir ». Textes marqués [À VALIDER].
- Fauteuil du pilote en bas d'écran (silhouette provisoire, remplaçable par une image maître : S.seat.img dans js/worlds.js).
- L'Œil remplace l'Oracle chiffré : bouton flottant toujours visible, entrée « Questions » du menu, accès direct sans refaire l'entrée. Plus aucun prix affiché ; textes Protocole, Renseignement et Liaison ajustés.
- Cadres transparents « TRANSITION » aux emplacements T3 à T7 (T1 et T2 côté Œil). Une vidéo se branche dans js/worlds.js (S.transitions).
- Langue choisie auprès de l'Œil (français, anglais, néerlandais, espagnol) appliquée à l'accueil, au cockpit et aux pages d'univers. Les sept pages du studio restent en français pour l'instant.
- Téléphone et ordinateur : glisser, flèches, molette, inclinaison, touches 1 à 6.
