# Poste de pilotage Studio Visions — journal des versions

## v10.0.0 — 16 décembre 2026 (branche `cockpit-v10-voyage`, pas encore en ligne)

### Le voyage (version légère d'Odyssée)
- Le vol devient un voyage dans le Book : les visuels flottent dans l'espace, groupés par série, comme dans Odyssée.
- Trois gestes : glisser pour tourner, molette ou pincement pour avancer, toucher un visuel pour s'en approcher.
- Devant un visuel : sa fiche (série, titre, mots-clés), « Voir en grand », « Un projet comme celui-ci » vers l'Oracle, flèches pour passer au suivant.
- Filtres par série (type de projet) et par couleur. Pilote automatique. Plein écran. Pilotable au doigt.
- Book : 50 visuels retenus dans la sélection « Studio Vision » d'Odyssée (`js/book.js`). 22 sont en place ; 28 attendent leur fichier (voir `book/`).

### Structure
- Il ne reste que le voyage, l'Oracle et le contact. Les sept caps ne sont plus accessibles ; leurs adresses ramènent au voyage.
- Contact : une fenêtre simple (nom, email, demande), plus le mail et le téléphone en direct.
- Menu de l'écran titre : NEW GAME, MISSION ORACLE, CONTACT, SOUND.

### Textes
- Écran titre : « Create · Automate · Guide », « Further. Future. Now. », « Technology for everyone ».
- Signature : « Développé par Studio Visions, by The Night Watch Forces ».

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
