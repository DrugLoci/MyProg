<?php
// api/comments.php — приём и выдача комментариев
// Храним в JSON-файле рядом.

header('Content-Type: application/json; charset=utf-8');

$dataFile = __DIR__ . '/comments.json';

// Создаём файл, если его нет
if (!file_exists($dataFile)) {
    file_put_contents($dataFile, "[]");
}

// ---------- GET: отдаём все комментарии ----------
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $raw = file_get_contents($dataFile);
    $comments = json_decode($raw, true);
    if (!is_array($comments)) $comments = [];

    // Новые сверху
    $comments = array_reverse($comments);

    echo json_encode([
        'ok' => true,
        'count' => count($comments),
        'comments' => $comments,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// ---------- POST: добавляем комментарий ----------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Принимаем и JSON, и form-data
    $input = file_get_contents('php://input');
    $body = json_decode($input, true);
    if (!is_array($body)) {
        $body = $_POST;
    }

    $name = trim($body['name'] ?? '');
    $text = trim($body['comment'] ?? '');

    // Валидация
    if ($name === '' || mb_strlen($name) > 60) {
        http_response_code(422);
        echo json_encode(['ok' => false, 'error' => 'Укажите имя (до 60 символов).']);
        exit;
    }
    if ($text === '' || mb_strlen($text) < 5 || mb_strlen($text) > 1000) {
        http_response_code(422);
        echo json_encode(['ok' => false, 'error' => 'Комментарий должен быть от 5 до 1000 символов.']);
        exit;
    }

    // Читаем существующие
    $raw = file_get_contents($dataFile);
    $comments = json_decode($raw, true);
    if (!is_array($comments)) $comments = [];

    $newComment = [
        'id' => uniqid('c_', true),
        'name' => htmlspecialchars($name, ENT_QUOTES, 'UTF-8'),
        'text' => htmlspecialchars($text, ENT_QUOTES, 'UTF-8'),
        'date' => date('Y-m-d H:i:s'),
    ];

    $comments[] = $newComment;

    // Атомарная запись
    $tmp = $dataFile . '.tmp';
    file_put_contents($tmp, json_encode($comments, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    rename($tmp, $dataFile);

    // Отдаём новый список (новые сверху)
    $sorted = array_reverse($comments);
    echo json_encode([
        'ok' => true,
        'count' => count($sorted),
        'comments' => $sorted,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Всё остальное — 405
http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Метод не поддерживается']);
