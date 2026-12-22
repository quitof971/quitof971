# TODO — Atelier Farrusseng

## À valider par le client — incohérences et vérifications
- **Colle AZ 59** : le titre indique « AZ 59 » (emballage visible : « AZ 59 Flex ») mais le paragraphe Composition du site actuel mentionne « **AP 71 TECH** ». Les deux références n'ont PAS été fusionnées et la composition n'a PAS été reprise sur la fiche AZ 59. À trancher par le client.
- Mortier de réparation : texte de la capture tronqué (suite non lisible) ; usages techniques à vérifier avec la documentation du fabricant.
- Conditionnements : NHL 3.5 ≈ 25 kg et mortier ≈ 25 kg, colle ≈ 25 kg ; CL90 ≈ 23 kg vient du brief (non visible sur la capture) — à confirmer.
- Mentions du fabricant (Fassa Bortolo, d'après les emballages visibles sur les captures) : à confirmer avant affichage, la fiche n'en tire aucune caractéristique technique.
- Mentions légales (`/mentions-legales/`) : données reprises du brief, **à vérifier** ; hébergeur, médiation, données personnelles, CGV à rédiger (Hostinger, e-commerce). Pas de page de CGV ni de politique de confidentialité à ce stade.
- Aucune photo produit : les captures (emballages) n'ont pas été utilisées comme images (consigne) ; fournir les photos originales ou fiches fabricant autorisées. Les fiches affichent « Photo à venir ».
- Ouvrages en pierre : sur instruction du client, **non ajoutés** au catalogue (ni section, ni fiches). Les piliers, escaliers, arcs, etc. restent uniquement listés comme prestations sur la page Nos services.
- Matériaux de récupération : aucune fiche fournie ; catégorie vide en attente.
- Logo : repris de la capture fournie (fond blanc rogné). Fournir le fichier vectoriel/haute définition si disponible. Les couleurs/typographies suivent les captures (noir/blanc, titres serif type Playfair Display) mais les polices web ne sont pas encore embarquées.
- Pas de marbre : aucune mention. Pierre de Castries = matière première principale (indiqué par le client).
- Dimanche : horaire non renseigné.

## Commande en ligne — avant toute ouverture (dans cet ordre)
1. Choisir le prestataire de paiement (non imposé) et développer son adaptateur : session de paiement hébergée + traduction de ses notifications vers `api/payment-webhook.php` ; passer en `payment_mode=live` **seulement après** validation.
2. Fournir : prix TTC, stocks, taux de TVA, montant minimum de livraison, tarifs par département, retrait atelier oui/non, délais, produits volumineux (case « transport à chiffrer »).
3. Rédiger et faire valider CGV, conditions B2B, livraison, retours, rétractation (produits sur mesure), confidentialité.
4. Tester l'envoi d'e-mails réels (commande, paiement, mot de passe, devis) : renseigner `mail_enabled`, `mail_from`, `notify_email`, `base_url` dans `storage/config.local.php` puis contrôler l'onglet admin « E-mails » (le statut n'est « envoyé » que si le serveur accepte le message) ; prévoir un SMTP si `mail()` est filtré.
5. Activer la boutique (Paramètres) : exige une confirmation explicite. Tant que `payment_mode` n'est ni `test` ni `live` dans `storage/config.local.php`, aucune commande n'est possible même boutique « activée ».
- À arbitrer : tarifs professionnels / remises (structure à concevoir avec le client).
- **Variantes** (développées) : lister avec le client, produit par produit, les dimensions / finitions / pierres / unités de vente réelles + prix TTC, stock, poids, volume (onglet Produits → « Variantes »).
- **Livraison poids / volume / distance** (développée, vide) : fournir les tranches (poids max, volume max, distance max) et leur prix TTC par département, la distance atelier → département, les produits lourds/volumineux.
- Durée de réservation du stock avant paiement : 60 min par défaut — à valider (Paramètres).
- Créer sur l'hébergement la tâche planifiée `php scripts/cron-expire.php` (toutes les 15 min).

