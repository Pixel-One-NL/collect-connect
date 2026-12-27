<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Withdrawal;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Withdrawal>
 */
class WithdrawalFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'reference' => 'H-'.Str::upper((string) Str::ulid()),
            'order_number' => 'C2C-'.Str::upper((string) Str::ulid()),
            'name' => fake()->name(),
            'email' => fake()->safeEmail(),
            'submitted_at' => now(),
        ];
    }
}
