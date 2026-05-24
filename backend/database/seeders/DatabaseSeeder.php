<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Gender;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        Gender::factory()->createMany([
            ['gender' => 'Male'],
            ['gender' => 'Female'],
            ['gender' => 'Prefer Not to Say']
        ]);

        $birthDate = fake()->date();
        $age = date_diff(date_create($birthDate), date_create('now'))->y;

        // ADMIN ACCOUNT
        User::factory()->create([
            'first_name' => 'System',
            'middle_name' => null,
            'last_name' => 'Admin',
            'suffix_name' => null,
            'gender_id' => Gender::inRandomOrder()->first()->gender_id,
            'birth_date' => $birthDate,
            'age' => $age,
            'username' => 'admin123',

            // HASHED PASSWORD
            'password' => Hash::make('admin123'),

            // ROLE
            'role' => 'admin'
        ]);

        // NORMAL USER ACCOUNT
        User::factory()->create([
            'first_name' => 'John',
            'middle_name' => 'Santos',
            'last_name' => 'Doe',
            'suffix_name' => null,
            'gender_id' => Gender::inRandomOrder()->first()->gender_id,
            'birth_date' => $birthDate,
            'age' => $age,
            'username' => 'johndoe',

            // HASHED PASSWORD
            'password' => Hash::make('johndoe'),

            // ROLE
            'role' => 'user'
        ]);

        User::factory(1)->create();
    }
}
