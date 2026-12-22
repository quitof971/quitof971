# Cahier des charges maître — Web Premium — Atelier Farrusseng (agence Cyber Attract)

> Transcription structurée des exigences du client, conservée pour toutes les sessions de développement.
> **Dépôt public : la section 4 (diagnostic financier et statistiques) est volontairement NON reproduite ici.** Elle est confidentielle, détenue par le client/l'agence, et ne doit jamais figurer sur le site public ni dans un fichier public du dépôt. Principe : ne jamais afficher ces données publiquement ; objectif commercial (à valider avec le client) : retrouver le chiffre d'affaires précédent sur 12 mois, via acquisition, conversion, suivi des prospects et fidélisation.

## 1. Mission
Développeur full-stack senior (e-commerce, UX/UI, SEO, sécurité, performance, conversion). Créer un **outil de développement commercial**, pas une refonte esthétique : ventes particuliers et professionnels, vente en ligne, demandes de devis, valorisation du savoir-faire, notoriété, collecte des données prospects/clients, suivi commercial et fidélisation, mesure des performances, SEO.

## 2. Reprise de l'existant
Branche `claude/vibrant-bell-5728tn`. Analyser le code avant modification ; ne pas recommencer ce qui est correct. Vérifier le bouton de bascule B2B/B2C. Maintenir ce fichier + `AUDIT-FONCTIONNALITES.md` (terminée et testée / développée non testée / partielle / non développée / en attente de données / bloquée techniquement). Poursuivre concrètement le développement.

## 3. Sources
Site client : atelierfarrusseng.fr (et /nos-produits/) — **bloqué par Cloudflare : ne jamais contourner** ; utiliser captures, textes, logo, fichiers fournis. Références (organisation catalogue/parcours, présentation/expertise/SEO) : perles-de-pierres.com, francepierre.net. **Ne copier ni identité, ni textes, ni photos, ni code. Ne jamais présenter leurs produits comme ceux de l'Atelier.**

## 5. Identité
Nom : Atelier Farrusseng — www.atelierfarrusseng.fr — Slogan : « Nos pierres, votre projet. » — USP : « Taille de pierre sur mesure et fabrication à la demande. » Conserver : logo original, couleurs et identité du site actuel, caractère artisanal, textes importants, infos historiques vérifiées, produits existants, photos originales autorisées. Ton : professionnel, authentique, artisanal, qualitatif, rassurant. Pierre de Castries = matière première principale ; autres pierres naturelles travaillées ; **pas de marbre**.

## 6. Deux sites en un
Deux sites complets, un domaine : `/particuliers/` et `/professionnels/`. Chacun a ses accueils, menus, contenus, argumentaires, catalogues adaptés, parcours de commande, formulaires, réalisations, CTA, stratégie SEO. **Bouton permanent « Particuliers | Professionnels »** dans l'en-tête (ordinateur, tablette, mobile, pendant le défilement) ; redirection vers la page équivalente si elle existe ; contenus/navigation adaptés immédiatement ; choix mémorisé sans bloquer l'accès direct aux URL ; aucune fenêtre bloquante. Partagés : identité, base de données, catalogue centralisé, administration, gestion des commandes, infrastructure, CRM, mesure. Le basculement ne donne jamais accès aux tarifs professionnels confidentiels.

## 7. Arborescence B2C
Accueil · Nos offres (Nos produits, Nos services) · Commander · Vos projets · Nos réalisations · Qui sommes-nous ? · Notre savoir-faire · Pourquoi nous choisir ? · Contact. Bouton permanent « Réaliser votre projet (Devis) ». Orientation : inspiration, décoration, aménagement, personnalisation, achat. Accueil : bannière, slogan, sur-mesure, catégories, produits phares, services, inspirations/réalisations, savoir-faire, arguments de confiance, avis authentiques, engagements environnementaux vérifiés, commande/livraison, devis, coordonnées.

## 8. Arborescence B2B
Accueil professionnels · Nos offres (Catalogue professionnel, Services professionnels) · Commander · Vos projets · Nos réalisations professionnelles · Qui sommes-nous ? · Notre savoir-faire · Pourquoi nous choisir ? · Contact professionnel. Bouton permanent devis. Cibles : architectes, artisans, maçons, entreprises du bâtiment, paysagistes, piscinistes, décorateurs, prescripteurs, autres professionnels de la pierre. Orientation : expertise technique, caractéristiques, commandes en volume, fabrication sur demande, relations durables. Accueil : capacités techniques, sur-mesure, personnalisation, production à la demande, commandes pro, références pro, accompagnement technique, relation durable, devis. **Ne pas inventer capacités maximales, délais garantis, conditions commerciales.**

## 9. Nos offres
Nos produits (commandables en ligne si infos commerciales complètes) vs Nos services (taille, découpe, transformation, fabrication sur mesure et à la demande). Distinction produit standard / fabrication personnalisée immédiatement compréhensible.

