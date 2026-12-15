# Newsletter NOON Tech (Worker `noon-newsletter`)

Formulaire « La newsletter NOON Tech » de l'accueil et de la page KUKU (`assets/newsletter.js`) → `POST https://noon-newsletter.noontech-hola.workers.dev/subscribe`.

- Stockage : Workers KV `noon-newsletter` (`3c25a15d834749d3a946eb99bc8d81b1`), une clé par adresse `sub:<email en minuscules>`, valeur JSON `{email, lang, source, consent, at, country}`.
- Contrôles : adresse valide, case de consentement cochée (`consent-2026-12-15`), champ piège anti-robot `website`, doublons ignorés, CORS limité au site.
- Confidentialité : section « Newsletter » de `privacy/` (6 langues).
- Déployer : `CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=8573057bf6c177acc9704e714a2d7908 npx wrangler@4 deploy` depuis ce dossier.
- Lister les inscrits : tableau de bord Cloudflare › Storage & Databases › Workers KV › `noon-newsletter`, ou `GET /accounts/<compte>/storage/kv/namespaces/<espace>/keys?prefix=sub:`.
- Désinscrire : supprimer la clé `sub:<email>`.
- Envoi : **Brevo**, avec double confirmation. À chaque inscription, le Worker demande à Brevo d'envoyer l'e-mail de confirmation (`/v3/contacts/doubleOptinConfirmation`). Le contact n'entre dans la liste qu'après son clic, puis arrive sur `newsletter/` (« C'est fait ! », 6 langues). Attributs Brevo : `LANG`, `SOURCE`. KV garde une copie (`brevo`: `off` | `doi_sent` | `error` ; une inscription en `error` peut être retentée).
- Configuration : secret `BREVO_API_KEY`, à poser par David (tableau de bord Cloudflare › Workers › noon-newsletter › Settings › Variables and Secrets, type Secret) ; variables `BREVO_LIST_ID` et `BREVO_DOI_TEMPLATE_ID` dans `wrangler.toml`. Sans ces trois réglages, le Worker ne fait que remplir KV.
