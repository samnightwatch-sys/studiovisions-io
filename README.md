# studiovisions.io

Le code complet du site de Studio Visions : pages, images, vidéos, sons, textes en cinq langues.
Guide mis à jour le 29.12.2026 (cockpit v10.6.0).

- **Site en ligne** : https://studiovisions.io
- **Contact** : Sam, sam@studiovisions.io
- *English summary at the bottom.*

## Commencer

HTML, CSS et JavaScript sans framework. Aucune installation, aucune compilation : tout éditeur convient (VS Code, Cursor, WebStorm, Codex, Claude Code…).

    git clone https://github.com/samnightwatch-sys/studiovisions-io.git
    cd studiovisions-io
    python3 -m http.server 8000

Puis ouvrir http://localhost:8000. Passer par ce petit serveur : ouvrir les fichiers d'un double-clic ne suffit pas.

Pour lire le code dans le navigateur, sans rien installer : https://github.dev/samnightwatch-sys/studiovisions-io

## Où est quoi

| Adresse | Rôle | Fichiers à modifier |
|---|---|---|
| `/` | Entrée : film, langue, mail, une phrase | `index.html` |
| `/projets/` | Les projets, une scène par projet | `projets/_source/` (voir plus bas), `projets/page.css`, `page.js`, `oeil.js` |
| `/v2/` | Le cockpit 3D et les sept pages du studio | `v2/js/`, `v2/css/` |
| `/night-watch-forces/` | Night Watch Forces | `night-watch-forces/index.html` |
| `/bastard-club/` | Bastard Club | `bastard-club/index.html` |
| `/new-toys-robotics/` | New Toys Robotics, sur invitation | `new-toys-robotics/index.html` |
| `/pretoria-v/`, `/archives/` | Pages d'attente | `index.html` de chaque dossier |
| `/christmas-game/` | Steel Vision Fight, le jeu | `index.html` (français), `en/index.html` (anglais), `textes.txt` |
| `/eye/` | Adresse courte vers l'accueil | `eye/index.html` |

`js/garde.js`, à la racine, freine la copie des images sur toutes les pages : clic droit, glisser, appui long, impression, et un rideau noir dès Cmd + Maj (ou Windows + Maj). À charger dans toute nouvelle page. Il ne remplace pas la règle de base : ne jamais publier un original en haute définition.

`js/langue.js`, à la racine, fait suivre la langue du visiteur sur Night Watch Forces, Bastard Club, New Toys Robotics, Pretoria V et les archives.

**Dossiers à laisser** : `oeil/`, `oeil-v12/`, `cockpit-v8.html`, `css/`, `img/`, `media/` et le reste de `js/` servent aux anciennes versions. `new-toys-robotics-test/` est un essai. `favori/`, `woodup/`, `woodup-test/` et `dossier-video/` sont des maquettes, jamais mises en ligne.

### Le cockpit (`v2/`)

Les scripts se chargent dans l'ordre écrit dans `v2/index.html`, et l'ordre compte.

| Fichier | Contenu |
|---|---|
| `js/content.js` | Textes de base, en français |
| `js/worlds.js` | Les six univers : logos, photos, liens, traductions principales |
| `perso/contenu.js` | Clients, photos et radio. Fabriqué par `outils/site.py` depuis les dossiers de Sam : ne pas modifier à la main |
| `js/v10.js` | Textes revus et réglages, plus le numéro de version |
| `js/i18n.js` | Dictionnaire des langues. Fabriqué : ne pas modifier à la main |
| `js/vol.js` | Le vol en 3D entre les logos (WebGL 2) |
| `js/fx.js`, `radio.js`, `voice.js`, `adn.js` | Effets et sons, radio, voix, écran d'accueil |
| `js/app.js` | Les écrans et la navigation |
| `css/os7.css` | L'apparence actuelle. Chargée en dernier, elle l'emporte sur les autres |

À chaque changement : augmenter les `?v=10.6.0` dans `v2/index.html` et `S.version` dans `js/v10.js`, puis ajouter une ligne dans `v2/CHANGELOG.md`. Sans cela, les visiteurs gardent l'ancienne version en mémoire.

## Fichiers fabriqués : modifier la source, puis relancer

