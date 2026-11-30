<?php

require __DIR__ . '/http.php';
try {
    $params = ['count'=>10, 'level'=>'senior', 'type'=>'full-time', 'tag'=>'python', 'order'=>'match'];
    $data = jobicy_request('https://jobicy.com/api/jobs?' . http_build_query($params));
    echo 'Found ' . count($data['jobs']) . " jobs\n";
    print_r($data['jobs']);
    // Jobs include companySlug, expiryDate, jobLevelSlugs and jobTypeSlugs.
    echo 'Next cursor: ' . ($data['nextCursor'] ?? 'none') . "\n";
} catch (Throwable $error) {
    fwrite(STDERR, $error->getMessage() . "\n");
    exit(1);
}