## Paiement par virement — à fournir / valider par l'atelier (rien n'est inventé)
- [ ] Coordonnées bancaires réelles (titulaire, IBAN, BIC) : à saisir **uniquement** dans l'admin (onglet Virement) — jamais dans le dépôt.
- [ ] Durée de réservation du stock en attente de virement (jours) ; rappel avant expiration (heures) ou aucun.
- [ ] Conditions d'acompte / solde pour les fabrications sur mesure (montants, éventuels pourcentages, échéances) et règle de lancement de fabrication (après acompte ou paiement intégral).
- [ ] Commandes à valider manuellement avant paiement (B2C / B2B) ?
- [ ] Virement instantané accepté par la banque de l'atelier ?
- [ ] Texte des CGV / conditions commerciales B2B sur le paiement par virement (délais, pénalités, remboursement) : à faire rédiger/valider (aucun texte juridique inventé).
- [ ] Créer les comptes admin (`admin_users` dans `config.local.php`) avec TOTP, rôles owner / finance / staff ; passer `bank_mode` à `live` seulement après validation des conditions.
- [ ] Test d'e-mail réel (instructions, paiement reçu, rappel) sur l'hébergement ; cron toutes les 15 min : `php scripts/cron-expire.php`.
- [ ] TVA : taux à confirmer pour l'export comptable (colonne « non configuré » tant que vide).

