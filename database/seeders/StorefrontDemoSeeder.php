<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\Color;
use App\Models\Faq;
use App\Models\FaqCategory;
use App\Models\Inventory;
use App\Models\Minifig;
use App\Models\Page;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\Product;
use App\Models\Set;
use App\Models\Theme;
use App\Models\TrendingProduct;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Realistic storefront data for local previews (`php artisan db:seed --class=StorefrontDemoSeeder`).
 * Never run in production: it creates catalogue rows with fake stock.
 */
class StorefrontDemoSeeder extends Seeder
{
    /** @var array<string, array{0: string, 1: bool}> */
    private const COLORS = [
        'Black' => ['05131D', false], 'White' => ['FFFFFF', false], 'Red' => ['C91A09', false], 'Blue' => ['0055BF', false],
        'Yellow' => ['F2CD37', false], 'Green' => ['237841', false], 'Light Bluish Gray' => ['A0A5A9', false],
        'Dark Bluish Gray' => ['6C6E68', false], 'Tan' => ['E4CD9E', false], 'Reddish Brown' => ['582A12', false],
        'Orange' => ['FE8A18', false], 'Lime' => ['BBE90B', false], 'Sand Green' => ['A0BCAC', false], 'Dark Blue' => ['0A3463', false],
        'Medium Azure' => ['36AEBF', false], 'Bright Pink' => ['E4ADC8', false], 'Sand Blue' => ['6074A1', false],
        'Dark Green' => ['184632', false], 'Trans-Orange' => ['F08F1C', true], 'Trans-Clear' => ['FCFCFC', true],
    ];

    /** @var array<string, list<array{0: string, 1: string, 2: int}>> */
    private const PARTS = [
        'Plates' => [['3024', 'Plate 1 x 1', 3], ['3023', 'Plate 1 x 2', 3], ['3022', 'Plate 2 x 2', 5], ['85861', 'Plate Round 1 x 1 with Open Stud', 4], ['3020', 'Plate 2 x 4', 8]],
        'Tiles' => [['3070b', 'Tile 1 x 1 with Groove', 3], ['3069b', 'Tile 1 x 2 with Groove', 4], ['98138', 'Tile Round 1 x 1', 4], ['3068b', 'Tile 2 x 2 with Groove', 6]],
        'Bricks' => [['3005', 'Brick 1 x 1', 4], ['3004', 'Brick 1 x 2', 5], ['3001', 'Brick 2 x 4', 12], ['3010', 'Brick 1 x 4', 8]],
        'Slopes' => [['54200', 'Slope 30 1 x 1 x 2/3', 5], ['3040', 'Slope 45 2 x 1', 6], ['3039', 'Slope 45 2 x 2', 8]],
        'Technic' => [['2780', 'Technic Pin with Friction Ridges', 4], ['6558', 'Technic Pin Long with Friction', 6], ['3713', 'Technic Bush', 4]],
        'Plants and Animals' => [['37775', 'Flame', 12], ['2423', 'Plant Leaves 4 x 3', 9]],
    ];

