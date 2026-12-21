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
| 15 | Commander B2C complet (adresses, frais, paiement, e-mail, suivi) | ❌ | **non développé** : la page explique honnêtement que la commande passe par devis ; le panier se transforme en demande de devis |
| 16 | Commander B2B (comptes, historique, renouvellement, bon de commande) | ❌ | idem ; champs SIRET/chantier présents sur le devis B2B ; comptes pros non développés |
| 17 | Livraison configurable | 🟠 | structure dans `site.json` (min, zones, tarifs, zones commerciales non garanties) ; aucun calcul ; valeurs ⏳ |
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
| 31 | Sécurité | 🟠 | validation serveur, CSRF, session, requêtes préparées, fichiers privés, en-têtes ✅ ; HTTPS/HSTS, sauvegardes automatiques, restauration ⏳ hébergement ; paiement ❌ |
| 32 | Pages juridiques | 🟠 | 8 pages en brouillon (non indexées), textes à rédiger/valider |
| 33 | Hébergement / migration | ⏳ | rien modifié (DNS, domaine) ; préproduction à créer |
| 34 | Données client | ⏳ | voir `TODO.md` |

## Anomalies / limites connues
- Aucune photo produit (« Photo à venir »).
- Le filtre « Dimensions » / « Finition » sera vide tant que les produits n'en ont pas.
- Polices web (Playfair Display) non embarquées : repli Georgia.
- Le panier n'est pas testé de bout en bout (aucun produit vendable par conception).
- Le mot de passe administrateur est unique (pas de rôles) ; pas de double authentification.
- Les anciens fichiers statiques `/pro/` et `/devis/` ont été supprimés (remplacés).
