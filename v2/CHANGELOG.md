# Cockpit Studio Visions v2 (copie de test, /v2/)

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
