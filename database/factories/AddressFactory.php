<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Address;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Address>
 */
class AddressFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'line1' => fake()->streetName(),
            'house_number' => (string) fake()->numberBetween(1, 200),
            'postal_code' => fake()->numerify('#### ??'),
            'city' => fake()->city(),
            'country_code' => 'NL',
            'is_default' => false,
        ];
    }
}
