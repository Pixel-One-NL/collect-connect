<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\PartCategoryGroup;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PartCategoryGroup>
 */
class PartCategoryGroupFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->word().' '.fake()->word();

        return [
            'name' => Str::ucfirst($name),
            'slug' => Str::slug($name),
            'color' => fake()->hexColor(),
            'sort_order' => fake()->numberBetween(0, 20),
        ];
    }
}