## 10–11. Catalogue : reprise impérative de l'existant
Reprendre tous les produits existants (noms, références, descriptions, caractéristiques, photos autorisées, dimensions, types de pierre, finitions) ; ne rien supprimer sans validation. Familles historiques : ouvrages en pierre, chaux et mortiers de réparation, colles intérieur/extérieur, matériaux de récupération. Produits identifiés : Chaux hydraulique naturelle NHL 3.5, Chaux aérienne CL90, Mortier de réparation pierre, Colle AZ 59. **Incohérence AZ 59 / AP 71 TECH : ne pas fusionner sans confirmation.** Maintenir `products.json` et `INVENTAIRE-CATALOGUE.md`.
Catégories : Décoration · Revêtements de sol · Piscines · Revêtements muraux · Salles de bain · Cuisines · Éléments architecturaux · Chaux et mortiers · Colles et produits complémentaires · Matériaux de récupération. Sous-catégories configurables. Propositions à valider (pas une confirmation de disponibilité) : Décoration (statues, sculptures, fontaines, éléments décoratifs) ; Sols (dallages, pavés, marches, plinthes, sols int./ext.) ; Piscines (margelles, plages, dallages, éléments perso) ; Murs (parements, revêtements de façade, éléments architecturaux) ; Salles de bain (vasques, revêtements, éléments perso) ; Cuisines (plans de travail, crédences, éléments sur mesure) ; Éléments architecturaux (piliers, colonnes, escaliers, poutres, encadrements de portes, arcs, voûtes, corniches, moulures). Ne publier que ce qui est réellement proposé.

## 12. Fonctions catalogue
Recherche mot-clé, catégories, sous-catégories, filtres (pierre, usage, dimensions, finition, prix si disponible), tri, produits phares, similaires, complémentaires, accès fabrication sur mesure. Évolutif, administrable sans toucher au code.

## 13. Fiche produit dynamique
Nom, référence, catégorie, description, photos, vidéos facultatives, type de pierre, provenance vérifiée, dimensions, épaisseur, finition, poids, usage, unité de vente, prix, quantité, disponibilité, délai de fabrication, conditions de livraison, documentation technique, personnalisation. Présentation B2B/B2C. Deux actions : « Ajouter au panier » / « Demander une fabrication sur mesure ». **Prix, stock ou donnée indispensable manquant → vente directe désactivée, devis proposé. Ne jamais inventer.**

## 14. Nos services
USP en avant. Débit, taille, façonnage, découpe personnalisée, transformation, fabrication sur demande, tranches, statues, sculptures, piliers, escaliers, poutres en pierre, encadrements, arcs, voûtes, fontaines, éléments architecturaux, étude de projets spécifiques. Pierre de Castries et autres pierres ; pas de marbre ; ne pas promettre que tout est réalisable sans contrainte ; photos/vidéos authentiques ; CTA vers Vos projets.

## 15. Commander — B2C
Sélection, variantes, quantités, panier (ajout/modif/suppression), récapitulatif TTC, coordonnées, adresses facturation/livraison, retrait ou livraison, frais, paiement sécurisé, confirmation, e-mail, suivi. Commande sans compte ; espace client facultatif. **Paiements réels désactivés tant que données commerciales et prestataire non validés.**

## 16. Commander — B2B
Raison sociale, SIRET, responsable, adresses facturation/chantier, TVA intracom., référence chantier, produits, quantités, prix HT/TTC, bon de commande et plans joints, devis volumes, historique, renouvellement, comptes pros (validation si nécessaire). Architecture prête pour tarifs/remises/conditions pros (non inventés).

## 17. Livraison
À partir d'un certain montant, frais à la charge du client. Configuration administrable : minimum de commande, zones, frais, poids, volume, distance, destination, devis transport, retrait atelier (sous réserve). Zones commerciales déclarées (non garanties comme zones de livraison) : Gard, Hérault, Lozère, Aveyron, Côte d'Azur. Ne pas inventer montants/tarifs. Frais connus et acceptés avant validation.

## 18. Vos projets — devis
Titre « Réaliser votre projet (Devis) ». B2C : nom, prénom, e-mail, téléphone, localisation, type de projet, pierre, dimensions, quantité, description, budget (facultatif), date (facultatif), photos/plans/documents. B2B en plus : raison sociale, SIRET, fonction, référence et adresse chantier, quantités, contraintes techniques, cahier des charges, documents pros. Multi-fichiers ; validation serveur, taille, formats, anti-malware, stockage privé, anti-spam. Après envoi : enregistrer en base, référence unique, confirmation prospect, notification atelier, transmission CRM si connecté, suivi/relances. **Jamais de confirmation si non enregistré.**

