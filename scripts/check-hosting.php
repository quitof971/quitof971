<?php
// Diagnostic CLI de compatibilité hébergement. Usage : php scripts/check-hosting.php (code retour 1 si un contrôle est bloquant)
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require dirname(__DIR__) . '/public/api/_lib.php'; require dirname(__DIR__) . '/public/admin/_lib.php';
$bad = 0; foreach (hosting_checks() as $c) { echo str_pad(['ok' => 'OK  ', 'warn' => 'WARN', 'fail' => 'FAIL'][$c['status']], 5) . $c['label'] . ' — ' . $c['detail'] . "\n"; if ($c['status'] === 'fail') $bad++; }
exit($bad ? 1 : 0);
