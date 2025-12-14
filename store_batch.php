<?php
header('Content-Type: application/json');
date_default_timezone_set('Europe/Kyiv');
$input = file_get_contents('php://input');
if (!$input) {
    echo json_encode(['status' => 'no data']);
    exit;
}
$events = json_decode($input, true);
if (!is_array($events)) {
    echo json_encode(['status' => 'bad json']);
    exit;
}

$file = __DIR__ . '/batch_events.json';
if (!file_exists($file)) {
    file_put_contents($file, json_encode([], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}
$data = json_decode(file_get_contents($file), true);
if (!$data) {
    $data = [];
}
foreach ($events as $ev) {
    if (isset($ev['number']) && isset($ev['message']) && isset($ev['localTime'])) {
        $data[] = $ev;
    }
}
file_put_contents($file, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
echo json_encode(['status' => 'ok']);