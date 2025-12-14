<?php
header('Content-Type: application/json');
date_default_timezone_set('Europe/Kyiv');
$immediateFile = __DIR__ . '/immediate_events.json';
$batchFile = __DIR__ . '/batch_events.json';
if (!file_exists($immediateFile)) {
    file_put_contents($immediateFile, json_encode([], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}
if (!file_exists($batchFile)) {
    file_put_contents($batchFile, json_encode([], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}
$immediate = json_decode(file_get_contents($immediateFile), true);
$batch = json_decode(file_get_contents($batchFile), true);
if (!$immediate) {
    $immediate = [];
}
if (!$batch) {
    $batch = [];
}
$result = [
    'immediate' => $immediate,
    'batch' => $batch
];
if (isset($_GET['clear']) && $_GET['clear'] == '1') {
    file_put_contents($immediateFile, json_encode([], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    file_put_contents($batchFile, json_encode([], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}
echo json_encode($result);