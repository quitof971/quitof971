# Atelier Farrusseng — site B2C / B2B

Site statique : particuliers à `/`, professionnels à `/pro/`, base de données commune dans `public/data/`.

```bash
python3 scripts/optimize-media.py   # WebP/AVIF/MP4 depuis media-originals/ (originaux conservés)
node scripts/build.mjs              # génère les pages
cd public && python3 -m http.server 8000
```
- Contacts, horaires, mentions : `public/data/site.json` ; services et ouvrages : `public/data/services.json`.
- Galerie : `public/data/media.json` (ajout sans modifier le code, ou via `/admin/`).
- Catalogue : `public/data/products.json` ; sans prix → « Demander un devis ».
- Voir `TODO.md` et `INVENTAIRE-CATALOGUE.md`.
