<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php';
// Espace client facultatif. B2C : actif immédiatement. B2B : en attente de validation par l'atelier avant connexion.
header('Cache-Control: no-store');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || ($_SERVER['HTTP_X_AF'] ?? '') !== '1') json_out(['ok' => false, 'error' => 'Requête invalide.'], 400);
session_name('af_user'); session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']), 'path' => '/']); session_start();
$in = json_decode((string)file_get_contents('php://input'), true) ?: []; $pdo = db(); $act = (string)($in['action'] ?? ''); $g = fn(string $k, int $m = 200) => clean($in[$k] ?? '', $m);
if ($act === 'register') {
  if (rate_limited('register', 5, 3600)) json_out(['ok' => false, 'error' => 'Trop de tentatives.'], 429);
  $pro = ($in['audience'] ?? '') === 'b2b'; $email = mb_strtolower($g('email')); $pw = (string)($in['password'] ?? ''); $err = [];
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $err[] = 'E-mail invalide.'; if (mb_strlen($pw) < 10) $err[] = 'Mot de passe : 10 caractères minimum.';
  if ($g('firstname') === '' || $g('lastname') === '') $err[] = 'Nom et prénom requis.'; if (empty($in['consent'])) $err[] = 'Le consentement est requis.';
  $siret = preg_replace('/\s/', '', $g('siret', 20)); if ($pro && (!preg_match('/^\d{14}$/', $siret) || $g('company') === '')) $err[] = 'Raison sociale et SIRET (14 chiffres) requis.';
  if ($err) json_out(['ok' => false, 'error' => implode(' ', $err)], 422);
  try { $pdo->prepare('INSERT INTO accounts(email,password_hash,profile,firstname,lastname,company,siret,vat_number,status,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)')->execute([$email, password_hash($pw, PASSWORD_DEFAULT), $pro ? 'B2B' : 'B2C', $g('firstname', 100), $g('lastname', 100), $pro ? $g('company') : null, $pro ? $siret : null, $pro ? strtoupper($g('vat', 20)) : null, $pro ? 'pending' : 'active', gmdate('c')]); }
  catch (PDOException $e) { json_out(['ok' => false, 'error' => 'Un compte existe déjà avec cet e-mail.'], 409); }
  json_out(['ok' => true, 'pending' => $pro, 'message' => $pro ? 'Demande enregistrée : votre compte professionnel sera activé après validation par l’atelier.' : 'Compte créé. Vous pouvez vous connecter.']);
}
if ($act === 'login') {
  if (rate_limited('ulogin', 10, 900)) json_out(['ok' => false, 'error' => 'Trop de tentatives, patientez.'], 429);
  $s = $pdo->prepare('SELECT * FROM accounts WHERE email=?'); $s->execute([mb_strtolower($g('email'))]); $a = $s->fetch();
  if (!$a || !password_verify((string)($in['password'] ?? ''), $a['password_hash'])) json_out(['ok' => false, 'error' => 'Identifiants incorrects.'], 401);
  if ($a['status'] === 'pending') json_out(['ok' => false, 'error' => 'Compte en attente de validation par l’atelier.'], 403);
  if ($a['status'] !== 'active') json_out(['ok' => false, 'error' => 'Compte suspendu. Contactez l’atelier.'], 403);
  session_regenerate_id(true); $_SESSION['acc'] = (int)$a['id']; json_out(['ok' => true]);
}
if ($act === 'logout') { session_destroy(); json_out(['ok' => true]); }
$aid = (int)($_SESSION['acc'] ?? 0); $s = $pdo->prepare("SELECT * FROM accounts WHERE id=? AND status='active'"); $s->execute([$aid]); $a = $s->fetch();
if (!$a) json_out(['ok' => false, 'error' => 'Non connecté.'], 401);
if ($act === 'me') { $o = $pdo->prepare('SELECT reference,status,total,test,created_at,items FROM orders WHERE account_id=? ORDER BY id DESC LIMIT 100'); $o->execute([$aid]);
  json_out(['ok' => true, 'account' => ['email' => $a['email'], 'profile' => $a['profile'], 'firstname' => $a['firstname'], 'lastname' => $a['lastname'], 'company' => $a['company']], 'orders' => array_map(fn($r) => ['reference' => $r['reference'], 'status' => $r['status'], 'total' => $r['total'], 'test' => (bool)$r['test'], 'created' => $r['created_at'], 'items' => array_map(fn($l) => ['id' => $l['id'], 'name' => $l['name'], 'qty' => $l['qty']], json_decode($r['items'], true))], $o->fetchAll())]); }
json_out(['ok' => false, 'error' => 'Action inconnue.'], 400);
