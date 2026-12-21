<?php
// Copier vers storage/config.local.php (HORS dépôt, hors dossier public). Ne jamais commiter de secret.
return [
  // Génération : php -r "echo password_hash('MOT_DE_PASSE_LONG', PASSWORD_DEFAULT);"
  'admin_password_hash' => '',          // vide = administration désactivée (sûr par défaut)
  'admin_user'          => 'admin',
  'notify_email'        => '',          // adresse de l'atelier qui reçoit les notifications
  'mail_from'           => '',          // expéditeur (domaine du site pour éviter le spam)
  'mail_enabled'        => false,       // true seulement après test réel de mail() / SMTP sur l'hébergement
  'mail_transport'      => 'mail',      // 'mail' (défaut) | 'log' = DÉVELOPPEMENT : écrit des .eml dans storage/mail-dev, rien n'est envoyé
  'payment_mode'        => 'off',       // off (défaut) | test (paiement SIMULÉ) | live (futur prestataire validé)
  'payment_webhook_secret' => '',       // secret HMAC des notifications du prestataire (mode live)
  'base_url'            => 'https://www.atelierfarrusseng.fr',
  'webhook_url'         => '',          // futur CRM (POST JSON signé HMAC) — non imposé
  'webhook_secret'      => '',
];
