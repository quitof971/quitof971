# Audit des fonctionnalités — état au 2026-12-21 (mis à jour après la passe « variantes, livraison, e-mails, design »)

Légende : ✅ terminée et testée · 🟡 développée, non testée · 🟠 partielle · ❌ non développée · ⏳ en attente de données · 🔒 bloquée techniquement.
Tests réalisés : navigateur Chromium (Playwright, bureau + mobile 390 px) et `curl` contre `php -S` (PHP 8.3 + SQLite). Aucun test sur Hostinger.

## Paiement par virement bancaire (B2C et B2B) — ajouté

| Exigence | État | Détail |
|---|---|---|
| Virement comme moyen de paiement (sans prestataire externe) | ✅ (TEST) | `payment_method = bank_transfer` ; choix affiché au paiement ; aucun Stripe ni autre prestataire intégré |
| Référence unique par commande, récapitulatif, instructions | ✅ | référence `CMD-AAAA-XXXXXX` à indiquer en libellé ; écran de confirmation + e-mail d'instructions (récapitulatif, échéancier, montant à virer, délai de réservation) ; mention virement classique / instantané (seulement si l'atelier l'accepte) |
| Affichage sécurisé des coordonnées | ✅ | stockées en base privée (`storage/`), jamais dans le dépôt ni `public/data` ; servies uniquement avec référence + jeton de suivi (pas avec le seul e-mail), seulement tant qu'un solde est dû |
| Coordonnées configurables, authentification renforcée, journalisation | ✅ | onglet « Virement » : rôle `owner` + ré-authentification (mot de passe + code TOTP si configuré) + IBAN validé (clé de contrôle) + case de confirmation si l'IBAN change + alerte e-mail + journal d'audit (IBAN masqué) |
| 10 statuts exigés | ✅ | Commande reçue · En attente de validation · En attente de paiement · Acompte reçu · Paiement intégral reçu · En cours de fabrication ou de préparation · Prête pour retrait · En cours de livraison · Terminée · Annulée ; anciens statuts migrés automatiquement |
| Confirmation manuelle d'encaissement par administrateurs autorisés | ✅ | rôles `owner`/`finance` seulement, ré-authentification à chaque confirmation, case « vu sur le relevé », montant ≤ solde, pas de date future, doublon de référence bancaire refusé |
| Preuve de virement client ≠ encaissement | ✅ | « Signaler mon virement » (+ justificatif facultatif) = information ; ne change ni statut ni solde (testé) |
| Historique des validations | ✅ | registre `payments` (qui, quand, montant, type, référence bancaire) ; annulation d'écriture = marquage (jamais de suppression) + motif ; journal d'audit |
| Notification client à la confirmation | ✅ | e-mail « paiement reçu / partiel » (journalisé en dev ; envoi réel non testé) |
| Impayés, expiration configurable, restitution du stock | ✅ | durée en jours (onglet Virement, **aucune valeur imposée**) ; expiration → « Annulée » (motif expirée) + stock restitué une fois ; rappel automatique optionnel (`cron-expire.php`) ; filtres « impayées » et « signalés » |
| Acompte / solde / paiements partiels (sur mesure) | ✅ | commande sur mesure créée par l'atelier avec échéancier libre (montants et dates saisis par l'atelier) ; solde payable pendant la fabrication ; « Terminée » refusé tant que le solde manque (dérogation journalisée) |
| Suivi côté espace client | ✅ | page de suivi + « Mon compte » : statut, reçu / reste, échéancier, coordonnées |
| Export comptable | ✅ | CSV (`;`, UTF-8) du journal des encaissements + export des commandes, rôles `owner`/`finance`, anti-injection de formules |
| Architecture carte conservée, e-commerce existant intact | ✅ | `payment_mode`, webhook HMAC, paiement TEST inchangés (le webhook ne peut pas payer une commande virement) |
| Boutique en TEST jusqu'à validation | ✅ | `bank_mode=live` exige coordonnées complètes, « conditions validées » cochées et TOTP ; défaut `off` |
| Valeurs commerciales (IBAN, acompte, délais) | ⏳ | **non inventées** : à fournir par l'atelier (voir TODO.md) |

