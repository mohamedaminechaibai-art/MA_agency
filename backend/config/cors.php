<?php

$envOrigins = array_merge(
    explode(',', (string) env('FRONTEND_URL', '')),
    explode(',', (string) env('ALLOWED_ORIGINS', ''))
);

$origins = array_values(array_unique(array_filter(array_map(
    fn ($url) => rtrim(trim($url), '/'),
    array_merge($envOrigins, [
        'https://maagency-production.up.railway.app',
        'http://127.0.0.1:5173',
        'http://localhost:5173',
    ])
))));

return [

    /*
    | Only the React app may call the API from a browser.
    */
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => $origins,

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 3600,

    'supports_credentials' => false,

];