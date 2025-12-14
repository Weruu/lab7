<?php
header('Content-Type: application/json');
date_default_timezone_set('Europe/Kyiv');
$input = file_get_contents('php://input');
if (!$input) {
    echo json_encode(['status' => 'no data']);
    exit;
}
$event = json_decode($input, true);
if (!$event) {
    echo json_encode(['status' => 'bad json']);
    exit;
}
$event['serverTime'] = date('Y-m-d H:i:s');
$file = __DIR__ . '/immediate_events.json';
if (!file_exists($file)) {
    file_put_contents($file, json_encode([], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}
$data = json_decode(file_get_contents($file), true);
if (!$data) {
    $data = [];
}
$data[] = $event;
file_put_contents($file, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
echo json_encode(['status' => 'ok']);