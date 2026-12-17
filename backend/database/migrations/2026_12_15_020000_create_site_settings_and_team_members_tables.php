<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('role', 120)->nullable();
            $table->text('bio')->nullable();
            $table->string('photo_path')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        $now = now();
        DB::table('site_settings')->insert([
            ['key' => 'phone', 'value' => '+213 660 00 00 00', 'created_at' => $now, 'updated_at' => $now],
            ['key' => 'email', 'value' => 'hello@mapointhome.com', 'created_at' => $now, 'updated_at' => $now],
            ['key' => 'address', 'value' => '24 Rue de la Liberté, Batna, Algeria', 'created_at' => $now, 'updated_at' => $now],
        ]);

        DB::table('team_members')->insert([
            ['name' => 'Mehdi Alaoui', 'role' => 'Founder & owner', 'bio' => 'Started MA point Home in 2014 with one office and a simple rule: listen first.', 'sort_order' => 1, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'Amina Saidi', 'role' => 'Head of sales', 'bio' => 'Leads visits and price talks. Ten years with families in Batna.', 'sort_order' => 2, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'Karim Errahmani', 'role' => 'Rentals manager', 'bio' => 'Finds and checks rental apartments. Answers calls all day.', 'sort_order' => 3, 'created_at' => $now, 'updated_at' => $now],
            ['name' => 'Salma Oubouhou', 'role' => 'Papers & contracts', 'bio' => 'Keeps every document clear and every sale safe.', 'sort_order' => 4, 'created_at' => $now, 'updated_at' => $now],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('team_members');
        Schema::dropIfExists('site_settings');
    }
};
