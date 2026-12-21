<?php
// Tâche planifiée (cron Hostinger, ex. toutes les 15 min) : expire les commandes non payées dont la réservation est échue et restitue le stock.
// Usage : php scripts/cron-expire.php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require dirname(__DIR__) . '/public/api/_lib.php'; require dirname(__DIR__) . '/public/api/_orders.php';
echo release_expired(db()) . " commande(s) expirée(s)\n";
