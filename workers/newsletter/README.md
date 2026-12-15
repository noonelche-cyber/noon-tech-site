# Newsletter NOON Tech (Worker `noon-newsletter`)

Formulaire « La newsletter NOON Tech » de l'accueil et de la page KUKU (`assets/newsletter.js`) → `POST https://noon-newsletter.noontech-hola.workers.dev/subscribe`.

- Stockage : Workers KV `noon-newsletter` (`3c25a15d834749d3a946eb99bc8d81b1`), une clé par adresse `sub:<email en minuscules>`, valeur JSON `{email, lang, source, consent, at, country}`.
- Contrôles : adresse valide, case de consentement cochée (`consent-2026-12-15`), champ piège anti-robot `website`, doublons ignorés, CORS limité au site.
- Confidentialité : section « Newsletter » de `privacy/` (6 langues).
- Déployer : `CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=8573057bf6c177acc9704e714a2d7908 npx wrangler@4 deploy` depuis ce dossier.
- Lister les inscrits : tableau de bord Cloudflare › Storage & Databases › Workers KV › `noon-newsletter`, ou `GET /accounts/<compte>/storage/kv/namespaces/<espace>/keys?prefix=sub:`.
- Désinscrire : supprimer la clé `sub:<email>`.
- Pas encore d'envoi : choisir un service d'e-mailing (avec lien de désinscription) au moment du premier envoi.
