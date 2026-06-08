<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$config = require __DIR__ . '/config.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$message = trim($data['message'] ?? '');

if ($name === '' || $email === '' || $message === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Please fill in all fields.']);
    exit;
}

$messengerSent = false;
$messengerKey = trim($config['messenger_api_key'] ?? '');

if ($messengerKey !== '') {
    $body = "New portfolio message\n\n";
    $body .= "From: {$name}\n";
    $body .= "Email: {$email}\n\n";
    $body .= $message;
    $text = rawurlencode($body);
    $url = "https://api.callmebot.com/facebook/send.php?apikey={$messengerKey}&text={$text}";

    $context = stream_context_create([
        'http' => [
            'timeout' => 10,
            'ignore_errors' => true,
        ],
    ]);

    $response = @file_get_contents($url, false, $context);
    $messengerSent = $response !== false;
}

echo json_encode([
    'ok' => $messengerSent,
    'messenger' => $messengerSent,
]);