## Refonte visuelle (v2) — à valider / fournir
- [x] Direction artistique des accueils validée par le client ; refonte des pages intérieures faite (à relire page par page).
- [ ] Si le site original comporte d'autres couleurs d'accent (boutons, bandeaux), fournir des captures de l'accueil, de l'en-tête et du pied de page : la palette sera ajustée en une seule modification des variables `--c-*`.
- [x] Visuels des 4 produits intégrés (captures fournies, recadrées sur l'emballage, agrandies à 800 px : **qualité limitée — fournir les photos d'origine en haute définition**).
- [ ] Photos de catégories de produits (aucune photo de chaux, mortiers, colles, sols, piscines… fournie : tuiles typographiques en attendant) ; photos de produits.
- [ ] Textes de « Notoriété » et avis clients (non inventés : libellé seul, avis masqués tant que vides) ; produits phares à marquer dans l'admin.
- [ ] Nombre de photos de réalisations B2C limité (2 visibles sur l'accueil) : fournir d'autres visuels.

## Administration — à faire côté hébergement / client
- Hostinger : relever `upload_max_filesize` / `post_max_size` (vidéos), vérifier l'extension GD (WebP/AVIF) et les droits d'écriture de `public/data/`, `public/media/`, `storage/`.
- Vidéos : préparer en MP4 H.264 + une affiche (image extraite) avant envoi ; photos couleur-critiques : traiter avec `scripts/optimize-media.py`.
- Valider les sous-catégories réellement proposées (onglet Catégories) ; marquer les produits phares ; saisir prix/stock avant toute vente.
- Pas de suppression de produits/médias depuis l'admin (volontaire) : brouillon / non publié.

## Sécurité / données (dépôt PUBLIC)
- Le dépôt GitHub est public : ne jamais y déposer le diagnostic financier, les données des anciens clients, `storage/`, `config.local.php`, mots de passe ou clés. `.gitignore` protège `storage/`, `*.sqlite`, `*.csv`, `.env`.
- Configurer sur l'hébergement `storage/config.local.php` (modèle : `config.example.php`) : mot de passe admin (hash), e-mails, mail/SMTP, webhook CRM.
- Tester l'envoi d'e-mails réels (`mail_enabled`) sur l'hébergement ; sinon prévoir SMTP.
- Vérifier : PDO SQLite, droits d'écriture (`storage/`, `public/data/`), `.htaccess` actif, SSL, sauvegardes.
- Aucune mise en production / modification DNS sans autorisation explicite.

## Catalogue existant : accès direct toujours bloqué
- `https://www.atelierfarrusseng.fr/` et `/nos-produits/` répondent **HTTP 403** (protection anti-robots Cloudflare) depuis l'environnement de développement, y compris via l'agent de lecture web. Aucun contournement n'a été tenté.
- **Aucun produit n'a donc été récupéré** : `public/data/products.json` contient la structure (8 catégories, schéma) mais `products: []`. Aucun produit, nom, référence, prix, dimension ou type de pierre n'a été inventé.
- Pages concernées à reprendre : `/nos-produits/`, pages services, photos produits autorisées.
- Pour débloquer : fournir un export/copie du site (HTML enregistré, export WordPress, ou liste produits en CSV) ; ou autoriser l'IP du serveur de build côté Cloudflare.
- Une fois les données reçues : remplir `products.json` (via `/admin/` ou en script), puis compléter `INVENTAIRE-CATALOGUE.md` ligne par ligne.
- Sous-catégories : volontairement vides, à créer depuis les produits réels.

## Médias
- Vidéos : `IMG_2606.mov` → `atelier-taille-pierre-sur-mesure`, `IMG_2607.mov` → `savoir-faire-finition-pierre` (attribution déduite du contenu : plan large vs gros plan finition). **À confirmer.**
- Photos : correspondance déduite de l'ordre d'envoi : pilier mouluré = photo du pilier vu d'en bas (ciel bleu) ; piliers = trois piliers cannelés en extérieur (le brief dit « intérieur », texte alternatif imposé conservé tel quel) ; façade = bâtiment avec pelleteuse. **À confirmer.**
- 3 photos non nommées dans le brief (sphère facettée, taille de moulure au ciseau, profil de moulure) ajoutées à la galerie en « Atelier et savoir-faire » / « Éléments architecturaux ». À valider ou retirer. Les textes alternatifs décrivent uniquement ce qui est visible.
- Les 3 fichiers `.avif` joints (deux doublons identiques + une icône 160 px) n'ont pas été utilisés.
- Vidéos : sons non vérifiés ; pas de lecture automatique. Sous-titres/transcription à prévoir (accessibilité).

## À fournir par le client
- Textes commerciaux définitifs, avis clients, délais, conditions commerciales, produits phares, prix, stocks, délais.
- `/admin/` est protégé par mot de passe (hash dans `storage/config.local.php`), CSRF et limitation de débit ; ajouter une restriction réseau / 2FA côté hébergement si possible avant mise en ligne.

## Technique
- Tout produit sans prix, stock ou autorisation de vente affiche « Demander un devis » ; l'achat actif exige boutique activée + `payment_mode` test/live + produit (ou variante) avec prix TTC et stock.
- Paiement : aucun prestataire choisi ; simulation `payment_mode=test` uniquement. Prestataire et adaptateur à choisir **lors de la finalisation** (décision client), `live` jamais avant validation.
- Après modification de l'en-tête, du pied de page ou des pages : `node scripts/build.mjs` (régénère aussi `public/data/_layout.json`).
- Hostinger : relancer le diagnostic (admin → « Diagnostic hébergement » ou `php scripts/check-hosting.php`) sur la préproduction ; vérifier que `storage/` est **hors** du dossier public (sinon définir `AF_STORAGE`).
- Le projet « existant » mentionné dans le brief n'existait pas dans le dépôt (seul un README) : la structure du site a été créée ici.

## Mise en service analytique et SEO (à faire avec le client)
- **GA4** : créer la propriété, saisir `G-XXXXXXXX` (Paramètres) — rien n'est chargé sans consentement ; ne jamais envoyer de donnée personnelle ; marquer `generate_lead` comme conversion.
- **Search Console** : ajouter la propriété du domaine final, copier le nom du fichier `googleXXXX.html` dans Paramètres (ou valider par DNS), puis soumettre `/sitemap.xml`. Ne pas le faire sur le domaine actuel avant la bascule autorisée.
- Valider les mots-clés locaux (titre/description des accueils), la liste des zones commerciales (`areaServed`) et ajouter les coordonnées GPS / fiche Google Business uniquement si fournies.
- Redirections 301 des anciennes URL Jimdo : inventaire impossible tant que l'ancien site est protégé ; à compléter dans `public/.htaccess`.