| Pour changer | Modifier | Puis lancer |
|---|---|---|
| La page des projets, toutes langues | `projets/_source/gabarit.html` (structure), `projets/_source/build.py` (textes) | `python3 projets/_source/build.py` |
| Une traduction du cockpit | `v2/outils/langues.txt` | `python3 v2/outils/langues.py` |
| Les textes du jeu en nl, es, ja | `christmas-game/textes.txt` | `python3 christmas-game/langues.py` |

Modifier directement `projets/index.html`, `v2/js/i18n.js` ou `christmas-game/nl/` ne sert à rien : le script suivant les écrase.

## Les langues

Français, néerlandais, anglais, espagnol, japonais, sur toutes les pages. La langue vient de l'adresse (`?lang=ja`), sinon du choix gardé sur l'appareil (`sv_lang`), sinon du navigateur.
Tout nouveau texte doit exister dans les cinq langues. Un texte français du cockpit sans ligne dans `langues.txt` reste en français partout.

## Proposer une modification

    git checkout -b ma-modification
    git add -A
    git commit -m "Ce qui change"
    git push -u origin ma-modification

Ouvrir ensuite une « pull request » sur GitHub. Il faut être invité sur le dépôt pour envoyer sa branche ; sinon, passer par un « fork ».
Avant de commencer : `git pull`. Plusieurs personnes et outils travaillent sur ce dépôt.

## Mettre en ligne

**Envoyer sur GitHub ne met pas le site à jour.** Une fois la modification dans `main`, et avec l'accord de Sam :

    ./deploy.sh             # prépare et contrôle, sans rien publier
    ./deploy.sh --publish   # met en ligne (accès Cloudflare et Node.js nécessaires)

Le script prend toujours la dernière version de `main` sur GitHub, jamais les fichiers locaux. Hébergement, DNS et retour en arrière : [HEBERGEMENT.md](HEBERGEMENT.md).

## À vérifier avant de publier

- Ordinateur (1440 × 860), téléphone (390 × 844) et écran très large (3840 × 1080, celui de Sam).
- Les cinq langues : rien de coupé, rien qui se chevauche.
- Le cockpit avec et sans 3D, le son coupé et allumé.

## Règles du site

- **Typographie** : Instrument Sans sur l'accueil et les projets. Dans le cockpit, SV Display pour les titres, JetBrains Mono pour les données, Instrument Sans pour le texte.
- **Couleurs** : noir et blanc. Orange `#ff7a3d` comme accent dans le cockpit seulement.
- « Studio Visions® » est le seul mot en très grand sur l'accueil et les projets.
- The New Toys One n'est montré que sur invitation : ne pas ajouter d'image de la créature.
- Pas de lien vers l'ancien site Framer.
- La radio ne passe que les morceaux originaux du dossier `v2/radio/` (et, plus tard, ceux que Sam ajoute dans `v2/perso/radio/`).

## Ce qui n'est pas encore branché

- La fiche d'enrôlement de Night Watch Forces (`ENDPOINT` vide dans `night-watch-forces/index.html`).
- Les deux formulaires de Bastard Club.
- L'envoi direct depuis l'accueil (`ENVOI` vide dans `index.html`) et depuis le cockpit : le message s'ouvre dans le mail du visiteur.

## Droits

Images, vidéos, sons, polices, logos et textes : réservés à ce site. Ne pas les réutiliser ailleurs. Certains sons peuvent venir d'une licence Artlist.
Ne jamais mettre de mot de passe ni de clé d'accès dans ce dépôt : il est public.

---

## English summary

Plain HTML, CSS and JavaScript: no framework, no build step, any editor works. Clone, run `python3 -m http.server 8000`, open http://localhost:8000.

- `v2/` is the 3D cockpit, `projets/` the projects page, `index.html` the entrance. Every other page has its own folder.
- Generated files, edit the source instead: `projets/_source/` then `build.py`; `v2/outils/langues.txt` then `langues.py`; `christmas-game/textes.txt` then `langues.py`.
- Every text exists in five languages: fr, nl, en, es, ja.
- Work on a branch and open a pull request. Pushing does **not** publish: once merged into `main`, and with Sam's approval, run `./deploy.sh --publish`.
- All media, logos and texts are reserved for this site.
