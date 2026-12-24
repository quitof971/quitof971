<?php
declare(strict_types=1);
require __DIR__ . '/_lib.php'; require __DIR__ . '/_orders.php';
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
  session_regenerate_id(true); $_SESSION['acc'] = (int)$a['id']; $_SESSION['v'] = (int)$a['pw_changed_at']; json_out(['ok' => true]);
}
// ---- Réinitialisation du mot de passe : jeton aléatoire à usage unique (seul son hash est stocké), valable 1 h, réponse identique que le compte existe ou non ----
if ($act === 'reset-request') {
  if (!cfg('mail_enabled')) json_out(['ok' => false, 'error' => 'L’envoi d’e-mails n’est pas configuré sur ce site : contactez l’atelier pour réinitialiser votre mot de passe.'], 503);
  if (rate_limited('reset', 5, 3600)) json_out(['ok' => false, 'error' => 'Trop de demandes. Réessayez plus tard.'], 429);
  $email = mb_strtolower($g('email')); $a = null; if (filter_var($email, FILTER_VALIDATE_EMAIL)) { $q = $pdo->prepare("SELECT * FROM accounts WHERE email=? AND status='active'"); $q->execute([$email]); $a = $q->fetch() ?: null; }
  if ($a) {
    $tok = bin2hex(random_bytes(24)); $pdo->prepare('UPDATE password_resets SET used_at=? WHERE account_id=? AND used_at IS NULL')->execute([gmdate('c'), $a['id']]);
    $pdo->prepare('INSERT INTO password_resets(account_id,token_hash,expires_at,created_at) VALUES(?,?,?,?)')->execute([$a['id'], hash('sha256', $tok), time() + 3600, gmdate('c')]);
    $sp = $a['profile'] === 'B2B' ? 'professionnels' : 'particuliers';
    queue_mail($a['email'], 'Réinitialisation de votre mot de passe — Atelier Farrusseng', "Bonjour,\n\nVous avez demandé à réinitialiser votre mot de passe. Ce lien est valable 1 heure et ne sert qu'une fois :\n" . site_url("$sp/mon-compte/?reset=$tok") . "\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message : votre mot de passe reste inchangé.\n\nAtelier Farrusseng", 'password_reset');
  }
  json_out(['ok' => true, 'message' => 'Si un compte actif correspond à cet e-mail, un message contenant un lien valable 1 heure vient d’être envoyé.']);
}
if ($act === 'reset-confirm') {
  if (rate_limited('resetc', 10, 3600)) json_out(['ok' => false, 'error' => 'Trop de tentatives.'], 429);
  $pw = (string)($in['password'] ?? ''); if (mb_strlen($pw) < 10) json_out(['ok' => false, 'error' => 'Mot de passe : 10 caractères minimum.'], 422);
  $q = $pdo->prepare('SELECT * FROM password_resets WHERE token_hash=? AND used_at IS NULL AND expires_at>?'); $q->execute([hash('sha256', (string)($in['token'] ?? '')), time()]); $r = $q->fetch();
  if (!$r) json_out(['ok' => false, 'error' => 'Lien invalide ou expiré. Refaites une demande.'], 400);
  $pdo->prepare('UPDATE accounts SET password_hash=?, pw_changed_at=pw_changed_at+1 WHERE id=?')->execute([password_hash($pw, PASSWORD_DEFAULT), $r['account_id']]);
  $pdo->prepare('UPDATE password_resets SET used_at=? WHERE account_id=? AND used_at IS NULL')->execute([gmdate('c'), $r['account_id']]);
  json_out(['ok' => true, 'message' => 'Mot de passe modifié. Vous pouvez vous connecter.']);
}
if ($act === 'logout') { session_destroy(); json_out(['ok' => true]); }
$aid = (int)($_SESSION['acc'] ?? 0); $s = $pdo->prepare("SELECT * FROM accounts WHERE id=? AND status='active'"); $s->execute([$aid]); $a = $s->fetch();
if ($a && (int)($_SESSION['v'] ?? -1) !== (int)$a['pw_changed_at']) { session_destroy(); $a = false; } // version du mot de passe changée depuis : session ancienne invalidée
if (!$a) json_out(['ok' => false, 'error' => 'Non connecté.'], 401);
if ($act === 'me') { $o = $pdo->prepare('SELECT id,reference,status,total,test,created_at,items,payment_method,tracking_token,cancel_reason FROM orders WHERE account_id=? ORDER BY id DESC LIMIT 100'); $o->execute([$aid]);
  json_out(['ok' => true, 'account' => ['email' => $a['email'], 'profile' => $a['profile'], 'firstname' => $a['firstname'], 'lastname' => $a['lastname'], 'company' => $a['company']], 'orders' => array_map(fn($r) => ['reference' => $r['reference'], 'status' => $r['status'], 'total' => $r['total'], 'method' => $r['payment_method'], 'paid' => order_paid_cents($pdo, (int)$r['id']) / 100, 'token' => $r['tracking_token'], 'cancelReason' => $r['cancel_reason'], 'test' => (bool)$r['test'], 'created' => $r['created_at'], 'items' => array_map(fn($l) => ['id' => $l['id'], 'variant' => $l['variant'] ?? null, 'name' => $l['name'], 'qty' => $l['qty']], json_decode($r['items'], true))], $o->fetchAll())]); }
json_out(['ok' => false, 'error' => 'Action inconnue.'], 400);
