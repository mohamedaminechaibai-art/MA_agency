<?php

namespace Database\Seeders;

use App\Models\Property;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    /**
     * Example rows so the site is not empty on the first run.
     * Edit or delete them from the admin panel.
     */
    public function run(): void
    {
        $properties = [
            [
                'title' => 'Blue Horizon Family Villa', 'purpose' => 'sale', 'type' => 'Villa',
                'price' => 485000, 'address' => '12 Palm Grove Street', 'city' => 'Batna', 'country' => 'Algeria',
                'latitude' => 35.5559, 'longitude' => 6.1741,
                'bedrooms' => 5, 'bathrooms' => 4, 'rooms' => 9, 'area' => 420,
                'description' => 'A bright villa with a wide garden, a private pool and space for the whole family. Close to schools and the beach road.',
                'is_featured' => true,
            ],
            [
                'title' => 'Modern Garden House', 'purpose' => 'sale', 'type' => 'House',
                'price' => 310000, 'address' => '45 Olive Avenue', 'city' => 'Constantine', 'country' => 'Algeria',
                'latitude' => 36.365, 'longitude' => 6.6147,
                'bedrooms' => 4, 'bathrooms' => 3, 'rooms' => 7, 'area' => 280,
                'description' => 'Quiet family house with a green garden, a large kitchen and a garage for two cars.',
                'is_featured' => true,
            ],
            [
                'title' => 'Light Stone Duplex', 'purpose' => 'sale', 'type' => 'Duplex',
                'price' => 265000, 'address' => '8 Cedar Lane', 'city' => 'Algiers', 'country' => 'Algeria',
                'latitude' => 36.7538, 'longitude' => 3.0588,
                'bedrooms' => 3, 'bathrooms' => 2, 'rooms' => 6, 'area' => 210,
                'description' => 'Two floors, a sunny terrace and warm stone walls. Ready to move in.',
                'video_url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
            ],
            [
                'title' => 'City View Apartment', 'purpose' => 'rent', 'type' => 'Apartment',
                'price' => 1200, 'address' => '3 Marina Tower, Floor 14', 'city' => 'Batna', 'country' => 'Algeria',
                'latitude' => 35.5559, 'longitude' => 6.1741,
                'bedrooms' => 2, 'bathrooms' => 2, 'rooms' => 4, 'area' => 110,
                'description' => 'Furnished apartment with a wide window view, a gym in the building and parking.',
                'is_featured' => true,
            ],
            [
                'title' => 'Garden Studio for Rent', 'purpose' => 'rent', 'type' => 'Studio',
                'price' => 550, 'address' => '22 Rose Street', 'city' => 'Setif', 'country' => 'Algeria',
                'latitude' => 36.1911, 'longitude' => 5.4137,
                'bedrooms' => 1, 'bathrooms' => 1, 'rooms' => 2, 'area' => 55,
                'description' => 'Small studio with a private entrance and a shared garden. Bills included.',
            ],
            [
                'title' => 'Terrace Family Apartment', 'purpose' => 'rent', 'type' => 'Apartment',
                'price' => 980, 'address' => '61 Almond Road', 'city' => 'Biskra', 'country' => 'Algeria',
                'latitude' => 34.85, 'longitude' => 5.7333,
                'bedrooms' => 3, 'bathrooms' => 2, 'rooms' => 5, 'area' => 140,
                'description' => 'Family apartment with a large terrace and a bright living room. Long stay welcome.',
            ],
        ];

        foreach ($properties as $row) {
            Property::updateOrCreate(['title' => $row['title']], $row);
        }

        $testimonials = [
            ['name' => 'Sara Benali', 'role' => 'Bought a family villa', 'comment' => 'They listened to what my family needed and found the right home in two weeks. Very warm team.'],
            ['name' => 'Youssef Karim', 'role' => 'Rented an apartment', 'comment' => 'Clear price, no hidden cost and a quick answer every time I called. I felt safe from day one.'],
            ['name' => 'Leila Mansour', 'role' => 'Sold her house', 'comment' => 'They handled the photos, the visits and the papers. The sale closed faster than I expected.'],
            ['name' => 'Omar Haddad', 'role' => 'First time buyer', 'comment' => 'I asked many questions and they answered all of them with patience. True professionals.'],
            ['name' => 'Nadia Rahmouni', 'role' => 'Rented a studio', 'comment' => 'Kind people who care about the home, not only the contract. I recommend them to my friends.'],
        ];

        foreach ($testimonials as $index => $row) {
            Testimonial::updateOrCreate(
                ['name' => $row['name']],
                $row + ['rating' => 5, 'is_published' => true, 'sort_order' => $index],
            );
        }
    }
}