## 19–23. Pages éditoriales
Réalisations : portfolio dynamique administrable, filtres (décoration, revêtements, piscines, salles de bain, cuisines, sculptures, éléments architecturaux, sur mesure, pro, particuliers), fiches détaillées ; rien d'inventé. Qui sommes-nous : textes historiques du site existant, rien d'inventé (dates, années, certifications). Savoir-faire : 10 étapes (besoin, faisabilité, sélection pierre, dimensions, découpe, taille, transformation, finitions, préparation, retrait/livraison), médias authentiques. Pourquoi nous choisir : avantages ; avis/références ultérieurs, jamais de faux témoignages/labels. Éco-responsabilité : uniquement informations confirmées ; aucune certification/bilan carbone inventé ; ne pas modifier les couleurs historiques.

## 24–25. Médias et captures
Optimiser WebP/AVIF et MP4, préserver originaux, ratios et couleurs, miniatures vidéo, pas d'étirement. Photos de réalisations ≠ fiches produits sans confirmation. Captures : jamais utilisées comme images du site ; recréer en composants ; extraire textes, produits, références, couleurs ; compléter catalogue et inventaire sans doublons.

## 26. CRM
Prospects, clients, profil B2B/B2C, coordonnées, entreprise, origine, devis, commandes, historique, statut, dernier contact, prochaine action, relances, consentements. Intégration future par API/webhook/CSV, **sans imposer de fournisseur**. Données des anciens clients : jamais publiées, jamais dans un fichier public du dépôt. RGPD et règles de prospection.

## 27. Administration sécurisée
Produits, catégories, sous-catégories, prix, variantes, stocks, produits phares, photos, vidéos, réalisations, commandes, devis, clients, comptes pros, livraison, contenus B2B/B2C, infos légales, horaires, coordonnées. Statuts brouillon/publié.

## 28. Design / UX
Pro, moderne, fidèle à l'identité ; responsive ; navigation intuitive ; bascule permanente ; catalogue lisible ; CTA visibles ; typographie lisible ; animations discrètes ; contrastes accessibles ; clavier ; formulaires clairs ; chargement rapide.

## 29. SEO
Axes (à valider par étude) : taille de pierre sur mesure, atelier pierre naturelle, fabrication, pierre de Castries, pierre naturelle Gard/Hérault, revêtements, éléments architecturaux, catégories, requêtes pros. Titres uniques, méta-descriptions, H1-H3, URL lisibles, maillage, alt, sitemap, robots.txt, canoniques, données structurées, SEO local, Core Web Vitals. Éviter la duplication B2B/B2C. Préserver les URL historiques ou 301. Ne pas cibler le marbre.

## 30. Analytics
GA4, Search Console, GTM si nécessaire. Mesurer : visites B2B/B2C, bascules, catégories, produits, recherches, paniers, débuts de commande, achats, devis, clics téléphone/e-mail, contacts pros. KPI : prospects, devis, conversion, transformation des devis, ventes, paniers moyens, CA attribué, fidélisation. Rapprochement CRM. Aucune performance initiale inventée. **Aucune donnée personnelle vers GA ; consentement respecté.**

## 31. Sécurité
HTTPS, authentification, droits, anti-spam, validation serveur, protection formulaires/fichiers/données clients, sauvegardes/restauration, injections, clés API sécurisées, paiement sécurisé, prix et commandes vérifiés côté serveur, notifications du prestataire vérifiées. Jamais de données bancaires stockées ; jamais de secret dans le dépôt.

## 32. Juridique
Mentions légales, confidentialité, cookies, CGV B2C, conditions B2B, livraison, retours, rétractation (dispositions produits personnalisés). Validation avant publication ; vérifier l'identité de la société exploitante.

## 33. Hébergement / migration
Actuel : Jimdo ; envisagé : Hostinger. Vérifier la compatibilité ; ne pas imposer de techno sans justification. Avant migration : inventaire des URL, sauvegarde, redirections, DNS, messageries préservées, préproduction, SSL, retour arrière. **Ne modifier ni domaine de production ni DNS sans autorisation explicite.**

## 34. Données attendues (ne bloquent pas le développement)
Prestations rentables, origine des clients, taux de transformation des devis, délais de fabrication, nombre de clients, paniers moyens, concurrents, capacité de production, portfolio, produits phares/vendus, avis, coordonnées anciens clients (jamais dans le dépôt), catalogue définitif, prix, stocks, dimensions, poids, finitions, photos/vidéos, conditions pros, montant minimum et tarifs de livraison, moyens de paiement. Contenus incomplets : brouillon ou informations vérifiées uniquement.

