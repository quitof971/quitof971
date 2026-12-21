<?php
// Copier vers storage/config.local.php (HORS dépôt, hors dossier public). Ne jamais commiter de secret.
return [
  // Génération : php -r "echo password_hash('MOT_DE_PASSE_LONG', PASSWORD_DEFAULT);"
  'admin_password_hash' => '',          // vide = administration désactivée (sûr par défaut)
  'admin_user'          => 'admin',
  'notify_email'        => '',          // adresse de l'atelier qui reçoit les notifications
  'mail_from'           => '',          // expéditeur (domaine du site pour éviter le spam)
  'mail_enabled'        => false,       // true seulement après test réel de mail() / SMTP sur l'hébergement
  'base_url'            => 'https://www.atelierfarrusseng.fr',
  'webhook_url'         => '',          // futur CRM (POST JSON signé HMAC) — non imposé
  'webhook_secret'      => '',
];
