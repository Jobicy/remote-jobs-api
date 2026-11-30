<?php
require __DIR__ . '/http.php';
try {
    $id = $argv[1] ?? '';
    if (count($argv) !== 2 || !preg_match('/^[1-9][0-9]{0,15}$/D', $id) ||
        (strlen($id) === 16 && strcmp($id, '9007199254740991') > 0)) {
        throw new InvalidArgumentException('Usage: php examples/job.php JOB_ID (1–9007199254740991)');
    }
    $data = jobicy_request('https://jobicy.com/api/jobs?' . http_build_query(['jobId'=>$id]));
    if (count($data['jobs']) !== 1 || (string) $data['jobs'][0]['id'] !== $id) {
        throw new RuntimeException('Invalid single-job response');
    }
    echo json_encode($data['jobs'][0], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) . "\n";
} catch (Throwable $error) {
    if ($error->getCode() === 404 || $error->getCode() === 410) {
        echo json_encode(['id'=>(int)$id, 'status'=>$error->getCode() === 410 ? 'closed' : 'unknown', 'error'=>$error->getMessage()], JSON_THROW_ON_ERROR) . "\n";
    } else {
        fwrite(STDERR, $error->getMessage() . "\n");
        exit(1);
    }
}
