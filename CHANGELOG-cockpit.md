# Poste de pilotage Studio Visions — journal des versions

## v11.0.0 — 16 décembre 2026 (branche `cockpit-v11-pilotage`, pas encore en ligne)

Base : la v9 (pare-brise de la v8, sons AMUSIA, console Oracle). Le voyage v10 est abandonné ; on n'en garde que le Book.

- **Pare-brise seul** : tout le bas est retiré (caps, cap sélectionné, copilote), ainsi que le menu, la rangée des dossiers et les sept caps.
- **Ce qui passe devant** : les 50 visuels du Book (`js/book.js`), en nuages de points, mélangés.
- **Page d'un visuel** : le visuel en grand, son titre, sa série, ses mots-clés et deux lignes sur ce qu'on a fait (un texte par série, à valider).
- **Reste à l'écran** : le logo, les quatre visions, le contact, l'Oracle.
- **Contact** : une fenêtre simple par-dessus le vol.
- **Écran titre** : « Create · Automate · Guide », « Further. Future. Now. », menu NEW GAME, MISSION ORACLE, CONTACT, SOUND.
- 22 visuels sont en pleine définition ; 28 sont en miniature de 420 px en attendant leurs originaux.

## v9.0.0 — 16 décembre 2026 (branche `cockpit-v9-son`, pas encore en ligne)

### Son
- Deuxième banque de sons `media/sfx2.mp3` : 18 sons AMUSIA (packs Textural et Transition, licence Artlist).
- 15 sons branchés sur l'interface, 3 en réserve. La liste complète s'écoute sur `atelier-son.html`.
- Les bips d'origine restent ; les nouveaux sons se posent par-dessus aux moments clés.

### Vol
- Rangée « DOSSIERS » au bas du pare-brise : tous les dossiers à portée de clic, sans attraper un visuel en vol.
- Les visuels ralentissent quand le pointeur approche et affichent leur nom, toujours droit.
- Plus de visuel trop rapide pour être attrapé. Zone cliquable élargie.
- Au doigt : un premier toucher arrête le visuel et le montre, le second ouvre le dossier.
- Survoler un dossier dans la rangée arrête le visuel correspondant dans le pare-brise.

### Oracle
- Nouvelle console : tout le brief sur un seul écran. Objectif et budget en menus déroulants ; profil, durée et IA en réglages.
- Estimation en direct (phase 01, plan complet, récurrent, nombre de briques), et prix dans le bouton « Composer le plan ».
- Le mode guidé (cinq questions, voix possible) reste accessible par un bouton.
- Bouton « Modifier le brief » depuis le plan, sans tout recommencer.
- Le profil devient facultatif.

### Contenu
- Cap Protocole : la colonne « agence classique » est retirée. On dit ce qu'on fait, on ne compare pas.

## v8.7.2 — 14 décembre 2026
- Version mère, en ligne à la racine de studiovisions.io.
