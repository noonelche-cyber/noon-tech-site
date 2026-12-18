# NOON Tech — site officiel

Site statique sans dépendance, compilation ou pisteur.

URL : https://noonelche-cyber.github.io/noon-tech-site/

## Publication

GitHub Pages : Deploy from a branch, main, /(root). Les modifications sur main sont publiées automatiquement. Ce dépôt contient uniquement le site public.

## Liens permanents pour les apps

Ajouter à l’URL de base :
- about/ : présentation de NOON Tech
- contact/ : contact et support
- apps/joder/, apps/vosotros/, apps/drek/, apps/trampa/ : présentation et téléchargement
- privacy/ : confidentialité du site
- privacy/joder/, privacy/vosotros/, privacy/drek/, privacy/trampa/ : confidentialité de chaque app

Les politiques des apps ne sont pas encore publiées. Compléter ces pages avec les pratiques réelles de chaque application avant de les soumettre aux Stores.

## Ajouter un lien Store

Dans apps.json, remplacer store: null par une URL HTTPS Google Play ou App Store. Le bouton s’affiche automatiquement sur la page permanente de l’app. Mettre également à jour le statut Coming soon dans index.html.

## Modifier le site

- index.html : accueil et cartes
- assets/style.css : présentation responsive
- apps.json : liens de téléchargement
- assets/store.js : affichage des boutons Store
- about/, contact/, privacy/ : pages éditoriales

Les icônes JODER!, VOSOTROS et TRAMPA proviennent des applications NOON Tech. Les marques typographiques NOON Tech et DREK! peuvent être remplacées par leurs futurs assets.

## Intégration Android

Ouvrir les URL HTTPS avec un navigateur ou un Custom Tab. Par exemple : https://noonelche-cyber.github.io/noon-tech-site/about/

## Langues du site

Sélecteur français / espagnol / anglais / italien / néerlandais / allemand sur chaque page. Le français est affiché par défaut. Le paramètre ?lang=fr, ?lang=es, ?lang=en, ?lang=it, ?lang=nl ou ?lang=de conserve le choix dans les liens, sans cookie ni stockage local. Les traductions se trouvent dans assets/i18n.js et assets/i18n-extra.js ; le contenu anglais reste accessible sans JavaScript.

Les compteurs distinguent interface et contenu bilingue : ¡JODER! propose 6 langues d’interface ; DREK! en propose 6 dans son prototype ; VOSOTROS et TRAMPA contiennent le français et l’espagnol. Les langues sont détaillées dans apps.json et sur les pages des applications.

À chaque modification des styles ou traductions, changer leur paramètre de version dans les pages HTML afin d’éviter une ancienne copie en cache.

## Mise à jour ¡JODER! — 14 septembre 2026

La présentation distingue la version Android en test (0.2.0), le portage iOS en préparation et les trois chantiers V3 (exemples/traductions, audio expressif et achat cadeau). Le comparatif réserve recherche en langue utilisateur, masquage, widget filtré, Suivant et ¡TAP! à ¡JODER!+. Les nouvelles chaînes sont traduites dans les six langues dans assets/i18n-extra.js. Aucun lien Store ni prix n’est inventé ; store reste null.


## KUKU — décembre 2026

- apps/kuku/ : présentation, les deux versions (KUKU avec Clara et Bruno, les profs, et Kuku le coucou ; KUKU vierge, sans personnage intégré) et les personnages à télécharger (Pelusa, Yaya, Sancho, Kloetje, David, Bella, Bouchon, Moods ; hors appli depuis décembre 2026). Le bouton « Obtenir » mène à apps/kuku/get/?c=<nom> : page de téléchargement qui passera par un paiement Stripe ; pour l’instant le paiement n’est pas ouvert et aucun fichier .kuku n’est publié sur le site.
- apps/kuku/custom/ : personnage sur mesure (fonctionnement, prix, limites, formulaire). Le formulaire n'envoie rien lui-même : il prépare un e-mail dans la messagerie du client, qui y joint ses photos.
- apps/kuku/bienvenue/ : « Découvrir KUKU », la page que l'app ouvre à la première ouverture (adresse stable du build store : https://noontech.noonselection.com/apps/kuku/bienvenue/) et depuis Packs › Catalogue. Tout vient de apps/kuku/bienvenue/catalogue.json (format noon-kuku-catalogue/1) : quatre familles (dictionnaires, personnages POP!, profs, personnage sur mesure), chaque offre « inclus », « aperçu gratuit », « payant » ou « à venir », jamais de montant (les prix sont dans Stripe seulement). Mettre à jour l'offre = modifier ce fichier, sans nouvel APK. `age` cache une offre au profil enfant (liste et recherche) ; `free.file` pointe vers les fiches gratuites signées (apps/kuku/bienvenue/packs/, construites par noon-kuku tools/bienvenue_packs.py, non versionnées ici) ; `buy` vers la page d'achat. Paramètres repris de l'app : lang, explore, age, pkg (bouton « Continuer dans KUKU », seulement dans l'app Android). Code commun : apps/kuku/bienvenue/kuku-page.js.
- apps/kuku/dico/?d=refranes : page produit d'un dictionnaire (aperçu gratuit + achat du complet). La boutique n'est active que sur l'adresse de recette protégée (kuku-recette.noontech-hola.workers.dev, Stripe Test, noon-kuku server/kuku-shop) ; ailleurs la page affiche « Achat bientôt disponible ».
- conditions/ : conditions générales de vente (français, anglais, espagnol) : vendeuse Nattaly GHOSN (autónoma, NIF et TVA, Crevillent), droit espagnol, prix TVA comprise, livraison immédiate et renonciation au droit de rétractation (case exigée sur la page Stripe par la boutique, TERMS_URL), pas d'arbitrage de consommation. Liens en pied de page des pages d'achat (apps/kuku/dico/, apps/kuku/get/) et de privacy/kuku/.
- privacy/kuku/ : confidentialité de l'app et des commandes (français, anglais, espagnol).
- Traductions des pages KUKU dans assets/i18n-kuku.js (6 langues), chargé avant assets/i18n.js.
- Les fichiers .kuku sont signés par NOON Tech ; l'app refuse un fichier modifié. Pour mettre à jour un personnage, le ré-emballer et le re-signer avec l'outil de signature, puis le déposer comme modèle dans la boutique (noon-kuku, server/kuku-shop) : après paiement Stripe, elle fabrique un fichier au nom de l’acheteur (license.json signé, affiché sous le personnage dans KUKU). Quand la boutique est en ligne, renseigner son adresse (SHOP) dans apps/kuku/get/index.html. KUKU est rangé dans la collection Language.

## Indexation

`python3 scripts/sitemap.py` régénère `sitemap.xml` (toutes les pages `index.html` sauf celles en `noindex`, date du dernier commit, alternatives hreflang reprises des pages) et ajoute une balise canonical aux pages qui n'en ont pas. À relancer après chaque ajout ou modification de page. Seules `apps/kuku/get/` et `apps/kuku/dico/` sont volontairement en `noindex` : ce sont des pages d'achat et de téléchargement pilotées par un paramètre (`?c=`, `?d=`), que la Search Console signale comme « Exclue par la balise noindex ».
