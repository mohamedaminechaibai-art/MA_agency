<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Admin accounts are NOT seeded from code. Use: php artisan admin:create
        $this->call(DemoSeeder::class);
    }
}
