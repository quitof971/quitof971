# Audit des fonctionnalités — état au 2026-12-21

Légende : ✅ terminée et testée · 🟡 développée, non testée · 🟠 partielle · ❌ non développée · ⏳ en attente de données · 🔒 bloquée techniquement.
Tests réalisés : navigateur Chromium (Playwright, bureau + mobile 390 px) et `curl` contre `php -S` (PHP 8.3 + SQLite). Aucun test sur Hostinger.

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
| 15 | Variantes de produit | ❌ | non développées |
| 15 | Paiement sécurisé | 🟠 | **aucun prestataire choisi** : paiement SIMULÉ (`payment_mode=test`, bandeau « MODE TEST », statut « payée (TEST) », jamais confondu avec « payée ») ; réception de notifications prestataire générique (HMAC-SHA256, montant vérifié, idempotence) testée avec un faux prestataire ; **aucun adaptateur réel (Stripe, Mollie, PayPlug…) ni page de paiement hébergée**. Aucune donnée bancaire n'est jamais manipulée |
| 15 | Espace client facultatif | ✅ | inscription, connexion (sessions, mots de passe hachés), historique, renouvellement ; limites : e-mail de compte non vérifié donc seules les commandes passées connecté sont rattachées ; pas de réinitialisation de mot de passe ❌ |
| 16 | Commander B2B : société, SIRET, TVA, responsable, chantier, bon de commande + plans joints, prix HT/TTC, historique, renouvellement | ✅ (mode TEST) | testé ; HT affiché seulement si le taux de TVA est renseigné (prix = TTC) |
| 16 | Comptes professionnels avec validation | ✅ | inscription « en attente », connexion refusée, activation en administration |
| 16 | Tarifs / remises professionnels | ⏳ | structure non inventée ; aucun tarif pro n'existe ; à définir avec le client |
| 17 | Livraison configurable | 🟠 | **appliquée** : montant minimum, retrait (si autorisé), tarifs par zone (départements), transport volumineux « à chiffrer » sans paiement, zone non desservie → devis, refus si non configuré. **Non gérés : poids, volume, distance** ; valeurs ⏳ |
| 15–17 | Administration des commandes | ✅ | liste, détail, pièces jointes, statuts + historique, annulation avec restitution du stock, « payée » interdit sans confirmation prestataire, validation des comptes |
| 18 | Devis B2C/B2B réel : base, référence unique, fichiers, anti-spam | ✅ | testé : enregistrement, référence, refus de fichier déguisé, consentement requis, SIRET, limite 5/h, honeypot, aucune fausse confirmation si le serveur échoue |
| 18 | Confirmation prospect / notification atelier par e-mail | 🟡 | code prêt, désactivé (`mail_enabled=false`) ; état tracé en base ; **à tester sur l'hébergement** |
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
- Le panier n'est pas testé de bout en bout (aucun produit vendable par conception).
- Stock : stocké dans `products.json` (verrou de fichier lors des commandes) ; une édition d'admin simultanée d'un produit pourrait écraser une réservation de stock (risque faible, à surveiller).
- La configuration PHP peut être mise en cache quelques secondes (opcache) après modification.
- Le mot de passe administrateur est unique (pas de rôles) ; pas de double authentification.
- Les anciens fichiers statiques `/pro/` et `/devis/` ont été supprimés (remplacés).
