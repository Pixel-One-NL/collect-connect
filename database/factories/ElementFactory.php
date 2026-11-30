<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Color;
use App\Models\Element;
use App\Models\Part;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Element>
 */
class ElementFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'element_id' => fake()->unique()->numerify('#######'),
            'part_id' => Part::factory(),
            'color_id' => Color::factory(),
            'design_id' => null,
        ];
    }
}
