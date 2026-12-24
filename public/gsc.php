<?php
// Fichier de vérification Google Search Console : servi UNIQUEMENT si son nom correspond à celui saisi dans l'administration (Paramètres).
declare(strict_types=1);
$S = json_decode((string)file_get_contents(__DIR__ . '/data/site.json'), true) ?: [];
$f = (string)($_GET['f'] ?? ''); $want = (string)($S['gscFile'] ?? '');
if ($want === '' || !hash_equals($want, $f) || !preg_match('/^google[a-z0-9]{8,40}\.html$/', $f)) { http_response_code(404); exit; }
header('Content-Type: text/html; charset=utf-8'); echo 'google-site-verification: ' . $f;
