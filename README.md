# Atelier Farrusseng — deux sites en un (B2C / B2B)

Exigences : `CAHIER-DES-CHARGES-WEB-PREMIUM.md` · état : `AUDIT-FONCTIONNALITES.md` · à faire : `TODO.md` · catalogue : `INVENTAIRE-CATALOGUE.md`.

- `/particuliers/` et `/professionnels/` : pages générées (`scripts/build.mjs`), bascule permanente, base de données commune dans `public/data/`.
- PHP 8 + SQLite : `public/api/quote.php` (devis), `public/admin/` (administration), `public/produit.php` (fiches produits), `public/sitemap.php`.
- Données privées dans `storage/` (hors dépôt, hors dossier public).

```bash
python3 scripts/optimize-media.py        # médias optimisés depuis media-originals/
node scripts/build.mjs                   # génère les pages
cp config.example.php storage/config.local.php   # puis renseigner (mot de passe admin hashé, e-mails)
php -S localhost:8123 -t public scripts/dev-router.php
```
Commande en ligne : `storage/config.local.php` → `payment_mode` = `off` (défaut) | `test` (paiement simulé) | `live` (réservé à un futur prestataire validé). Voir `config.example.php`.
Boutique et paiement désactivés (`public/data/site.json` → `shop.enabled=false`) : tout passe par devis.

## Outils
```bash
node scripts/build.mjs                 # régénère les pages statiques et public/data/_layout.json (gabarit partagé avec les fiches produit)
php scripts/check-hosting.php          # diagnostic de compatibilité hébergement (aussi dans l'admin : « Diagnostic hébergement »)
php scripts/cron-expire.php            # à planifier (cron) : expire les commandes non payées et restitue le stock
```
Prévisualisation locale : `php -S localhost:8123 -t public scripts/dev-router.php`. Les captures de contrôle (ordinateur + mobile) se régénèrent localement dans `previsualisation/` (dossier ignoré par git).
