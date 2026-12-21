# TODO — Atelier Farrusseng

## Bloquant : catalogue existant inaccessible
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
- Adresse e-mail ou endpoint de réception des devis (`public/data/site.json`, sinon le formulaire affiche « non configuré »).
- Coordonnées, mentions légales, textes commerciaux définitifs, produits phares, prix, stocks, délais.
- Protéger `/admin/` (authentification côté hébergement) avant mise en ligne ; l'admin actuel est hors ligne (export JSON).

## Technique
- Aucun panier / paiement : tout produit sans prix affiche « Demander un devis » ; la logique d'achat actif existe seulement si `price` est renseigné.
- `Commander` (produit avec prix) n'est relié à aucun paiement : à brancher.
- Le projet « existant » mentionné dans le brief n'existait pas dans le dépôt (seul un README) : la structure du site a été créée ici.
