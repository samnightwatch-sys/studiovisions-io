#!/usr/bin/env bash
# Met en ligne studiovisions.io sur Cloudflare Pages. Voir HEBERGEMENT.md.
#   ./deploy.sh            construit dist/ sans rien publier
#   ./deploy.sh --publish  construit dist/ puis met en ligne
# La source est toujours la dernière version de GitHub (origin/main), jamais la
# copie de travail : sur un disque Mac, Christmas-game/ et christmas-game/ se
# confondent et le jeu serait écrasé par une redirection vers lui-même.
set -euo pipefail
cd "$(dirname "$0")"

OUT="dist"
PROJECT="studio-visions"
REF="origin/main"
# Maquettes de clients, fichiers propres à GitHub Pages, outils d'hébergement.
EXCLUDE_RE='^(CNAME$|\.nojekyll$|\.gitignore$|deploy\.sh$|HEBERGEMENT\.md$|README\.md$|favori/|woodup/|woodup-test/|dossier-video/|Christmas-game/)'

git fetch --quiet origin main
echo "Version : $(git log -1 --format='%h %s' "$REF")"

rm -rf "$OUT"
mkdir -p "$OUT"
git ls-tree -r -z --name-only "$REF" | while IFS= read -r -d '' f; do
  if [[ "$f" =~ $EXCLUDE_RE ]]; then continue; fi
  mkdir -p "$OUT/$(dirname "$f")"
  git show "$REF:$f" > "$OUT/$f"
done

# Contrôles : on s'arrête avant de publier si quelque chose manque.
for f in index.html 404.html _redirects christmas-game/index.html; do
  [[ -s "$OUT/$f" ]] || { echo "ERREUR : $f absent" >&2; exit 1; }
done
if [[ $(wc -c < "$OUT/christmas-game/index.html") -lt 50000 ]]; then
  echo "ERREUR : le jeu a été remplacé par une redirection" >&2; exit 1
fi
BIG=$(find "$OUT" -type f -size +26214400c -print)
if [[ -n "$BIG" ]]; then
  echo "ERREUR : fichiers de plus de 25 Mio, refusés par Cloudflare :" >&2
  echo "$BIG" >&2; exit 1
fi
echo "dist/ prêt : $(find "$OUT" -type f | wc -l | tr -d ' ') fichiers, $(du -sh "$OUT" | cut -f1 | tr -d ' ')"

if [[ "${1:-}" == "--publish" ]]; then
  npx --yes wrangler pages deploy "$OUT" --project-name "$PROJECT" --branch main \
    --commit-hash "$(git rev-parse "$REF")" --commit-dirty=true
fi
