<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class CreateAdmin extends Command
{
    protected $signature = 'admin:create
        {--name= : Admin name}
        {--email= : Admin email}
        {--password= : Admin password (leave empty to be asked)}';

    protected $description = 'Create or update an admin account. Credentials are stored only in the database.';

    public function handle(): int
    {
        $name = $this->option('name') ?: $this->ask('Admin name', 'Administrator');
        $email = $this->option('email') ?: $this->ask('Admin email');
        $password = $this->option('password') ?: $this->secret('Admin password (min 10 characters)');
        $confirm = $this->option('password') ? $password : $this->secret('Repeat the password');

        $validator = Validator::make(
            ['name' => $name, 'email' => $email, 'password' => $password, 'password_confirmation' => $confirm],
            [
                'name' => ['required', 'string', 'max:120'],
                'email' => ['required', 'email', 'max:180'],
                'password' => ['required', 'string', 'min:10', 'confirmed'],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $admin = User::updateOrCreate(
            ['email' => $email],
            ['name' => $name, 'password' => Hash::make($password), 'is_admin' => true],
        );

        $this->info(($admin->wasRecentlyCreated ? 'Admin created: ' : 'Admin updated: ').$email);

        return self::SUCCESS;
    }
}