    public function run(): void
    {
        User::query()->firstOrCreate(['email' => 'test@example.com'], ['name' => 'Sanne de Vries', 'password' => bcrypt('password')]);

        $colors = collect(self::COLORS)->map(fn (array $color, string $name): Color => Color::query()->firstOrCreate(
            ['name' => $name],
            ['hex' => $color[0], 'is_transparent' => $color[1], 'rebrickable_id' => (string) crc32($name)],
        ));

        $themes = collect(['Space', 'City', 'Castle', 'Piraten', 'Western'])->map(fn (string $name, int $index): Theme => Theme::query()->firstOrCreate(
            ['name' => $name],
            ['rebrickable_id' => 9000 + $index],
        ));

        $parts = collect();
        foreach (self::PARTS as $categoryName => $definitions) {
            $category = PartCategory::query()->firstOrCreate(['name' => $categoryName], ['rebrickable_id' => (string) crc32($categoryName)]);

            foreach ($definitions as [$number, $name, $price]) {
                $part = Part::query()->firstOrCreate(
                    ['bricklink_id' => $number],
                    ['name' => $name, 'rebrickable_id' => $number, 'part_category_id' => $category->id, 'weight_grams' => 0.4],
                );
                $parts->push($part);

                foreach ($colors->random(random_int(6, 14)) as $color) {
                    Product::query()->firstOrCreate(
                        ['productable_type' => $part->getMorphClass(), 'productable_id' => $part->id, 'color_id' => $color->id],
                        ['stock' => $this->stock(), 'price' => $price + random_int(0, 3), 'is_active' => true],
                    );
                }
            }
        }

        $black = Color::query()->where('name', 'Black')->firstOrFail();

        $minifigs = collect([
            ['sp004', 'Astronaut, Classic Space (rood)', 650], ['sp005', 'Astronaut, Classic Space (wit)', 595],
            ['cty0001', 'Politieagent, City', 395], ['cas001', 'Ridder, Black Falcon', 750], ['pi001', 'Piraat met ooglap', 825],
            ['ww001', 'Cowboy met hoed', 695],
        ])->map(function (array $definition) use ($black) {
            [$number, $name, $price] = $definition;
            $minifig = Minifig::query()->firstOrCreate(['bricklink_id' => $number], ['name' => $name, 'rebrickable_id' => "fig-{$number}"]);

            Product::query()->firstOrCreate(
                ['productable_type' => $minifig->getMorphClass(), 'productable_id' => $minifig->id, 'color_id' => $black->id],
                ['stock' => random_int(0, 6), 'price' => $price, 'is_active' => true],
            );

            return $minifig;
        });

        foreach ([['6928-1', 'Uranium Search Vehicle', 1984], ['6080-1', "King's Castle", 1984], ['6285-1', 'Black Seas Barracuda', 1989], ['60215-1', 'Fire Station', 2019]] as $index => [$number, $name, $year]) {
            $set = Set::query()->firstOrCreate(
                ['set_num' => $number],
                ['name' => $name, 'year' => $year, 'num_parts' => random_int(150, 900), 'theme_id' => $themes->get($index % $themes->count())?->rebrickable_id],
            );
            $inventory = Inventory::query()->firstOrCreate(['rebrickable_id' => "inv-{$number}"], ['set_id' => $set->id, 'version' => 1]);

            foreach ($parts->random(8) as $part) {
                $inventory->parts()->syncWithoutDetaching([$part->id => ['color_id' => $colors->random()->id, 'quantity' => random_int(1, 12), 'is_spare' => false]]);
            }
            $inventory->minifigs()->syncWithoutDetaching([$minifigs->random()->id => ['quantity' => 1]]);
        }

        Product::query()->inRandomOrder()->where('stock', '>', 0)->limit(6)->get()
            ->each(fn (Product $product, int $index) => TrendingProduct::query()->firstOrCreate(['product_id' => $product->id], ['sort_order' => $index]));

        $categoryIds = [];
        foreach (['Bouwtips', 'Verzamelen'] as $index => $name) {
            $categoryIds[$name] = ArticleCategory::query()->firstOrCreate(['slug' => str($name)->slug()->toString()], ['name' => $name, 'sort_order' => $index])->id;
        }

        $featuredProducts = Product::query()->purchasable()->where('productable_type', (new Part)->getMorphClass())->orderByDesc('stock')->limit(3)->pluck('id')->all();

        $articles = [
            ['Zo vind je het onderdeelnummer op een steentje', 'Bouwtips'],
            ['Je oude set van zolder weer compleet maken', 'Verzamelen'],
            ['Plates, tiles en bricks: wat is het verschil?', 'Bouwtips'],
        ];
        foreach ($articles as $index => [$title, $category]) {
            Article::query()->updateOrCreate(
                ['slug' => str($title)->slug()->toString()],
                [
                    'title' => $title,
                    'content' => '<h2>Waar begin je?</h2>'.collect(range(1, 3))->map(fn (): string => '<p>'.fake()->paragraph(6).'</p>')->implode('').'<h2>Handige tips</h2><p>'.fake()->paragraph(6).'</p>',
                    'is_published' => true,
                    'published_at' => now()->subDays($index * 7),
                    'article_category_id' => $categoryIds[$category],
                    'author_name' => 'Sanne de Vries',
                    'author_role' => 'Bouwer bij Collect2Connect',
                    'product_ids' => $featuredProducts,
                ],
            );
        }

        Page::query()->firstOrCreate(['slug' => 'verzending'], [
            'title' => 'Verzending',
            'is_published' => true,
            'blocks' => [
                ['type' => 'toc', 'data' => ['enabled' => true]],
                ['type' => 'heading', 'data' => ['text' => 'Verzendkosten']],
                ['type' => 'table', 'data' => ['caption' => 'Prijzen inclusief btw.', 'headers' => ['Land', 'Brievenbus', 'Pakket'], 'rows' => [['cells' => ['Nederland', '€ 4,95', '€ 6,95']], ['cells' => ['België', '€ 7,95', '€ 9,95']]]]],
                ['type' => 'callout', 'data' => ['tone' => 'success', 'title' => 'Gratis verzending', 'text' => 'Vanaf € 25 verzenden we gratis binnen Nederland en België.']],
                ['type' => 'html', 'data' => ['html' => '<h2>Levertijd</h2><p>Op werkdagen voor 16:00 besteld, is dezelfde dag verzonden.</p>']],
                ['type' => 'faq', 'data' => ['title' => 'Vragen over verzenden', 'faq_category_id' => null]],
                ['type' => 'cta', 'data' => ['title' => 'Nog een vraag?', 'text' => 'We helpen je graag verder.', 'button_label' => 'Neem contact op', 'button_url' => '/contact']],
            ],
        ]);

        $this->seedFaqs();
    }