## Décisions techniques
- **Pile : HTML statique généré (`scripts/build.mjs`) + PHP 8 + SQLite.** Choix justifié : compatible hébergement mutualisé Hostinger (PHP/PDO), pas de service Node à maintenir, une seule infrastructure. À vérifier sur l'abonnement réel (PDO SQLite, `mail()`/SMTP, droits d'écriture de `public/data` et `storage/`). MySQL possible en remplaçant `db()`.
- **Stockage privé** : `storage/` (base SQLite, pièces jointes, sauvegardes, `config.local.php`) hors dossier public et **ignoré par git** (dépôt **public**).
- **Catalogue** : `public/data/products.json` (source unique B2B/B2C), édité par l'administration ; fiches produits rendues par `produit.php` (SEO).
- Sécurité par défaut : administration désactivée tant qu'aucun mot de passe n'est configuré ; boutique désactivée (`site.shop.enabled=false`).

## Par exigence
| § | Exigence | Statut | Détail |
|---|---|---|---|
| 6 | Deux sites `/particuliers/` et `/professionnels/`, menus et contenus distincts | ✅ | 2 arborescences, libellés et accueils propres à chaque cible |
| 6 | Bouton de bascule permanent, page équivalente, mémorisé, accès direct non bloqué | ✅ | testé bureau + mobile (sticky) ; racine `/` redirige vers l'espace mémorisé, sans fenêtre bloquante |
| 6 | Pas d'accès aux tarifs pro via la bascule | ✅ | aucun tarif pro n'existe ; architecture à prévoir (cf. §16) |
| 7–8 | Toutes les pages B2C et B2B | 🟠 | créées ; contenus éditoriaux limités aux faits vérifiés (Qui sommes-nous, éco, avis en attente) |
| 7 | CTA permanent « Réaliser votre projet (Devis) » | ✅ | en-tête (bureau), barre fixe en bas (mobile) |
| 9 | Nos offres : produits vs services | ✅ | |
| 10–11 | Reprise du catalogue existant | 🟠 | 4 produits repris ; ouvrages en pierre non ajoutés sur instruction ; matériaux de récupération ⏳ |
| 11 | 10 catégories + sous-catégories configurables | 🟠 | catégories ✅ ; sous-catégories prévues dans le modèle, propositions non validées donc non affichées |
| 12 | Recherche, catégories, filtres (pierre, usage, dimensions, finition, prix), tri | ✅ | recherche testée ; filtres s'activent avec les données (aujourd'hui peu de valeurs) |
| 12 | Produits phares / similaires / complémentaires | 🟠 | similaires et complémentaires sur fiche ; phares : section masquée tant qu'aucun produit n'est marqué ⏳ |
| 13 | Fiche produit dynamique B2B/B2C | ✅ | testée ; champs non renseignés non affichés |
| 13 | Panier / vente directe | 🟡 | panier local actif **seulement** si boutique activée + prix + stock ; non testé avec produit vendable ; aucun produit n'est vendable |
| 14 | Page Nos services | ✅ | liste du §14, pierre de Castries, pas de marbre |
| 15 | Commander B2C : panier, quantités, suppression, récapitulatif TTC, coordonnées, adresses, retrait/livraison, frais, confirmation, e-mail, suivi, sans compte obligatoire | ✅ (mode TEST) | testé navigateur + API : totaux **recalculés par le serveur** (prix, stock, frais ; client jamais cru), total attendu falsifié refusé (409), acceptation explicite du total et des frais, stock réservé/restitué, référence + jeton de suivi. **E-mail de confirmation : 🟡** (désactivé tant que `mail_enabled` non testé sur l'hébergement) |
| 15 | Variantes de produit (dimensions, finitions, pierre, unité de vente) | ✅ | modèle `variants` (prix, stock, poids, volume, référence par variante), formulaire admin validé (id unique, valeurs numériques, jamais de valeur devinée), choix sur la fiche, panier/commande/stock **par variante**, réservation et restitution testées (API + navigateur). Aucune variante n'est saisie : à renseigner avec le client |
| 15 | Réinitialisation sécurisée du mot de passe | ✅ | jeton aléatoire à usage unique (seul le hash est stocké), validité 1 h, réponse identique que le compte existe ou non, limitation de débit, anciennes sessions invalidées, ancien mot de passe refusé ; **503 honnête si l'e-mail n'est pas configuré**. Testé API + interface |
| 15 | Réservations de stock : abandon, expiration, échec de paiement | ✅ | réservation limitée (60 min par défaut, réglable 5 min – 7 j) ; statut « expirée » + stock restitué **une seule fois** ; échec de paiement : réservation conservée jusqu'à expiration ; paiement tardif : nouvelle réservation, sinon statut « paiement reçu — stock indisponible » + alerte atelier ; commande payée jamais expirée. Déclenchement à chaque visite de commande/suivi/admin + `scripts/cron-expire.php` (tâche planifiée à créer) |
| 9–22 | **Deux expériences réellement distinctes** (contenus, argumentaires, parcours) | ✅ | accueils différents (B2C : « Que cherchez-vous ? », étapes simples, catégories ; B2B : « Travailler avec l'atelier » — chiffrage sur plans, catalogue pro, compte pro —, capacités, « pour un chiffrage efficace »), Nos offres / Services / Vos projets (aside et pièces utiles adaptés) / Commander / Qui sommes-nous / Réalisations / Pourquoi nous choisir différenciés. Aucun fait nouveau inventé : textes bâtis sur les contenus fournis par le client |
| 28 | Design : logo fondu dans le bandeau, bandeaux d'appel, cartes de parcours, étapes, fiches et catalogue, formulaire en deux colonnes | ✅ | contrôlé par captures (22 pages × ordinateur + mobile, 0 débordement horizontal, 0 erreur JS). Charte conservée : noir / blanc / pierre, titres serif |
| 13 | Fiche produit : en-tête/pied identiques au site (gabarit partagé `data/_layout.json`), options, fil d'Ariane, JSON-LD Product (offres seulement si vendable) + BreadcrumbList | ✅ | |
| 29 | SEO local : titres/descriptions par espace, `areaServed` (zones commerciales déclarées), fil d'Ariane, Open Graph, fichier de vérification Search Console (`gsc.php`, nom saisi en admin) | 🟡 | généré et vérifié localement ; **validateurs externes non passés** (Rich Results, Search Console) |
| 30 | GA4 : événements sans donnée personnelle (`generate_lead`, `add_to_cart`, `cta_devis`…), après consentement | 🟡 | identifiant GA4 non fourni ; rien n'est chargé tant qu'il est vide ; `purchase` volontairement **non émis** en mode test |
| 33 | Compatibilité Hostinger : diagnostic admin + `scripts/check-hosting.php` (PHP, extensions, GD WebP/AVIF, droits, stockage hors racine web, limites d'upload, e-mail, HTTPS, .htaccess) | 🟡 | contrôles écrits et exécutés **ici seulement** ; à relancer sur la préproduction Hostinger |
| 15 | Paiement sécurisé | 🟠 | **aucun prestataire choisi** : paiement SIMULÉ (`payment_mode=test`, bandeau « MODE TEST », statut « Paiement intégral reçu » (TEST), jamais confondu avec « payée ») ; réception de notifications prestataire générique (HMAC-SHA256, montant vérifié, idempotence) testée avec un faux prestataire ; **aucun adaptateur réel (Stripe, Mollie, PayPlug…) ni page de paiement hébergée**. Aucune donnée bancaire n'est jamais manipulée |
| 15 | Espace client facultatif | ✅ | inscription, connexion (sessions, mots de passe hachés), historique, renouvellement ; limites : e-mail de compte non vérifié donc seules les commandes passées connecté sont rattachées ; pas de réinitialisation de mot de passe ❌ |
| 16 | Commander B2B : société, SIRET, TVA, responsable, chantier, bon de commande + plans joints, prix HT/TTC, historique, renouvellement | ✅ (mode TEST) | testé ; HT affiché seulement si le taux de TVA est renseigné (prix = TTC) |
| 16 | Comptes professionnels avec validation | ✅ | inscription « en attente », connexion refusée, activation en administration |
| 16 | Tarifs / remises professionnels | ⏳ | structure non inventée ; aucun tarif pro n'existe ; à définir avec le client |
| 17 | Livraison configurable | ✅ | minimum de commande, retrait, grille par département avec **poids max, volume max, distance max** (table département → km) ; première ligne correspondante appliquée ; donnée manquante (poids/volume du produit, distance du département) ⇒ « devis transport », jamais de tarif ni de donnée inventés ; produits volumineux ⇒ devis. Testé (7 cas API). **Aucun tarif saisi** : à fournir par le client. Distance = table saisie à la main (pas de géocodage) |
| 15–17 | Administration des commandes | ✅ | liste, détail, pièces jointes, statuts + historique, annulation avec restitution du stock, « payée » interdit sans confirmation prestataire, validation des comptes |
| 18 | Devis B2C/B2B réel : base, référence unique, fichiers, anti-spam | ✅ | testé : enregistrement, référence, refus de fichier déguisé, consentement requis, SIRET, limite 5/h, honeypot, aucune fausse confirmation si le serveur échoue |
| 18 | E-mails transactionnels (devis, confirmation, paiement, échec, expiration, statut, activation compte, mot de passe, alerte atelier) | 🟡 | **journal réel** `mail_outbox` (onglet admin « E-mails ») : statut « envoyé » seulement si le serveur accepte le message, « non configuré » sinon ; transport `log` pour le développement. Testé en `log` (contenu, déclenchement, traçabilité). **Envoi réel à tester sur l'hébergement** (`mail_enabled`, `base_url`) |
| 18 | Transmission CRM | 🟡 | webhook signé HMAC si configuré (non testé) ; export CSV ✅ |
| 18 | Protection anti-malware (antivirus) | 🟠 | liste blanche extension + MIME réel + noms aléatoires + stockage privé ; pas d'analyse antivirus |
| 19 | Réalisations dynamiques, filtres | 🟠 | galerie JSON + filtres ✅ ; fiches détaillées par réalisation ❌ |
| 20–22 | Qui sommes-nous / Savoir-faire / Pourquoi nous choisir | 🟠 | structure ✅ ; histoire, équipe, avis ⏳ |
| 23 | Éco-responsabilité | 🟠 | 1 phrase prudente ; engagements à confirmer ⏳ |
| 24 | Médias optimisés (WebP/AVIF/MP4, originaux, miniatures, lazy) | ✅ | |
| 26 | CRM (prospects, statut, prochaine action, relances) | 🟠 | contacts + devis + statuts + prochaine action ✅ ; commandes, historique complet, rappels automatiques ❌ |
| 27 | Administration : devis/CRM, pièces jointes, export CSV | ✅ | testé |
| 27 | Administration : produits (formulaire complet §13), catégories, sous-catégories validables, statuts brouillon/publié, produits phares | ✅ | testé : validations (prix/stock, sous-catégorie non validée, catégorie), aucune suppression (archivage), effets vérifiés sur catalogue, filtres, fiche, accueil |
| 27 | Administration : médias (téléversement photo/vidéo, traitement, publication, audiences, emplacements) | ✅ | testé : traitement WebP, original conservé, médias non publiés par défaut, faux JPG/MP4 refusés, alt obligatoire. **Limites** : AVIF seulement si GD le permet (absent ici) ; profil couleur ICC non conservé par GD (avertissement affiché ; `optimize-media.py` pour la fidélité maximale) ; vidéos : MP4 H.264 déjà converti + affiche fournie (pas de ffmpeg sur mutualisé) ; limite d'envoi PHP à relever sur l'hébergement ; pas de suppression de fichiers |
| 27 | Administration : coordonnées, horaires, livraison, légal, GA4, activation boutique protégée, contenus, avis authentifiés | ✅ | testé (validations e-mail, GA4, confirmations obligatoires) |
| 27 | Administration : commandes, clients/comptes professionnels, multi-utilisateurs | ❌ | un seul administrateur ; commandes/comptes pros liés au chantier « Commander » |
| 27 | Brouillon / publié | ✅ | `status` produit, géré à l'affichage et au sitemap |
| 28 | Responsive, accessibilité | 🟠 | mobile ✅ ; contrastes/clavier non audités ; tablette non testée |
| 29 | SEO technique | 🟡 | titres, descriptions, canoniques, JSON-LD (LocalBusiness, Product), sitemap, robots : générés ; non validés par outil externe ; mots-clés ⏳ |
| 29 | Redirections 301 | 🟠 | `/nos-produits/` → nouveau ; autres URL Jimdo ⏳ (inventaire impossible : site bloqué) |
| 30 | Analytics + consentement | 🟡 | GA4 chargé seulement après accord et si `ga4Id` renseigné (vide) ; événements sans donnée personnelle ; non testé avec un vrai ID |
| 31 | Sécurité | 🟠 | validation serveur, CSRF (admin) / en-tête dédié + SameSite (comptes), sessions, requêtes préparées, fichiers privés, prix et commandes vérifiés serveur, notifications prestataire signées ✅ ; HTTPS/HSTS, sauvegardes automatiques de la base, restauration ⏳ hébergement ; pas de double authentification admin |
| 32 | Pages juridiques | 🟠 | 8 pages en brouillon (non indexées), textes à rédiger/valider |
| 33 | Hébergement / migration | ⏳ | rien modifié (DNS, domaine) ; préproduction à créer |
| 34 | Données client | ⏳ | voir `TODO.md` |

## Anomalies / limites connues
- Aucune photo produit (« Photo à venir »).
- Le filtre « Dimensions » / « Finition » sera vide tant que les produits n'en ont pas.
- Polices web (Playfair Display) non embarquées : repli Georgia.
- Le panier, les variantes et la commande ont été testés de bout en bout en mode TEST avec des données **temporaires** (rétablies ensuite) : aucun produit n'est vendable en l'état du dépôt, par conception.
- Stock : stocké dans `products.json` (verrou de fichier lors des commandes) ; une édition d'admin simultanée d'un produit pourrait écraser une réservation de stock (risque faible, à surveiller).
- La configuration PHP peut être mise en cache quelques secondes (opcache) après modification.
- Le mot de passe administrateur est unique (pas de rôles) ; pas de double authentification.
- Les anciens fichiers statiques `/pro/` et `/devis/` ont été supprimés (remplacés).
- Tablette (768–1024 px) non contrôlée visuellement ; audit d'accessibilité (contrastes, clavier, lecteur d'écran) non réalisé : seuls un `h1` unique et les `alt` d'images sont vérifiés automatiquement.
- Distance de livraison : table département → km saisie manuellement (aucun géocodage ni service externe).
- Les gabarits d'e-mails sont du texte brut ; pas de HTML ni de pièce jointe (facture, bon de commande).
- `public/data/_layout.json` est généré par `scripts/build.mjs` : relancer `node scripts/build.mjs` après toute modification de l'en-tête, du pied de page ou des pages statiques.
- Pages statiques : les zones commerciales du JSON-LD sont lues dans `site.json` **au moment du build**.
- Multi-utilisateurs/TOTP : implémentés pour le virement (rôles owner/finance/staff, TOTP RFC 6238) mais sans interface de gestion des comptes (configuration dans `config.local.php`) ; pas de page de gestion de mot de passe admin.
- Hostinger, envoi d'e-mails réels, GA4 réel, génération AVIF, prestataire de paiement : non testés.