## 35. Priorités
1 Architecture · 2 Catalogue · 3 Conversion (devis, pièces jointes, prospects, panier, commandes B2B/B2C) · 4 Administration/infrastructure (admin, base, comptes, commandes, CRM, livraison, paiement en test) · 5 Optimisation (SEO, analytics, perf, sécurité, accessibilité, responsive) · 6 Finalisation (données, phares, portfolio, avis, conditions, tests, production après autorisation).

## 36–37. Règles de travail
Maintenir : ce fichier, `TODO.md`, `INVENTAIRE-CATALOGUE.md`, `products.json`, `AUDIT-FONCTIONNALITES.md`, `README.md`. Comparer, corriger les écarts par priorité, développer concrètement, **tester avant de dire « terminé », ne jamais simuler une fonctionnalité non connectée à son backend, paiements/commandes réels désactivés tant que non validés, aucune mise en production sans autorisation explicite.** Fin de session : modifications, fonctionnalités terminées, tests, anomalies, données manquantes, prochaines étapes.

**Principe fondamental :** deux véritables sites complets en un, deux expériences commerciales B2B et B2C, une identité, un domaine, une infrastructure commune.

---

## 38. Refonte visuelle et simplification de l'interface (instructions du client — complètent le cahier, ne le remplacent pas)

**Statut : direction artistique VALIDÉE par le client (accueils B2C/B2B). Étape 2 livrée : toutes les pages intérieures (B2C et B2B) reprennent l'identité : bandeau de titre sable, cartes à filet noir, piliers « pourquoi nous choisir », fiches produit, formulaires, panier et commande, pied de page.**

1. **Couleurs et identité** — conserver l'identité originale ; ne pas inventer de palette. Les captures du site original ne montrant que le blanc, le texte anthracite (#323335) et le logo noir, le client a fourni un **échantillon de pierre** : couleur retenue **en aplat lisse** = `#DEBD8F` (moyenne mesurée), avec **noir et blanc**. Nuances claire / intermédiaire / foncée calculées à partir de cette couleur. Toutes les couleurs sont centralisées dans des variables CSS (`--c-sand`, `--c-sand-soft`, `--c-sand-mid`, `--c-sand-deep`, `--c-sand-ink`, `--c-black`, `--c-text`, `--c-white`, `--c-line`) en tête de `public/assets/style.css`. Logo original valorisé (en-tête, pied de page en version inversée sur fond noir). Polices auto-hébergées (Playfair Display pour les titres, comme sur le site original, et Source Sans 3), sans appel à Google. Contrastes texte/fond vérifiés (≥ 7:1).
2. **Direction artistique** — professionnelle, authentique, chaleureuse, élégante, moderne, artisanale, orientée vente et sur mesure ; pierre naturelle et savoir-faire au centre ; moins d'espaces blancs et de blocs répétitifs ; photographies + textes courts + appels à l'action. France Pierre et Perles de Pierres : référence de qualité de présentation uniquement, sans copie d'identité.
3. **En-tête simplifié** — Accueil · Nos offres (Nos produits, Nos services) · Commander · Nos réalisations · L'atelier (Qui sommes-nous ?, Notre savoir-faire, Pourquoi nous choisir ?) · Contact ; bouton distinct « Réaliser votre projet (Devis) » → page Vos projets ; bouton permanent Particuliers | Professionnels. Aucune page supprimée (regroupement en menus déroulants). En-tête réduit (≈ 66 px sur ordinateur, ≈ 61 px sur mobile).
4. **Vidéos** — la première vidéo (« La pierre façonnée selon vos projets ») est retirée des deux accueils sans être remplacée ; le fichier original et sa fiche médias sont conservés ; la seconde vidéo (savoir-faire / finition) reste sur Notre savoir-faire et Nos services.
5. **Accueil en sept sections** — (1) bannière « Nos pierres, votre projet. » ; (2) catégories de produits ; (3) taille de pierre sur mesure et fabrication à la demande ; (4) produits phares (masqué tant que vide) ; (5) nos réalisations ; (6) pourquoi nous choisir (savoir-faire, notoriété, durabilité, avis clients masqués tant que vides) ; (7) réaliser votre projet et contact. Informations secondaires renvoyées vers les pages dédiées.
6. **B2C / B2B** — deux compositions distinctes : B2C = inspiration, esthétique, décoration, aménagement, personnalisation (bannière sable, tuiles de catégories, parcours en trois étapes) ; B2B = expertise technique, capacités, plans, commandes professionnelles (bannière noire, index du catalogue avec fiches techniques, bloc capacités / pour un chiffrage efficace).
7. **Conservation** — catalogue, panier, commandes B2B/B2C, comptes, administration, stocks, devis, fichiers, prospects, virement bancaire, livraison, SEO et sécurité inchangés ; commandes et paiements réels toujours désactivés (boutique en TEST).
8. **Validation** — quatre aperçus (accueil B2C et B2B, ordinateur et mobile) soumis au client avant de poursuivre la refonte des autres pages. Aucune mise en production.