    /**
     * Featured questions for the home page and the customer service hub.
     */
    private function seedFaqs(): void
    {
        $faqs = [
            'Bestellen' => [
                ['Zijn het originele LEGO® onderdelen?', '<p>Ja. We verkopen alleen originele, nieuwe LEGO® onderdelen en minifiguren.</p>'],
                ['Waar vind ik het onderdeelnummer?', '<p>Het nummer staat in reliëf op het steentje, vaak aan de onderkant. Je vindt het ook achterin de bouwinstructie.</p>'],
            ],
            'Verzenden' => [
                ['Hoe snel wordt mijn bestelling verzonden?', '<p>Bestellingen die op werkdagen voor de cut-off binnenkomen, versturen we dezelfde dag.</p>'],
                ['Naar welke landen verzenden jullie?', '<p>We verzenden naar Nederland en België.</p>'],
            ],
            'Retouren' => [
                ['Kan ik mijn bestelling retourneren?', '<p>Ja, binnen de bedenktijd. Neem contact op en we regelen het.</p>'],
            ],
        ];

        foreach (array_keys($faqs) as $order => $name) {
            $category = FaqCategory::query()->firstOrCreate(['slug' => str($name)->slug()->toString()], ['name' => $name, 'sort_order' => $order]);

            foreach ($faqs[$name] as $index => [$question, $answer]) {
                Faq::query()->firstOrCreate(
                    ['question' => $question],
                    ['faq_category_id' => $category->id, 'answer' => $answer, 'sort_order' => $index, 'is_featured' => true, 'is_published' => true],
                );
            }
        }
    }

    private function stock(): int
    {
        return match (random_int(1, 10)) {
            1 => 0,
            2 => random_int(1, 9),
            default => random_int(20, 15000),
        };
    }
}
