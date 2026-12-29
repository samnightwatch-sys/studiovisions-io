# Hébergement de studiovisions.io

Version 1.0.0, 29 décembre 2026.

- **Site** : Cloudflare Pages, projet `studio-visions` (offre gratuite), depuis le 28.12.2026.
- **DNS** : Cloudflare. Le nom de domaine et les mails restent chez Hostinger.
- **Source** : ce dépôt, branche `main`.
- **cockpit.studiovisions.io** : autre site, toujours sur GitHub Pages.

## Mettre à jour le site

Envoyer une modification sur GitHub ne suffit plus. Après le `git push` :

    ./deploy.sh --publish

Le script prend la dernière version de `main` sur GitHub, la contrôle et la met en ligne.
Sans `--publish`, il prépare seulement le dossier `dist/`.
Première fois sur un ordinateur : `npx wrangler login`, dans le navigateur.

Ne sont jamais publiés : `favori/`, `woodup/`, `woodup-test/`, `dossier-video/` (maquettes de clients).
L'ancienne adresse `/Christmas-game/` est gérée par une redirection dans `_redirects`. Son dossier a été retiré du dépôt
le 29.12.2026 : sur un Mac, il se confondait avec `christmas-game/` et pouvait écraser le jeu.

## Revenir en arrière

**Une mise à jour pose problème** : tableau de bord Cloudflare, Workers & Pages, `studio-visions`,
Deployments, choisir la version précédente, puis « Rollback to this deployment ».

**Le DNS ou les mails posent problème** : chez Hostinger, remettre les anciens serveurs DNS
`nova.dns-parking.com` et `cosmos.dns-parking.com`. Le site repasse alors sur GitHub Pages :
cela ne marche que si GitHub Pages est encore actif sur ce dépôt.

## Zone DNS actuelle (Cloudflare)

Serveurs : `irma.ns.cloudflare.com`, `langston.ns.cloudflare.com`. Tout est en « DNS only ».
Ne pas activer Email Routing : il remplacerait les MX de Hostinger.

| Type | Nom | Valeur | TTL |
|---|---|---|---|
| CNAME | `@` | studio-visions.pages.dev | 300 |
| CNAME | `www` | studio-visions.pages.dev | 300 |
| CNAME | `cockpit` | samnightwatch-sys.github.io | 300 |
| MX | `@` | 5 mx1.hostinger.com | 14400 |
| MX | `@` | 10 mx2.hostinger.com | 14400 |
| TXT | `@` | v=spf1 include:_spf.mail.hostinger.com ~all | 3600 |
| TXT | `_dmarc` | v=DMARC1; p=none | 3600 |
| CNAME | `hostingermail-a._domainkey` | hostingermail-a.dkim.mail.hostinger.com | 300 |
| CNAME | `hostingermail-b._domainkey` | hostingermail-b.dkim.mail.hostinger.com | 300 |
| CNAME | `hostingermail-c._domainkey` | hostingermail-c.dkim.mail.hostinger.com | 300 |
| CNAME | `autodiscover` | autodiscover.mail.hostinger.com | 300 |
| CNAME | `autoconfig` | autoconfig.mail.hostinger.com | 300 |

## Ancienne zone (Hostinger, relue le 28.12.2026)

Mêmes enregistrements mail et `cockpit`. Différences :

| Type | Nom | Valeur | TTL |
|---|---|---|---|
| A | `@` | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 | 300 |
| AAAA | `@` | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 | 300 |
| CNAME | `www` | samnightwatch-sys.github.io (était studiovisions.io le 25.12) | 300 |

DNSSEC était inactif.
